//
// Aster Communications Inc.
//
// Copyright (c) 2026 Aster Communications Inc.
//
// This file is part of this project.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the AGPLv3 as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// AGPLv3 for more details.
//
// You should have received a copy of the AGPLv3
// along with this program. If not, see <https://www.gnu.org/licenses/>.
//
use std::collections::HashSet;
use std::io::Read;
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr, SocketAddr};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use hyper_util::client::proxy::matcher::Matcher;
use reqwest::dns::{Addrs, Name, Resolve, Resolving};
use reqwest::Url;

use crate::feed_fit::{fit_feed, today_key};

pub const FEED_MAX_BYTES: usize = 2 * 1024 * 1024;
const FEED_MAX_DOWNLOAD_BYTES: usize = 16 * 1024 * 1024;
const FEED_MAX_URL_LEN: usize = 2048;
const FEED_MAX_REDIRECTS: usize = 5;
const FEED_TIMEOUT: Duration = Duration::from_secs(25);
const FEED_CONNECT_TIMEOUT: Duration = Duration::from_secs(5);
const FEED_USER_AGENT: &str = "AsterCalendar/1.0";
const GZIP_MAGIC: [u8; 2] = [0x1f, 0x8b];
const UTF8_BOM: [u8; 3] = [0xef, 0xbb, 0xbf];
const FEED_PREFIX_PROBE_BYTES: usize = 4096;
const FEED_MAX_DECODED_BYTES: usize = FEED_MAX_DOWNLOAD_BYTES;
const NOT_CALENDAR: &str = "response is not a calendar feed";
const TOO_LARGE: &str = "feed is too large";
const BLOCKED_HOST_SUFFIXES: [&str; 6] = [
    ".localhost",
    ".local",
    ".internal",
    ".home.arpa",
    ".onion",
    ".lan",
];

const LOAD_FAILED: &str = "feed could not be loaded";

fn is_local_v4(v4: Ipv4Addr) -> bool {
    let [a, b, c, _] = v4.octets();
    a == 0
        || a == 10
        || a == 127
        || a >= 224
        || (a == 100 && (b & 0xc0) == 64)
        || (a == 169 && b == 254)
        || (a == 172 && (b & 0xf0) == 16)
        || (a == 192 && b == 0 && (c == 0 || c == 2))
        || (a == 192 && b == 88 && c == 99)
        || (a == 192 && b == 168)
        || (a == 198 && (b & 0xfe) == 18)
        || (a == 198 && b == 51 && c == 100)
        || (a == 203 && b == 0 && c == 113)
}

fn embedded_v4(high: u16, low: u16) -> Ipv4Addr {
    let [a, b] = high.to_be_bytes();
    let [c, d] = low.to_be_bytes();
    Ipv4Addr::new(a, b, c, d)
}

fn is_local_v6(v6: Ipv6Addr) -> bool {
    let s = v6.segments();
    if s[..6] == [0, 0, 0, 0, 0, 0xffff]
        || s[..6] == [0, 0, 0, 0, 0xffff, 0]
        || s[..6] == [0x64, 0xff9b, 0, 0, 0, 0]
    {
        return is_local_v4(embedded_v4(s[6], s[7]));
    }
    if s[0] == 0x2002 {
        return is_local_v4(embedded_v4(s[1], s[2]));
    }
    (s[0] & 0xe000) != 0x2000
        || (s[0] == 0x2001 && s[1] < 0x0200)
        || (s[0] == 0x2001 && s[1] == 0x0db8)
        || (s[0] == 0x3fff && s[1] < 0x1000)
}

fn is_local_address(ip: IpAddr) -> bool {
    match ip {
        IpAddr::V4(v4) => is_local_v4(v4),
        IpAddr::V6(v6) => is_local_v6(v6),
    }
}

pub fn check_feed_url(raw: &str) -> Result<Url, String> {
    if raw.len() > FEED_MAX_URL_LEN {
        return Err("feed url is too long".to_string());
    }
    if raw.chars().any(|c| c.is_control() || c.is_whitespace()) {
        return Err("feed url contains invalid characters".to_string());
    }
    let url = Url::parse(raw).map_err(|_| "invalid feed url".to_string())?;
    if url.scheme() != "https" {
        return Err("feed url must use https".to_string());
    }
    let host = url
        .host_str()
        .ok_or_else(|| "feed url has no host".to_string())?;
    let bare = host.trim_start_matches('[').trim_end_matches(']');
    if let Ok(ip) = bare.parse::<IpAddr>() {
        if is_local_address(ip) {
            return Err("feed host is not allowed".to_string());
        }
    } else {
        let domain = bare.trim_end_matches('.').to_ascii_lowercase();
        if domain.is_empty()
            || domain == "localhost"
            || BLOCKED_HOST_SUFFIXES.iter().any(|s| domain.ends_with(s))
        {
            return Err("feed host is not allowed".to_string());
        }
    }
    Ok(url)
}

