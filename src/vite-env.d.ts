/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_TANYA_AGUNG_API?: string;
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
