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
import { IconButtonTooltips } from "@/components/common/icon_button_tooltips";
import { Suspense } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";

import { evict_stale_favicons } from "@/lib/favicon_cache_db";
import { start_date_favicon } from "@/lib/date_favicon";
import UnsupportedBrowserPage from "@/pages/unsupported_browser";
import { Provider } from "@/provider";
import { FullPageLoader } from "@/components/common/full_page_loader";
import { LoadingToastHost } from "@/components/common/loading_toast_host";
import { ErrorBoundary } from "@/components/ui/error_boundary";
import {
  start_version_check,
  version_check_blocking,
} from "@/lib/version_check";
import {
  error_message_of,
  is_chunk_load_error,
  trigger_chunk_recovery,
} from "@/lib/chunk_recovery";
import { show_self_xss_warning } from "@/lib/security/console_warning";
import { start_input_modality_tracking } from "@/lib/input_modality";
import { start_press_feedback } from "@/lib/press_feedback";
import { probe_webauthn_related_origins } from "@/lib/app_kind";
import { install_global_error_reporting } from "@/services/error_reporter";
import { connection_store } from "@/services/routing/connection_store";
import { apply_desktop_content_protection } from "@/native/desktop_content_protection";
import { start_desktop_link_bridge } from "@/native/desktop_link_bridge";
import { is_any_lockdown_active } from "@/services/lockdown_store";
import { preload_initial_language } from "@/lib/i18n/context";
import {
  app_pathname,
  resolve_account_basename,
} from "@/lib/account_index_url";
import { bind_mouse_history_buttons } from "@/lib/mouse_history_buttons";
import "@/styles/fonts.css";
import "@/styles/globals.css";
import "@/styles/mobile.css";
import "@/styles/print.css";

import { ignore_error } from "@/lib/ignore_error";
import { safe_local_get } from "@/lib/safe_storage";
import { capture_support_return } from "@/lib/support_return";
import { lazy_with_retry } from "@/utils/lazy_with_retry";
import {
  dismiss_boot_loader,
  reveal_boot_fallback,
  when_boot_root_has_content,
} from "@/lib/boot_loader";
import {
  is_mail_panel_path,
  read_initial_panel_appearance,
} from "@/pages/mail_panel/mail_panel_bridge";
import { apply_host_appearance } from "@/pages/mail_panel/mail_panel_appearance";

const App = lazy_with_retry(() => import("@/App"));
const MailPanelPage = lazy_with_retry(
  () => import("@/pages/mail_panel/mail_panel_page"),
);

const is_mail_panel = is_mail_panel_path(app_pathname());

if (is_mail_panel) {
  apply_host_appearance(read_initial_panel_appearance(window.location.search));
}

function warm_shell_chunk(): void {
  import("@/App").catch((caught) =>
    ignore_error("main:warm_shell_chunk", caught),
  );
}

function warm_startup_route_chunk(): void {
  const warm = (load: () => Promise<unknown>) => {
    load().catch((caught) => ignore_error("main:warm_startup_route", caught));
  };

  const path = app_pathname();
  const is_at = (route: string) =>
    path === route || path.startsWith(`${route}/`);

  if (is_at("/sign-in")) {
    warm(() => import("@/pages/sign_in"));
  } else if (is_at("/register") || is_at("/signup")) {
    warm(() => import("@/pages/register"));
  }
}

const browser_supported = typeof window.crypto?.subtle === "object";

if (browser_supported && !is_mail_panel) {
  warm_shell_chunk();
}

if (preload_initial_language() && !is_mail_panel) {
  warm_startup_route_chunk();
}

start_input_modality_tracking();
start_press_feedback();
void probe_webauthn_related_origins();
install_global_error_reporting();
start_date_favicon();
capture_support_return();

const cached_prefs_raw = safe_local_get("aster_preferences_cache");
let low_network_on_startup = false;

