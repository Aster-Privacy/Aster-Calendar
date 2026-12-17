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
use std::ops::Range;

pub const FEED_MAX_EVENTS: usize = 50_000;

struct FeedEvent {
    span: Range<usize>,
    ends_on: Option<String>,
    is_series: bool,
}

fn property_name(line: &str) -> &str {
    let end = line.find([':', ';']).unwrap_or(line.len());
    line[..end].trim()
}

fn property_value(line: &str) -> &str {
    line.rsplit(':').next().unwrap_or("").trim()
}

fn date_key(value: &str) -> Option<String> {
    let digits: String = value.chars().take(8).collect();
    (digits.len() == 8 && digits.chars().all(|c| c.is_ascii_digit())).then_some(digits)
}

fn scan_events(text: &str) -> Option<Vec<FeedEvent>> {
    let mut events = Vec::new();
    let mut offset = 0usize;
    let mut open: Option<(usize, usize)> = None;
    let mut starts_on: Option<String> = None;
    let mut ends_on: Option<String> = None;
    let mut is_series = false;

    for line in text.split_inclusive('\n') {
        let line_start = offset;
        offset += line.len();
        if line.starts_with([' ', '\t']) {
            continue;
        }
        let name = property_name(line);
        let value = property_value(line);

        if name.eq_ignore_ascii_case("BEGIN") {
            match open.as_mut() {
                Some((_, depth)) => *depth += 1,
                None if value.eq_ignore_ascii_case("VEVENT") => {
                    open = Some((line_start, 0));
                    starts_on = None;
                    ends_on = None;
                    is_series = false;
                }
                None => {}
            }
            continue;
        }

        let Some((event_start, depth)) = open.as_mut() else {
            continue;
        };

        if name.eq_ignore_ascii_case("END") {
            if *depth > 0 {
                *depth -= 1;
                continue;
            }
            if events.len() == FEED_MAX_EVENTS {
                return None;
            }
            events.push(FeedEvent {
                span: *event_start..offset,
                ends_on: ends_on.take().or(starts_on.take()),
                is_series,
            });
            open = None;
            continue;
        }

        if *depth > 0 {
            continue;
        }

        if name.eq_ignore_ascii_case("DTSTART") {
            starts_on = date_key(value);
        } else if name.eq_ignore_ascii_case("DTEND") {
            ends_on = date_key(value);
        } else if ["RRULE", "RDATE", "RECURRENCE-ID"]
            .iter()
            .any(|series| name.eq_ignore_ascii_case(series))
        {
            is_series = true;
        }
    }

    Some(events)
}

pub fn fit_feed(text: &str, max_bytes: usize, today: &str) -> Option<String> {
    if text.len() <= max_bytes {
        return Some(text.to_owned());
    }

    let mut past: Vec<FeedEvent> = scan_events(text)?
        .into_iter()
        .filter(|event| {
            !event.is_series
                && event
                    .ends_on
                    .as_deref()
                    .is_some_and(|ends_on| ends_on < today)
        })
        .collect();
    past.sort_by(|a, b| a.ends_on.cmp(&b.ends_on));

    let mut size = text.len();
    let mut dropped: Vec<Range<usize>> = Vec::new();
    for event in past {
        if size <= max_bytes {
            break;
        }
        size -= event.span.len();
        dropped.push(event.span);
    }
    if size > max_bytes {
        return None;
    }

    dropped.sort_by_key(|span| span.start);
    let mut fitted = String::with_capacity(size);
    let mut cursor = 0usize;
    for span in dropped {
        fitted.push_str(&text[cursor..span.start]);
        cursor = span.end;
    }
    fitted.push_str(&text[cursor..]);
    Some(fitted)
}

pub fn today_key() -> String {
    let seconds = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|elapsed| elapsed.as_secs() as i64)
        .unwrap_or(0);
    let days = seconds.div_euclid(86_400);
    let shifted = days + 719_468;
    let era = shifted.div_euclid(146_097);
    let day_of_era = shifted - era * 146_097;
    let year_of_era = (day_of_era - day_of_era / 1_460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let month_index = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * month_index + 2) / 5 + 1;
    let month = if month_index < 10 { month_index + 3 } else { month_index - 9 };
    let year = year_of_era + era * 400 + i64::from(month <= 2);
    format!("{year:04}{month:02}{day:02}")
}

#[cfg(test)]
mod tests {
    use super::*;

    const TODAY: &str = "20261212";

    fn event(uid: &str, start: &str, end: &str, extra: &str) -> String {
        format!(
            "BEGIN:VEVENT\r\nDTSTART:{start}T100000Z\r\nDTEND:{end}T110000Z\r\nUID:{uid}\r\nSUMMARY:{uid}\r\n{extra}BEGIN:VALARM\r\nACTION:DISPLAY\r\nTRIGGER:-PT10M\r\nEND:VALARM\r\nEND:VEVENT\r\n"
        )
    }

    fn feed(events: &[String]) -> String {
        format!(
            "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nX-WR-TIMEZONE:Europe/Lisbon\r\n{}END:VCALENDAR\r\n",
            events.concat()
        )
    }

    #[test]
    fn today_is_an_eight_digit_calendar_date() {
        let today = today_key();
        assert_eq!(today.len(), 8);
        assert!(today.as_str() > "20250101");
        assert!(date_key(&today).is_some());
    }