pub fn is_ics_document(text: &str) -> bool {
    let trimmed = text.trim_start_matches('\u{feff}').trim_start();
    trimmed
        .get(..15)
        .is_some_and(|head| head.eq_ignore_ascii_case("BEGIN:VCALENDAR"))
}

type LookupFuture = std::pin::Pin<Box<dyn std::future::Future<Output = Result<Vec<SocketAddr>, String>> + Send>>;
type HostLookup = Arc<dyn Fn(String) -> LookupFuture + Send + Sync>;

fn system_lookup() -> HostLookup {
    Arc::new(|host: String| -> LookupFuture {
        Box::pin(async move {
            tokio::net::lookup_host((host.as_str(), 0))
                .await
                .map(|found| found.collect())
                .map_err(|_| LOAD_FAILED.to_string())
        })
    })
}

async fn checked_addresses(lookup: &HostLookup, host: &str) -> Result<Vec<SocketAddr>, String> {
    let addrs = lookup(host.to_string()).await?;
    if addrs.is_empty() || addrs.iter().any(|addr| is_local_address(addr.ip())) {
        return Err("feed host is not allowed".to_string());
    }
    Ok(addrs)
}

#[cfg(test)]
async fn resolve_feed_host(host: &str) -> Result<Vec<SocketAddr>, String> {
    checked_addresses(&system_lookup(), host).await
}

fn normalized_host(host: &str) -> String {
    host.trim_start_matches('[')
        .trim_end_matches(']')
        .trim_end_matches('.')
        .to_ascii_lowercase()
}

enum ClientProxy {
    System,
    #[cfg(test)]
    Direct,
    #[cfg(test)]
    Fixed(reqwest::Proxy),
}

struct FeedRoute {
    matcher: Matcher,
    client_proxy: ClientProxy,
    proxy_hosts: Mutex<HashSet<String>>,
}

impl FeedRoute {
    fn system() -> Self {
        Self::new(Matcher::from_system(), ClientProxy::System)
    }

    fn new(matcher: Matcher, client_proxy: ClientProxy) -> Self {
        Self {
            matcher,
            client_proxy,
            proxy_hosts: Mutex::new(HashSet::new()),
        }
    }

    fn proxy_host_for(&self, url: &Url) -> Option<String> {
        let intercept = self.matcher.intercept(&url.as_str().parse().ok()?)?;
        intercept.uri().host().map(normalized_host)
    }

    fn is_proxy_host(&self, host: &str) -> bool {
        self.proxy_hosts
            .lock()
            .map(|hosts| hosts.contains(&normalized_host(host)))
            .unwrap_or(false)
    }

    fn admit_hop(&self, raw: &str) -> Result<Url, String> {
        let url = check_feed_url(raw)?;
        let host = url.host_str().map(normalized_host).unwrap_or_default();
        let proxy_host = self.proxy_host_for(&url);
        let mut hosts = self
            .proxy_hosts
            .lock()
            .map_err(|_| LOAD_FAILED.to_string())?;
        if hosts.contains(&host) || proxy_host.as_deref() == Some(host.as_str()) {
            return Err("feed host is not allowed".to_string());
        }
        if let Some(proxy_host) = proxy_host {
            hosts.insert(proxy_host);
        }
        Ok(url)
    }
}

struct FeedResolver {
    lookup: HostLookup,
    route: Arc<FeedRoute>,
}

impl Resolve for FeedResolver {
    fn resolve(&self, name: Name) -> Resolving {
        let host = name.as_str().to_string();
        let lookup = self.lookup.clone();
        let is_proxy = self.route.is_proxy_host(&host);
        Box::pin(async move {
            let addrs = if is_proxy {
                let found = lookup(host).await?;
                if found.is_empty() {
                    return Err(LOAD_FAILED.into());
                }
                found
            } else {
                checked_addresses(&lookup, &host).await?
            };
            Ok(Box::new(addrs.into_iter()) as Addrs)
        })
    }
}