try {
  if (cached_prefs_raw) {
    const cached_prefs = JSON.parse(cached_prefs_raw);

    low_network_on_startup = cached_prefs.low_network_mode === true;
  }
} catch (caught) {
  ignore_error("main", caught);
}
if (!low_network_on_startup) {
  start_version_check();
}
if (low_network_on_startup) {
  const style = document.createElement("style");

  style.id = "aster-low-network-fonts";
  style.textContent =
    "*, *::before, *::after { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif !important; }";
  document.head.appendChild(style);
}
show_self_xss_warning();

connection_store.initialize().catch((caught) => ignore_error("main", caught));

const is_tauri_runtime =
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

if (is_tauri_runtime) {
  void import("@tauri-apps/api/core")
    .then(({ invoke }) => {
      void invoke("frontend_ready");
    })
    .catch((caught) => ignore_error("main", caught));
  void apply_desktop_content_protection(is_any_lockdown_active());
  void start_desktop_link_bridge();
  void import("@/native/tauri_tray")
    .then(({ sync_close_to_tray }) => sync_close_to_tray())
    .catch((caught) => ignore_error("main", caught));
}

if (is_tauri_runtime && "serviceWorker" in navigator) {
  (async () => {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      let did_clear = false;

      if (regs.length > 0) {
        await Promise.all(regs.map((r) => r.unregister()));
        did_clear = true;
      }
      if (typeof caches !== "undefined") {
        const keys = await caches.keys();

        if (keys.length > 0) {
          await Promise.all(keys.map((k) => caches.delete(k)));
          did_clear = true;
        }
      }
      if (did_clear && !sessionStorage.getItem("aster:sw-flushed")) {
        sessionStorage.setItem("aster:sw-flushed", "1");
        window.location.reload();
      }
    } catch (caught) {
      ignore_error("main:flush_tauri_service_worker", caught);
    }
  })();
}

window.addEventListener("unhandledrejection", (event) => {
  const message = error_message_of(event.reason);

  if (is_chunk_load_error(message)) {
    event.preventDefault();
    if (!trigger_chunk_recovery()) reveal_boot_fallback();

    return;
  }

  event.preventDefault();
});

window.addEventListener(
  "error",
  (event) => {
    const target = event.target as
      (HTMLElement & { src?: string; href?: string }) | null;

    if (
      target &&
      (target.tagName === "SCRIPT" ||
        target.tagName === "LINK" ||
        target.tagName === "IMG")
    ) {
      const url = target.src || target.href || "";

      if (
        (target.tagName === "SCRIPT" || target.tagName === "LINK") &&
        url.includes("/assets/")
      ) {
        if (!trigger_chunk_recovery()) reveal_boot_fallback();
      }

      return;
    }

    const message = event.message || "";

    if (is_chunk_load_error(message)) {
      if (!trigger_chunk_recovery()) reveal_boot_fallback();
    }
  },
  true,
);

if ("serviceWorker" in navigator && import.meta.env.DEV && !is_tauri_runtime) {
  void (async () => {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();

      if (regs.length === 0) return;

      await Promise.all(regs.map((r) => r.unregister().catch(() => false)));

      if (typeof caches !== "undefined") {
        const keys = await caches.keys();

        await Promise.all(keys.map((k) => caches.delete(k).catch(() => false)));
      }

      window.location.reload();
    } catch (caught) {
      ignore_error("main:dev_sw_reset", caught);
    }
  })();
}

