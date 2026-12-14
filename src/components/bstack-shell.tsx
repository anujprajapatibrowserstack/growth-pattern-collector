import type { ReactNode } from "react";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "./kit";

/**
 * BrowserStack product shell, following the DesignStack shell used in the
 * design team's product prototypes: a dark top bar with the BrowserStack mark
 * and product name, a white left rail, and a white page heading above a
 * gray-50 content area. Colours come from semantic tokens only.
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

export function TopNav({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-[var(--layer-sticky)] bg-inverse text-inverse-foreground">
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
        {children}
      </div>
    </header>
  );
}

export function RailSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = `rail-${title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <div role="group" aria-labelledby={id} className="py-2">
      <h2
        id={id}
        className="px-5 pb-1.5 pt-2 text-xs font-semibold text-foreground-subtle"
      >
        {title}
      </h2>
      <ul className="flex flex-col gap-0.5">{children}</ul>
    </div>
  );
}

export function RailItem({
  icon,
  label,
  count,
  active,
  onSelect,
}: {
  icon?: ReactNode;
  label: string;
  count?: number;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <li className="mx-2">
      <button
        type="button"
        aria-pressed={active}
        onClick={onSelect}
        className={cn(
          "flex min-h-[34px] w-full items-center gap-2.5 rounded-md px-3 text-left text-[13px] [&_svg]:size-[18px] [&_svg]:shrink-0",
          active
            ? "bg-selected font-semibold text-selected-foreground"
            : "font-medium text-foreground hover:bg-surface-sunken [&_svg]:text-muted-foreground",
        )}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {count !== undefined && (
          <span
            className={cn(
              "text-xs tabular-nums",
              active ? "text-selected-foreground" : "text-muted-foreground",
            )}
          >
            {count}
          </span>
        )}
      </button>
    </li>
  );
}

export function LeftRail({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={label}
      className="hidden w-60 shrink-0 border-r border-border bg-card lg:block"
    >
      <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-2">
        {children}
      </div>
    </aside>
  );
}

export function Breadcrumb({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-2">
      <ol className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
        <li className="flex items-center">
          <a
            href="?"
            className="flex min-h-6 items-center rounded-sm hover:text-foreground"
          >
            <Home className="size-4" aria-hidden="true" />
            <span className="sr-only">All growth patterns, no filters</span>
          </a>
        </li>
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1.5">
            <ChevronRight
              className="size-4 text-foreground-subtle"
              aria-hidden="true"
            />
            {item.href ? (
              <a
                href={item.href}
                className="rounded-sm hover:text-foreground hover:underline"
              >
                {item.label}
              </a>
            ) : (
              <span
                aria-current={index === items.length - 1 ? "page" : undefined}
                className="font-medium text-foreground"
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeading({
  breadcrumb,
  title,
  description,
  meta,
  actions,
  tabs,
}: {
  breadcrumb?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  tabs?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "border-b border-border bg-card px-4 pt-6 sm:px-6",
        !tabs && "pb-6",
      )}
    >
      {breadcrumb}
      <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold leading-tight text-foreground">
            {title}
          </h1>
          {description && (
            <p className="mt-1.5 max-w-3xl text-sm leading-5 text-muted-foreground">
              {description}
            </p>
          )}
          {meta && (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
              {meta}
            </div>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>
      {tabs && <div className="mt-4">{tabs}</div>}
    </div>
  );
}

/** DesignStack underline tabs used as filters (one shared result list). */
export function FilterTabs<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mb-px flex gap-6 overflow-x-auto"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex min-h-10 shrink-0 items-center gap-1.5 border-b-2 px-1 text-[13px] font-medium whitespace-nowrap",
            value === option.value
              ? "border-primary text-link"
              : "border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground",
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span
              className={cn(
                "rounded-full px-1.5 text-xs tabular-nums",
                value === option.value
                  ? "bg-selected text-selected-foreground"
                  : "bg-secondary text-secondary-foreground",
              )}
            >
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
