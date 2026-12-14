/**
 * Where the app keeps its view state.
 *
 * Normally the query string: `?view=experiments&experiment=<id>`, so every
 * view has a refreshable, shareable address.
 *
 * A build with VITE_IN_MEMORY_ROUTES=1 (`npm run build:claude`) keeps the
 * top-level view in memory instead. Hosts such as Claude's private artifact
 * viewer own the page's address: they block links that change it and strip
 * its fragment. Embedded wireframes still load as `./index.html?…&embed=1`,
 * which such hosts allow.
 */
export const inMemoryRoutes = import.meta.env.VITE_IN_MEMORY_ROUTES === "1";

const ROUTE_EVENT = "growth-patterns:route";

function initialRoute() {
  const params = new URLSearchParams(location.search);
  // In memory mode the top-level address belongs to the host; only an
  // embedded wireframe's own address is a route.
  return inMemoryRoutes && params.get("embed") !== "1"
    ? new URLSearchParams()
    : params;
}

let current = initialRoute();

/** The current route parameters (a copy: change it, then replace or navigate). */
export function routeParams() {
  return new URLSearchParams(
    inMemoryRoutes ? current : new URLSearchParams(location.search),
  );
}

/** A link to the view with these parameters. */
export function routeHref(params: URLSearchParams | string = "") {
  return `?${new URLSearchParams(params)}`;
}

/** The address an embedded wireframe frame loads. */
export function frameSrc(params: URLSearchParams) {
  return inMemoryRoutes ? `./index.html?${params}` : `?${params}`;
}

/** Record the current view's state without opening a new view. */
export function replaceRoute(params: URLSearchParams) {
  if (inMemoryRoutes) current = new URLSearchParams(params);
  else history.replaceState(history.state, "", routeHref(params));
}

/** Open the view with these parameters. */
export function navigate(params: URLSearchParams | string) {
  if (!inMemoryRoutes) {
    location.assign(routeHref(params));
    return;
  }
  current = new URLSearchParams(params);
  window.dispatchEvent(new Event(ROUTE_EVENT));
  window.scrollTo(0, 0);
}

/** Open a view in the page that embeds this wireframe, or here if none. */
export function navigateParent(params: URLSearchParams | string) {
  if (!inMemoryRoutes) {
    window.parent.location.assign(routeHref(params));
    return;
  }
  const host = parentApp();
  if (host) host.growthPatternsNavigate?.(String(new URLSearchParams(params)));
  else navigate(params);
}

/** Calls back whenever navigate() opens a new view in memory mode. */
export function onRouteChange(listener: () => void) {
  window.addEventListener(ROUTE_EVENT, listener);
  return () => window.removeEventListener(ROUTE_EVENT, listener);
}

type AppWindow = Window & { growthPatternsNavigate?: (query: string) => void };

/** The embedding page when it is this app (same origin), else null. */
function parentApp(): AppWindow | null {
  if (window.parent === window) return null;
  try {
    const host = window.parent as AppWindow;
    return typeof host.growthPatternsNavigate === "function" ? host : null;
  } catch {
    return null; // a cross-origin host, such as an artifact viewer
  }
}

/**
 * In memory mode, follow the app's own `?…` links without changing the
 * page's address. Links aimed at the parent frame open there.
 */
export function installInMemoryLinks() {
  if (!inMemoryRoutes) return;
  (window as AppWindow).growthPatternsNavigate = (query) => navigate(query);
  document.addEventListener(
    "click",
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      const href = link?.getAttribute("href");
      if (!link || !href?.startsWith("?")) return;
      const target = link.getAttribute("target");
      if (target === "_blank") return;
      event.preventDefault();
      if (target === "_top" || target === "_parent") navigateParent(href);
      else navigate(href);
    },
    true,
  );
}
