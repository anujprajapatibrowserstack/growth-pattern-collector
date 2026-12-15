import { useEffect, useState } from "react";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { cn } from "./kit";
import { currentTheme, onThemeChange, setTheme } from "../theme";

/**
 * BrowserStack product shell: a dark top bar with the BrowserStack mark and
 * product name. Colours come from semantic tokens only.
 */

export const PRODUCT_NAME = "Growth Patterns";

export function BStackLogo({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-[22px] shrink-0", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="bstack-logo-gradient" cx="0.3" cy="0.3" r="1">
          <stop offset="0%" stopColor="#FF9E1B" />
          <stop offset="60%" stopColor="#F47923" />
          <stop offset="100%" stopColor="#922F00" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="11" fill="url(#bstack-logo-gradient)" />
      <path
        d="M8 7 Q11 6 13 8 Q14 10 12 12 Q9 13 7 11 Z"
        fill="#3E2723"
        opacity="0.75"
      />
      <path
        d="M14 13 Q16 13 17 15 Q16 17 14 17 Q13 15 14 13 Z"
        fill="#3E2723"
        opacity="0.75"
      />
    </svg>
  );
}

export function SkipLink() {
  return (
    <a
      href="#main-content"
      onClick={(event) => {
        // Move focus without touching the address, which some hosts own.
        const main = document.getElementById("main-content");
        if (!main) return;
        event.preventDefault();
        if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
        main.focus();
        main.scrollIntoView();
      }}
      className="fixed left-4 top-3 z-[var(--layer-tooltip)] -translate-y-24 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-lg focus:translate-y-0"
    >
      Skip to content
    </a>
  );
}

function ThemeToggle() {
  const [theme, setCurrent] = useState(currentTheme);
  useEffect(() => onThemeChange(() => setCurrent(currentTheme())), []);
  const dark = theme === "dark";
  return (
    <button
      type="button"
      aria-pressed={dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="grid size-9 place-items-center rounded-md text-inverse-muted-foreground hover:bg-inverse-foreground/10 hover:text-inverse-foreground focus-visible:outline-ring-inverse"
    >
      {dark ? (
        <Sun className="size-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="size-[18px]" aria-hidden="true" />
      )}
      <span className="sr-only">Dark mode</span>
    </button>
  );
}

export function TopNav() {
  return (
    <header className="sticky top-0 z-[var(--layer-sticky)] border-b border-inverse-foreground/10 bg-inverse text-inverse-foreground">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
        <a
          href="?"
          className="flex min-h-10 items-center gap-2.5 rounded-md focus-visible:outline-ring-inverse"
        >
          <BStackLogo />
          <span className="text-[15px] font-bold">BrowserStack</span>
          <span className="text-[15px] font-medium text-inverse-foreground">
            {PRODUCT_NAME}
          </span>
        </a>
        <div className="flex-1" />
        <ThemeToggle />
      </div>
    </header>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-10 items-center gap-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {label}
    </a>
  );
}