    #[test]
    fn a_feed_under_the_cap_is_returned_unchanged() {
        let text = feed(&[event("a", "20200101", "20200101", "")]);
        assert_eq!(fit_feed(&text, 1024 * 1024, TODAY).as_deref(), Some(text.as_str()));
    }

    #[test]
    fn oldest_past_events_are_dropped_first_until_the_feed_fits() {
        let oldest = event("oldest", "20150301", "20150301", "");
        let older = event("older", "20190301", "20190301", "");
        let recent = event("recent", "20261201", "20261201", "");
        let upcoming = event("upcoming", "20270105", "20270105", "");
        let text = feed(&[recent.clone(), oldest.clone(), upcoming.clone(), older.clone()]);
        let cap = text.len() - oldest.len();

        let fitted = fit_feed(&text, cap, TODAY).unwrap();

        assert!(fitted.len() <= cap);
        assert!(!fitted.contains("UID:oldest"));
        for uid in ["older", "recent", "upcoming"] {
            assert!(fitted.contains(&format!("UID:{uid}\r\n")));
        }
        assert!(fitted.starts_with("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nX-WR-TIMEZONE"));
        assert!(fitted.ends_with("END:VCALENDAR\r\n"));
        assert_eq!(fitted.matches("BEGIN:VEVENT").count(), 3);
        assert_eq!(fitted.matches("END:VEVENT").count(), 3);
    }

    #[test]
    fn series_and_upcoming_events_are_never_dropped() {
        let series = event("series", "20100101", "20100101", "RRULE:FREQ=WEEKLY\r\n");
        let exception = event(
            "series",
            "20120101",
            "20120101",
            "RECURRENCE-ID:20120101T100000Z\r\n",
        );
        let upcoming = event("upcoming", "20270105", "20270105", "");
        let text = feed(&[series, exception, upcoming]);

        assert!(fit_feed(&text, text.len() - 1, TODAY).is_none());
    }

    #[test]
    fn events_without_an_end_use_their_start_and_folded_lines_stay_attached() {
        let folded = "BEGIN:VEVENT\r\nDTSTART;VALUE=DATE:20160704\r\nUID:holiday\r\nDESCRIPTION:a long\r\n  folded line\r\nEND:VEVENT\r\n".to_string();
        let keep = event("keep", "20270101", "20270101", "");
        let text = feed(&[folded.clone(), keep]);

        let fitted = fit_feed(&text, text.len() - folded.len(), TODAY).unwrap();

        assert!(!fitted.contains("holiday"));
        assert!(!fitted.contains("folded line"));
        assert!(fitted.contains("UID:keep"));
    }

    #[test]
    fn a_large_private_feed_fits_and_keeps_every_upcoming_event() {
        let padding = format!("DESCRIPTION:{}\r\n", "x".repeat(900));
        let mut events: Vec<String> = (0..4_000)
            .map(|index| {
                let year = 2012 + index / 365;
                let day = format!("{year}{:02}{:02}", 1 + (index % 12), 1 + (index % 28));
                event(&format!("past-{index}"), &day, &day, &padding)
            })
            .collect();
        events.extend((0..50).map(|index| {
            let day = format!("2027{:02}{:02}", 1 + (index % 12), 1 + (index % 28));
            event(&format!("next-{index}"), &day, &day, &padding)
        }));
        let text = feed(&events);
        let cap = 2 * 1024 * 1024;
        assert!(text.len() > cap);

        let fitted = fit_feed(&text, cap, TODAY).unwrap();

        assert!(fitted.len() <= cap);
        assert_eq!(fitted.matches("UID:next-").count(), 50);
        assert!(fitted.contains("UID:past-3999\r\n"));
        assert!(!fitted.contains("UID:past-0\r\n"));
    }

    fn tiny_past_feed(count: usize) -> String {
        let events: String = (0..count)
            .map(|index| {
                format!(
                    "BEGIN:VEVENT\r\nDTSTART:2015{:02}{:02}\r\nEND:VEVENT\r\n",
                    1 + index % 12,
                    1 + index % 28
                )
            })
            .collect();
        format!("BEGIN:VCALENDAR\r\n{events}END:VCALENDAR\r\n")
    }

    #[test]
    fn a_feed_with_more_events_than_the_cap_is_rejected() {
        let text = tiny_past_feed(FEED_MAX_EVENTS + 1);

        assert!(fit_feed(&text, text.len() - 1, TODAY).is_none());
    }

    #[test]
    fn a_feed_at_the_event_cap_is_still_trimmed() {
        let text = tiny_past_feed(FEED_MAX_EVENTS);

        let fitted = fit_feed(&text, text.len() - 1, TODAY).unwrap();

        assert_eq!(fitted.matches("BEGIN:VEVENT").count(), FEED_MAX_EVENTS - 1);
    }

    #[test]
    fn lowercase_property_names_still_mark_series() {
        let series = event("series", "20100101", "20100101", "rrule:FREQ=WEEKLY\r\n");
        let text = feed(&[series]).replace("BEGIN:VEVENT", "begin:vevent");

        assert!(fit_feed(&text, text.len() - 1, TODAY).is_none());
    }
}
