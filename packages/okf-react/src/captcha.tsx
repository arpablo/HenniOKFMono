"use client";

import { useEffect, useRef } from "react";
import type { CaptchaWidget } from "@okfmono/okf-accounts/roles";

/**
 * The widget of a captcha service (Cloudflare Turnstile or hCaptcha). It
 * loads the script of the service once, draws the check into its box and
 * hands the answer to `onToken`; an expired or failed answer becomes null.
 * The browser sends the answer in the header `CAPTCHA_HEADER`, and the
 * library of the accounts checks it with the service.
 */

type Api = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string | number;
  reset: (id?: string | number) => void;
};

const SCRIPTS: Record<CaptchaWidget["provider"], { src: string; global: string }> = {
  turnstile: {
    src: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
    global: "turnstile",
  },
  hcaptcha: { src: "https://js.hcaptcha.com/1/api.js?render=explicit", global: "hcaptcha" },
};

const loading = new Map<string, Promise<Api>>();

function load(provider: CaptchaWidget["provider"]): Promise<Api> {
  const { src, global } = SCRIPTS[provider];
  const ready = () => (window as unknown as Record<string, Api | undefined>)[global];
  let promise = loading.get(src);
  if (!promise) {
    promise = new Promise<Api>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onerror = () => reject(new Error(`captcha script failed: ${provider}`));
      script.onload = () => {
        // The global appears with the script; wait briefly if it is late.
        const wait = (left: number) => {
          const api = ready();
          if (api) resolve(api);
          else if (left > 0) setTimeout(() => wait(left - 1), 100);
          else reject(new Error(`captcha not ready: ${provider}`));
        };
        wait(50);
      };
      document.head.appendChild(script);
    });
    loading.set(src, promise);
  }
  return promise;
}

export function CaptchaField({
  widget,
  onToken,
  resetKey = 0,
}: {
  widget: CaptchaWidget;
  onToken: (token: string | null) => void;
  /** A new value draws a fresh check, such as after a failed submission. */
  resetKey?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const handler = useRef(onToken);
  useEffect(() => {
    handler.current = onToken;
  }, [onToken]);

  useEffect(() => {
    let cancelled = false;
    const element = box.current;
    if (!element) return;
    element.replaceChildren();
    load(widget.provider)
      .then((api) => {
        if (cancelled) return;
        api.render(element, {
          sitekey: widget.siteKey,
          callback: (token) => handler.current(token),
          "expired-callback": () => handler.current(null),
          "error-callback": () => handler.current(null),
        });
      })
      .catch(() => handler.current(null));
    return () => {
      cancelled = true;
      handler.current(null);
    };
  }, [widget.provider, widget.siteKey, resetKey]);

  return <div ref={box} className="okf-captcha" />;
}