fn redirect_policy(route: Arc<FeedRoute>) -> reqwest::redirect::Policy {
    reqwest::redirect::Policy::custom(move |attempt| {
        if attempt.previous().len() >= FEED_MAX_REDIRECTS {
            return attempt.error("too many redirects");
        }
        match route.admit_hop(attempt.url().as_str()) {
            Ok(_) => attempt.follow(),
            Err(reason) => attempt.error(reason),
        }
    })
}

async fn read_capped(mut response: reqwest::Response) -> Result<Vec<u8>, String> {
    if response
        .content_length()
        .is_some_and(|length| length > FEED_MAX_DOWNLOAD_BYTES as u64)
    {
        return Err("feed is too large".to_string());
    }
    let mut body = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|_| LOAD_FAILED.to_string())? {
        if body.len() + chunk.len() > FEED_MAX_DOWNLOAD_BYTES {
            return Err("feed is too large".to_string());
        }
        body.extend_from_slice(&chunk);
    }
    Ok(body)
}

fn build_feed_client(lookup: HostLookup, route: Arc<FeedRoute>) -> Result<reqwest::Client, String> {
    let builder = reqwest::Client::builder()
        .redirect(redirect_policy(route.clone()))
        .https_only(true)
        .connect_timeout(FEED_CONNECT_TIMEOUT)
        .timeout(FEED_TIMEOUT)
        .user_agent(FEED_USER_AGENT);
    let builder = match &route.client_proxy {
        ClientProxy::System => builder,
        #[cfg(test)]
        ClientProxy::Direct => builder.no_proxy(),
        #[cfg(test)]
        ClientProxy::Fixed(proxy) => builder.proxy(proxy.clone()),
    };
    builder
        .dns_resolver(Arc::new(FeedResolver { lookup, route }))
        .build()
        .map_err(|_| LOAD_FAILED.to_string())
}

pub async fn fetch_feed(raw: &str) -> Result<String, String> {
    fetch_feed_with(raw, system_lookup(), FeedRoute::system()).await
}

async fn fetch_feed_with(raw: &str, lookup: HostLookup, route: FeedRoute) -> Result<String, String> {
    let route = Arc::new(route);
    let url = route.admit_hop(raw)?;
    let client = build_feed_client(lookup, route)?;
    let response = client
        .get(url)
        .header("accept", "text/calendar, text/plain, */*")
        .header("accept-encoding", "gzip")
        .send()
        .await
        .map_err(|_| LOAD_FAILED.to_string())?;
    if !response.status().is_success() {
        return Err(LOAD_FAILED.to_string());
    }
    let body = read_capped(response).await?;
    let today = today_key();
    tokio::task::spawn_blocking(move || finish_feed(body, &today))
        .await
        .map_err(|_| LOAD_FAILED.to_string())?
}

fn starts_like_ics(head: &[u8]) -> bool {
    let head = head.strip_prefix(&UTF8_BOM).unwrap_or(head);
    let start = head
        .iter()
        .position(|byte| !byte.is_ascii_whitespace())
        .unwrap_or(head.len());
    head[start..]
        .get(..15)
        .is_some_and(|word| word.eq_ignore_ascii_case(b"BEGIN:VCALENDAR"))
}

fn decode_feed_body(body: Vec<u8>) -> Result<String, String> {
    if !body.starts_with(&GZIP_MAGIC) {
        if body.len() > FEED_MAX_DECODED_BYTES {
            return Err(TOO_LARGE.to_string());
        }
        if !starts_like_ics(&body[..body.len().min(FEED_PREFIX_PROBE_BYTES)]) {
            return Err(NOT_CALENDAR.to_string());
        }
        return Ok(into_feed_text(body));
    }
    inflate_feed(flate2::read::MultiGzDecoder::new(body.as_slice()))
}

fn inflate_feed(reader: impl Read) -> Result<String, String> {
    let mut limited = reader.take(FEED_MAX_DECODED_BYTES as u64 + 1);
    let mut decoded = Vec::with_capacity(FEED_PREFIX_PROBE_BYTES);
    (&mut limited)
        .take(FEED_PREFIX_PROBE_BYTES as u64)
        .read_to_end(&mut decoded)
        .map_err(|_| NOT_CALENDAR.to_string())?;
    if !starts_like_ics(&decoded) {
        return Err(NOT_CALENDAR.to_string());
    }
    decoded.reserve_exact(FEED_MAX_DECODED_BYTES + 1 - decoded.len());
    limited
        .read_to_end(&mut decoded)
        .map_err(|_| NOT_CALENDAR.to_string())?;
    if decoded.len() > FEED_MAX_DECODED_BYTES {
        return Err(TOO_LARGE.to_string());
    }
    Ok(into_feed_text(decoded))
}

