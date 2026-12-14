/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "1" keeps top-level views in memory; see src/route.ts. */
  readonly VITE_IN_MEMORY_ROUTES?: string;
}
