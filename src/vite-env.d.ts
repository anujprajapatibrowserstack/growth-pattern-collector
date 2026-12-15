/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "1" keeps top-level views in memory; see src/route.ts. */
  readonly VITE_IN_MEMORY_ROUTES?: string;
  /** "1" bundles the private captures present locally (Claude artifact only). */
  readonly VITE_INCLUDE_PRIVATE?: string;
}

/** Private capture paths this build can show; null means all (dev server). */
declare const __PRIVATE_REFERENCES__: readonly string[] | null;