fn into_feed_text(mut bytes: Vec<u8>) -> String {
    let mut start = 0;
    while let Err(error) = std::str::from_utf8(&bytes[start..]) {
        let bad_start = start + error.valid_up_to();
        let bad_end = error
            .error_len()
            .map_or(bytes.len(), |length| bad_start + length);
        bytes[bad_start..bad_end].fill(b'?');
        start = bad_end;
    }
    String::from_utf8(bytes).unwrap_or_default()
}

fn finish_feed(body: Vec<u8>, today: &str) -> Result<String, String> {
    let text = decode_feed_body(body)?;
    if !is_ics_document(&text) {
        return Err(NOT_CALENDAR.to_string());
    }
    fit_feed(&text, FEED_MAX_BYTES, today).ok_or_else(|| TOO_LARGE.to_string())
}

#[tauri::command]
pub async fn fetch_calendar_feed(
    window: tauri::WebviewWindow,
    url: String,
) -> Result<String, String> {
    crate::device::crypto::require_primary_webview(&window)?;
    fetch_feed(&url).await
}

#[cfg(test)]
mod tests {
    use super::*;

    fn private_feed_fixture() -> String {
        let description = format!("DESCRIPTION:{}\r\n", "Join the meeting ".repeat(60));
        let mut text = String::from(
            "BEGIN:VCALENDAR\r\nPRODID:-//Example//Calendar//EN\r\nVERSION:2.0\r\nX-WR-CALNAME:person%40example.com\r\n",
        );
        for index in 0..3_000 {
            let day = format!("{}{:02}{:02}", 2014 + index / 300, 1 + index % 12, 1 + index % 28);
            text.push_str(&format!(
                "BEGIN:VEVENT\r\nDTSTART:{day}T090000Z\r\nDTEND:{day}T100000Z\r\nUID:past-{index}@example.com\r\nATTENDEE;CN=person@example.com;PARTSTAT=ACCEPTED:mailto:person@example.com\r\n{description}SUMMARY:Past {index}\r\nEND:VEVENT\r\n"
            ));
        }
        text.push_str(&format!(
            "BEGIN:VEVENT\r\nDTSTART:20270115T090000Z\r\nDTEND:20270115T100000Z\r\nUID:next@example.com\r\n{description}SUMMARY:Next\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"
        ));
        text
    }

    #[test]
    fn a_private_feed_over_the_cap_is_trimmed_instead_of_rejected() {
        let body = private_feed_fixture();
        assert!(body.len() > FEED_MAX_BYTES);
        assert!(body.len() <= FEED_MAX_DOWNLOAD_BYTES);

        let text = finish_feed(body.into_bytes(), "20261212").unwrap();

        assert!(text.len() <= FEED_MAX_BYTES);
        assert!(is_ics_document(&text));
        assert!(text.contains("UID:next@example.com\r\n"));
        assert!(text.contains("UID:past-2999@example.com\r\n"));
        assert!(text.ends_with("END:VCALENDAR\r\n"));
    }

    const PROVIDER_HOLIDAYS_GZIP: &[u8] =
        include_bytes!("../../src/services/calendar/fixtures/us_holidays.ics.gz");

    #[test]
    fn a_gzip_provider_feed_sent_without_being_asked_is_decoded() {
        assert!(PROVIDER_HOLIDAYS_GZIP.starts_with(&GZIP_MAGIC));

        let text = finish_feed(PROVIDER_HOLIDAYS_GZIP.to_vec(), "20261216").unwrap();

        assert!(is_ics_document(&text));
        assert!(text.contains("X-WR-CALNAME:US Holidays\r\n"));
        assert_eq!(text.matches("BEGIN:VEVENT\r\n").count(), 122);
    }

    struct CountingReader<R> {
        inner: R,
        read: std::rc::Rc<std::cell::Cell<usize>>,
    }

    impl<R: Read> Read for CountingReader<R> {
        fn read(&mut self, buf: &mut [u8]) -> std::io::Result<usize> {
            let count = self.inner.read(buf)?;
            self.read.set(self.read.get() + count);
            Ok(count)
        }
    }

