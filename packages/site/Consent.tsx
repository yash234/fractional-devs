"use client";
import { useEffect, useState } from "react";
import { tracker } from "./events";
const storage = "fd.analytics.v1";
const stream = tracker((payload) => layer().push(payload));
function layer() {
  return ((window as Window & { dataLayer?: unknown[] }).dataLayer ??= []);
}
function consent(...args: string[] | [string, string, Record<string, string>]) {
  // Google consent commands use an Arguments object.
  layer().push(arguments);
  void args;
}
const denied = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};
export function Consent({ id, url }: { id: string; url: string }) {
  const [choice, set] = useState<string | null>(null);
  const [open, show] = useState(false);
  useEffect(() => {
    try {
      const value = localStorage.getItem(storage);
      set(value);
      show(!value);
    } catch {
      show(true);
    }
    const sync = (event: StorageEvent) => {
      if (event.key === storage) location.reload();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (choice !== "yes" || location.origin !== new URL(url).origin) return;
    if (!document.getElementById("fd-gtm")) {
      consent("consent", "default", denied);
      consent("consent", "update", { ...denied, analytics_storage: "granted" });
      layer().push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.async = true;
      script.id = "fd-gtm";
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtm.js?id=" + id;
      document.head.append(script);
    }
    stream.consent(true);
    stream.visit(url);
    const events = new AbortController();
    const { signal } = events;
    document.addEventListener(
      "click",
      (e) => {
        const a =
          e.target instanceof Element && e.target.closest('a[href="/contact"]');
        if (a)
          stream.event({
            event: "cta_click",
            placement: a.closest("header")
              ? "nav"
              : a.closest("footer")
                ? "footer"
                : "body",
          });
      },
      { signal },
    );
    const form = document.querySelector("main form");
    form?.addEventListener(
      "input",
      () => stream.event({ event: "form_start" }),
      { once: true, signal },
    );
    form?.addEventListener(
      "submit",
      () =>
        requestAnimationFrame(() => {
          if (form.querySelector('[aria-invalid="true"]'))
            stream.event({ event: "form_error", category: "validation" });
        }),
      { signal },
    );
    const article = document.querySelector("main article");
    let seconds = 0;
    const timer =
      article &&
      setInterval(() => {
        if (document.visibilityState !== "visible" || !document.hasFocus())
          return;
        const rect = article.getBoundingClientRect();
        if (++seconds >= 60 && rect.top + rect.height / 2 <= innerHeight) {
          stream.event({ event: "article_engaged" });
          clearInterval(timer!);
        }
      }, 1000);
    return () => {
      events.abort();
      if (timer) clearInterval(timer);
    };
  }, [choice, id, url]);
  function choose(value: string) {
    try {
      localStorage.setItem(storage, value);
    } catch {
      /* Session only */
    }
    if (value === "no" && choice === "yes") {
      stream.consent(false);
      consent("consent", "update", denied);
      location.reload();
    }
    set(value);
    show(false);
  }
  return (
    <aside className="panel stack" aria-label="Analytics preferences">
      {open ? (
        <>
          <p>
            Allow Google Analytics to measure page visits and interactions?
            Advertising stays off. Change your choice anytime.
          </p>
          <button className="btn" onClick={() => choose("yes")}>
            Accept analytics
          </button>
          <button className="btn" onClick={() => choose("no")}>
            Reject analytics
          </button>
        </>
      ) : (
        <button onClick={() => show(true)}>Analytics settings</button>
      )}
    </aside>
  );
}