if ("serviceWorker" in navigator && import.meta.env.PROD && !is_tauri_runtime) {
  const legacy_sw_reset = (async (): Promise<boolean> => {
    try {
      let already_reset = false;

      try {
        already_reset = localStorage.getItem("aster_sw_reset_v1") === "1";
      } catch (caught) {
        ignore_error("main:legacy_sw_reset", caught);
      }

      if (already_reset) return true;

      const [regs, cache_keys] = await Promise.all([
        navigator.serviceWorker.getRegistrations(),
        typeof caches !== "undefined" ? caches.keys() : Promise.resolve([]),
      ]);
      const has_legacy_state = regs.length > 0 || cache_keys.length > 0;

      try {
        localStorage.setItem("aster_sw_reset_v1", "1");
      } catch (caught) {
        ignore_error("main:legacy_sw_reset", caught);
      }

      if (!has_legacy_state) return true;

      await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
      await Promise.all(
        cache_keys.map((k) => caches.delete(k).catch(() => false)),
      );

      let already_reloaded = false;

      try {
        already_reloaded =
          sessionStorage.getItem("aster_sw_reset_reloaded") === "1";
      } catch (caught) {
        ignore_error("main:legacy_sw_reset", caught);
      }

      if (already_reloaded) return true;

      try {
        sessionStorage.setItem("aster_sw_reset_reloaded", "1");
      } catch (caught) {
        ignore_error("main:legacy_sw_reset", caught);
      }

      window.location.reload();

      return false;
    } catch {
      return true;
    }
  })();

  window.addEventListener("load", async () => {
    const should_register = await legacy_sw_reset;

    if (!should_register) return;

    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        updateViaCache: "none",
      });

      const activate_waiting = (sw: ServiceWorker) => {
        sw.postMessage({ type: "SKIP_WAITING" });
      };

      if (registration.waiting) {
        activate_waiting(registration.waiting);
      }

      registration.addEventListener("updatefound", () => {
        const new_worker = registration.installing;

        if (!new_worker) return;

        new_worker.addEventListener("statechange", () => {
          if (
            new_worker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            activate_waiting(new_worker);
          }
        });
      });

      setInterval(
        () => {
          registration
            .update()
            .catch((caught) => ignore_error("main:activate_waiting", caught));
        },
        60 * 60 * 1000,
      );
    } catch (caught) {
      ignore_error("main:legacy_sw_reset", caught);
    }
  });
}

const Router = is_tauri_runtime ? HashRouter : BrowserRouter;
const router_basename = resolve_account_basename();
bind_mouse_history_buttons(window);

function RootShell(): JSX.Element {
  if (!browser_supported) return <UnsupportedBrowserPage />;

  if (is_mail_panel) {
    return (
      <Suspense fallback={null}>
        <MailPanelPage />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<FullPageLoader />}>
      <App />
    </Suspense>
  );
}

const BOOT_VERSION_CHECK_MARKER = "aster:boot_version_checked_at";
const BOOT_VERSION_CHECK_TTL_MS = 60_000;

async function run_boot_version_check(): Promise<void> {
  if (!import.meta.env.PROD) return;
  if (is_tauri_runtime) return;
  try {
    const last = Number(
      sessionStorage.getItem(BOOT_VERSION_CHECK_MARKER) || "0",
    );

    if (last && Date.now() - last < BOOT_VERSION_CHECK_TTL_MS) return;
  } catch (caught) {
    ignore_error("main:run_boot_version_check", caught);
  }
  try {
    sessionStorage.setItem(BOOT_VERSION_CHECK_MARKER, String(Date.now()));
  } catch (caught) {
    ignore_error("main:run_boot_version_check", caught);
  }

  try {
    await version_check_blocking(1500);
  } catch (caught) {
    ignore_error("main:run_boot_version_check", caught);
  }
}

function mount_app(): void {
  try {
    ReactDOM.createRoot(document.getElementById("root")!).render(
      <Router basename={router_basename}>
        <Provider>
          <ErrorBoundary>
            <RootShell />
            <IconButtonTooltips />
          </ErrorBoundary>
          <LoadingToastHost />
        </Provider>
      </Router>,
    );
  } catch (caught) {
    ignore_error("main:mount_app", caught);
    reveal_boot_fallback();
  }
}

mount_app();
void run_boot_version_check();

setTimeout(() => {
  evict_stale_favicons().catch((caught) =>
    ignore_error("main:mount_app", caught),
  );
}, 3000);

function dismiss_initial_loader() {
  if (typeof document === "undefined") return;
  dismiss_boot_loader();
}

let loader_dismissed = false;
const dismiss_once = () => {
  if (loader_dismissed) return;
  loader_dismissed = true;
  dismiss_initial_loader();
};

window.addEventListener("astermail:app-ready", dismiss_once, { once: true });

window.addEventListener("astermail:auth-loaded", () => {
  const path = app_pathname();

  if (path.startsWith("/sign-in") || path.startsWith("/register")) {
    dismiss_once();
  }
});

setTimeout(() => when_boot_root_has_content(dismiss_once), 5000);