    fn counting(
        prefix: &'static [u8],
        filler: u8,
        length: u64,
    ) -> (impl Read, std::rc::Rc<std::cell::Cell<usize>>) {
        let read = std::rc::Rc::new(std::cell::Cell::new(0));
        let reader = CountingReader {
            inner: prefix.chain(std::io::repeat(filler).take(length)),
            read: read.clone(),
        };
        (reader, read)
    }

    fn gzip_of(prefix: &[u8], filler: u8, length: usize) -> Vec<u8> {
        use std::io::Write;
        let mut encoder = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::best());
        encoder.write_all(prefix).unwrap();
        let chunk = vec![filler; 1024 * 1024];
        for _ in 0..length / chunk.len() {
            encoder.write_all(&chunk).unwrap();
        }
        encoder.finish().unwrap()
    }

    #[test]
    fn a_gzip_body_that_expands_past_the_decoded_cap_is_rejected() {
        let bomb = gzip_of(b"BEGIN:VCALENDAR\r\n", b'A', 2 * FEED_MAX_DECODED_BYTES);
        assert!(bomb.len() < FEED_MAX_DECODED_BYTES / 100);

        assert_eq!(decode_feed_body(bomb.clone()), Err(TOO_LARGE.to_string()));
        assert_eq!(finish_feed(bomb, "20261216"), Err(TOO_LARGE.to_string()));
    }

    fn past_feed(target_bytes: usize) -> String {
        let description = format!("DESCRIPTION:{}\r\n", "Weekly review ".repeat(70));
        let mut text = String::from("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n");
        let mut index = 0usize;
        while text.len() < target_bytes {
            let day = format!(
                "{}{:02}{:02}",
                2000 + index % 25,
                1 + index % 12,
                1 + index % 28
            );
            text.push_str(&format!(
                "BEGIN:VEVENT\r\nDTSTART:{day}T090000Z\r\nUID:past-{index}\r\n{description}END:VEVENT\r\n"
            ));
            index += 1;
        }
        text.push_str("BEGIN:VEVENT\r\nDTSTART:20270115T090000Z\r\nUID:next\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n");
        text
    }

    fn gzip_text(text: &str) -> Vec<u8> {
        use std::io::Write;

        let mut encoder = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::fast());
        encoder.write_all(text.as_bytes()).unwrap();
        encoder.finish().unwrap()
    }

    #[test]
    fn a_twelve_megabyte_feed_loads_the_same_plain_or_gzipped() {
        let text = past_feed(12 * 1024 * 1024);

        let plain = finish_feed(text.clone().into_bytes(), "20261212").unwrap();
        let gzipped = finish_feed(gzip_text(&text), "20261212").unwrap();

        assert_eq!(plain, gzipped);
        assert!(plain.len() <= FEED_MAX_BYTES);
        assert!(plain.contains("UID:next\r\n"));
    }

    #[test]
    fn a_feed_over_the_decoded_limit_is_rejected_plain_or_gzipped() {
        let text = past_feed(FEED_MAX_DECODED_BYTES + 1024);

        for body in [text.clone().into_bytes(), gzip_text(&text)] {
            assert_eq!(finish_feed(body, "20261212"), Err(TOO_LARGE.to_string()));
        }
    }

    #[test]
    fn the_decoded_limit_matches_the_download_limit() {
        assert_eq!(FEED_MAX_DECODED_BYTES, FEED_MAX_DOWNLOAD_BYTES);
    }

    #[test]
    fn inflating_a_calendar_shaped_bomb_stops_reading_at_the_decoded_cap() {
        let (reader, read) = counting(b"BEGIN:VCALENDAR\r\n", b'A', 64 * 1024 * 1024);

        assert_eq!(inflate_feed(reader), Err(TOO_LARGE.to_string()));
        assert!(read.get() <= FEED_MAX_DECODED_BYTES + 1);
    }

    #[test]
    fn inflating_non_calendar_bytes_stops_after_the_first_bytes() {
        let (reader, read) = counting(b"", 0xff, 64 * 1024 * 1024);

        assert_eq!(inflate_feed(reader), Err(NOT_CALENDAR.to_string()));
        assert!(read.get() <= FEED_PREFIX_PROBE_BYTES);
    }

    #[test]
    fn a_gzip_body_that_inflates_to_non_calendar_bytes_is_rejected() {
        let bomb = gzip_of(b"", 0xff, 2 * FEED_MAX_DECODED_BYTES);

        assert_eq!(decode_feed_body(bomb), Err(NOT_CALENDAR.to_string()));
    }

    #[test]
    fn a_real_feed_size_fits_under_the_decoded_cap() {
        use std::io::Write;
        let body = private_feed_fixture();
        assert!(body.len() < FEED_MAX_DECODED_BYTES);
        let mut encoder = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::default());
        encoder.write_all(body.as_bytes()).unwrap();

        let text = finish_feed(encoder.finish().unwrap(), "20261212").unwrap();

        assert!(text.contains("UID:next@example.com\r\n"));
    }

    #[test]
    fn invalid_text_is_repaired_in_the_same_buffer() {
        let mut bytes = b"BEGIN:VCALENDAR\r\nSUMMARY:caf".to_vec();
        bytes.extend_from_slice(&[0xe9, 0xff, 0xc3]);
        bytes.extend_from_slice(b" \xe2\x80\x99\r\nEND:VCALENDAR\r\n");
        let buffer = bytes.as_ptr();

        let text = into_feed_text(bytes);

        assert_eq!(text.as_ptr(), buffer);
        assert!(text.contains("SUMMARY:caf??? \u{2019}\r\n"));
    }

    #[test]
    fn a_non_calendar_body_is_still_rejected() {
        assert_eq!(
            finish_feed(b"<html>sign in</html>".to_vec(), "20261212"),
            Err(NOT_CALENDAR.to_string())
        );
    }

    #[test]
    fn accepts_a_public_https_feed() {
        assert!(check_feed_url("https://feeds.example.com/team.ics?token=a").is_ok());
        assert!(check_feed_url("https://8.8.8.8/cal.ics").is_ok());
    }

    #[test]
    fn refuses_plain_http_and_other_schemes() {
        for rejected in [
            "http://feeds.example.com/team.ics",
            "webcal://feeds.example.com/team.ics",
            "file:///etc/passwd",
            "ftp://feeds.example.com/team.ics",
        ] {
            assert!(check_feed_url(rejected).is_err(), "{rejected}");
        }
    }

    #[test]
    fn refuses_local_network_hosts() {
        for rejected in [
            "https://localhost/cal.ics",
            "https://router.local/cal.ics",
            "https://nas.home.arpa/cal.ics",
            "https://127.0.0.1/cal.ics",
            "https://10.0.0.2/cal.ics",
            "https://192.168.1.1/cal.ics",
            "https://169.254.169.254/latest",
            "https://100.64.0.1/cal.ics",
            "https://[::1]/cal.ics",
            "https://[fd00::1]/cal.ics",
            "https://[::ffff:127.0.0.1]/cal.ics",
            "https://example.onion/cal.ics",
        ] {
            assert!(check_feed_url(rejected).is_err(), "{rejected}");
        }
    }

    #[test]
    fn refuses_urls_with_whitespace_or_too_long() {
        assert!(check_feed_url("https://feeds.example.com/a b.ics").is_err());
        let long = format!("https://feeds.example.com/{}", "a".repeat(FEED_MAX_URL_LEN));
        assert!(check_feed_url(&long).is_err());
    }

    #[test]
    fn recognizes_calendar_documents() {
        assert!(is_ics_document("\u{feff}  BEGIN:VCALENDAR\r\nEND:VCALENDAR"));
        assert!(is_ics_document("begin:vcalendar"));
        assert!(!is_ics_document("<html>"));
        assert!(!is_ics_document(""));
    }

    #[test]
    fn treats_every_reserved_range_as_local() {
        for local in [
            "0.0.0.0",
            "0.1.2.3",
            "10.1.2.3",
            "100.64.0.1",
            "100.127.255.254",
            "127.0.0.1",
            "169.254.169.254",
            "172.16.0.1",
            "172.31.255.255",
            "192.0.0.8",
            "192.0.2.1",
            "192.88.99.1",
            "192.168.1.1",
            "198.18.0.1",
            "198.19.255.255",
            "198.51.100.7",
            "203.0.113.9",
            "224.0.0.1",
            "240.0.0.1",
            "255.255.255.255",
            "::",
            "::1",
            "::127.0.0.1",
            "::ffff:10.0.0.1",
            "::ffff:0:a00:1",
            "64:ff9b::7f00:1",
            "64:ff9b::a9fe:a9fe",
            "64:ff9b:1::1",
            "100::1",
            "2001::1",
            "2001:2::1",
            "2001:db8::1",
            "2002:7f00:1::1",
            "2002:a00:1::1",
            "3fff::1",
            "5f00::1",
            "fc00::1",
            "fd12:3456::1",
            "fe80::1",
            "febf::1",
            "fec0::1",
            "ff02::1",
        ] {
            let ip: IpAddr = local.parse().unwrap();
            assert!(is_local_address(ip), "{local}");
        }
    }

    #[test]
    fn treats_public_addresses_as_reachable() {
        for public in [
            "1.1.1.1",
            "8.8.8.8",
            "100.128.0.1",
            "172.32.0.1",
            "192.0.1.1",
            "198.20.0.1",
            "2606:4700:4700::1111",
            "2a00:1450:4001::200e",
            "::ffff:8.8.8.8",
            "64:ff9b::808:808",
            "2002:808:808::1",
        ] {
            let ip: IpAddr = public.parse().unwrap();
            assert!(!is_local_address(ip), "{public}");
        }
    }

    #[test]
    fn refuses_reserved_literal_hosts_in_links_and_redirects() {
        for rejected in [
            "https://198.18.0.1/cal.ics",
            "https://192.0.0.8/cal.ics",
            "https://240.0.0.1/cal.ics",
            "https://[64:ff9b::7f00:1]/cal.ics",
            "https://[2002:7f00:1::1]/cal.ics",
            "https://[::127.0.0.1]/cal.ics",
            "https://[fec0::1]/cal.ics",
            "https://[2001:db8::1]/cal.ics",
        ] {
            assert!(check_feed_url(rejected).is_err(), "{rejected}");
        }
    }

    #[tokio::test]
    async fn resolver_refuses_names_that_reach_local_addresses() {
        for host in ["localhost", "127.0.0.1", "::1", "10.0.0.2", "198.18.0.1"] {
            assert!(resolve_feed_host(host).await.is_err(), "{host}");
        }
    }

    #[tokio::test]
    async fn resolver_returns_the_checked_public_address() {
        let addrs = resolve_feed_host("8.8.8.8").await.unwrap();
        assert_eq!(addrs, vec!["8.8.8.8:0".parse::<SocketAddr>().unwrap()]);
    }

    #[tokio::test]
    async fn feed_client_refuses_a_stubbed_name_that_resolves_locally() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = listener.local_addr().unwrap().port();
        let calls = Arc::new(std::sync::atomic::AtomicUsize::new(0));
        let counter = calls.clone();
        let lookup: HostLookup = Arc::new(move |_host: String| -> LookupFuture {
            counter.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
            Box::pin(async move { Ok(vec!["127.0.0.1:0".parse::<SocketAddr>().unwrap()]) })
        });
        let url = format!("https://feed.example.test:{port}/cal.ics");
        let (result, accepted) = tokio::join!(
            fetch_feed_with(&url, lookup, direct_route()),
            tokio::time::timeout(Duration::from_secs(2), listener.accept())
        );
        assert!(result.is_err());
        assert!(calls.load(std::sync::atomic::Ordering::SeqCst) >= 1, "the stub resolver was never consulted");
        assert!(accepted.is_err(), "the feed client connected to a local address");
    }

    fn direct_route() -> FeedRoute {
        FeedRoute::new(Matcher::builder().build(), ClientProxy::Direct)
    }

    fn proxied_route(proxy: &str, bypass: &str) -> FeedRoute {
        let matcher = Matcher::builder()
            .all(proxy.to_string())
            .no(bypass.to_string())
            .build();
        let client_proxy = reqwest::Proxy::all(proxy)
            .unwrap()
            .no_proxy(reqwest::NoProxy::from_string(bypass));
        FeedRoute::new(matcher, ClientProxy::Fixed(client_proxy))
    }

    fn recording_lookup(addr: SocketAddr) -> (HostLookup, Arc<Mutex<Vec<String>>>) {
        let names = Arc::new(Mutex::new(Vec::new()));
        let seen = names.clone();
        let lookup: HostLookup = Arc::new(move |host: String| -> LookupFuture {
            seen.lock().unwrap().push(host);
            Box::pin(async move { Ok(vec![addr]) })
        });
        (lookup, names)
    }

    async fn first_request(listener: &tokio::net::TcpListener) -> Option<String> {
        use tokio::io::AsyncReadExt;
        let (mut socket, _) = tokio::time::timeout(Duration::from_secs(2), listener.accept())
            .await
            .ok()?
            .ok()?;
        let mut received = Vec::new();
        let mut buf = [0u8; 1024];
        while !received.windows(4).any(|w| w == b"\r\n\r\n") {
            let read = tokio::time::timeout(Duration::from_secs(2), socket.read(&mut buf))
                .await
                .ok()?
                .ok()?;
            if read == 0 {
                break;
            }
            received.extend_from_slice(&buf[..read]);
        }
        Some(String::from_utf8_lossy(&received).into_owned())
    }

    #[tokio::test]
    async fn sends_the_feed_request_through_the_system_proxy() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let (lookup, names) = recording_lookup(addr);
        let route = proxied_route(&format!("http://proxy.example.test:{}", addr.port()), "");
        let (result, request) = tokio::join!(
            fetch_feed_with("https://feeds.example.com/team.ics", lookup, route),
            first_request(&listener)
        );
        assert!(result.is_err());
        let request = request.expect("the feed request never reached the proxy");
        assert!(request.starts_with("CONNECT feeds.example.com:443 "), "{request}");
        assert_eq!(*names.lock().unwrap(), vec!["proxy.example.test".to_string()]);
    }

    #[tokio::test]
    async fn refuses_a_feed_served_from_the_proxy_host() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let (lookup, names) = recording_lookup(addr);
        let route = proxied_route(&format!("http://proxy.example.test:{}", addr.port()), "");
        let url = format!("https://proxy.example.test:{}/cal.ics", addr.port());
        let (result, accepted) = tokio::join!(
            fetch_feed_with(&url, lookup, route),
            tokio::time::timeout(Duration::from_secs(1), listener.accept())
        );
        assert!(result.is_err());
        assert!(accepted.is_err(), "the feed client connected to the proxy host as a feed");
        assert!(names.lock().unwrap().is_empty());
    }

    #[tokio::test]
    async fn hosts_outside_the_proxy_keep_the_local_address_check() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let addr = listener.local_addr().unwrap();
        let (lookup, names) = recording_lookup(addr);
        let route = proxied_route(
            &format!("http://proxy.example.test:{}", addr.port()),
            "feeds.example.com",
        );
        let url = format!("https://feeds.example.com:{}/cal.ics", addr.port());
        let (result, accepted) = tokio::join!(
            fetch_feed_with(&url, lookup, route),
            tokio::time::timeout(Duration::from_secs(1), listener.accept())
        );
        assert!(result.is_err());
        assert!(accepted.is_err(), "the feed client connected to a local address");
        assert_eq!(*names.lock().unwrap(), vec!["feeds.example.com".to_string()]);
    }

    #[test]
    fn redirects_keep_every_check_behind_a_proxy() {
        let route = proxied_route("http://proxy.example.test:3128", "");
        assert!(route.admit_hop("https://feeds.example.com/team.ics").is_ok());
        assert!(route.is_proxy_host("PROXY.example.test."));
        assert!(!route.is_proxy_host("feeds.example.com"));
        for rejected in [
            "https://proxy.example.test/cal.ics",
            "https://127.0.0.1/cal.ics",
            "https://router.local/cal.ics",
            "http://feeds.example.com/team.ics",
        ] {
            assert!(route.admit_hop(rejected).is_err(), "{rejected}");
        }
    }

    #[test]
    fn a_direct_route_exempts_no_host_from_the_check() {
        let route = direct_route();
        assert!(route.admit_hop("https://feeds.example.com/team.ics").is_ok());
        assert!(!route.is_proxy_host("feeds.example.com"));
        assert!(route.proxy_hosts.lock().unwrap().is_empty());
    }

    #[tokio::test]
    #[ignore = "needs public dns"]
    async fn feed_fetch_never_connects_to_a_name_that_resolves_locally() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = listener.local_addr().unwrap().port();
        let host = "127.0.0.1.nip.io";
        let resolved: Vec<SocketAddr> = tokio::net::lookup_host((host, 0)).await.unwrap().collect();
        assert!(resolved.iter().any(|addr| addr.ip().is_loopback()), "{resolved:?}");
        let url = format!("https://{host}:{port}/cal.ics");
        let (result, accepted) = tokio::join!(
            fetch_feed(&url),
            tokio::time::timeout(Duration::from_secs(3), listener.accept())
        );
        assert!(result.is_err());
        assert!(accepted.is_err(), "the feed fetch connected to a local address");
    }
}
