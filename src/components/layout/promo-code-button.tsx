"use client";

import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "mono.promoCode";

function savePromoCode(code: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Ignore storage failures (private mode / blocked storage).
  }
}

async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.setAttribute("readonly", "true");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

type PromoCodeButtonProps = {
  code: string;
  className?: string;
  tone?: "light" | "dark";
};

export function PromoCodeButton({
  code,
  className,
  tone = "light",
}: PromoCodeButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    savePromoCode(code);
    const ok = await copyText(code);
    if (!ok) return;

    setCopied(true);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setCopied(false), 1600);
  }

  const toneClasses =
    tone === "dark"
      ? "border-primary/20 bg-primary/5 text-primary hover:bg-primary/10"
      : "border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/15";

  return (
    <span className={className}>
      <span className="inline-flex items-center gap-1.5">
        <span
          dir="ltr"
          className={
            tone === "dark"
              ? "inline-flex items-center rounded-full border border-primary/20 bg-background px-2 py-0.5 font-mono text-[11px] leading-5 text-primary"
              : "inline-flex items-center rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-2 py-0.5 font-mono text-[11px] leading-5 text-primary-foreground"
          }
        >
          {code}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none ${toneClasses} ${
            tone === "light"
              ? "focus-visible:ring-offset-dark"
              : "focus-visible:ring-offset-background"
          }`}
          aria-label={copied ? "کد کپی شد" : `کپی کد ${code}`}
        >
          {copied ? "کپی شد" : "کپی کد"}
        </button>
      </span>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {copied ? "کد تخفیف کپی شد" : ""}
      </span>
    </span>
  );
}
