/// <reference types="vite/client" />

declare const __XU_VERSION__: string;
declare const __XU_BUILD_ID__: string;

interface ImportMetaEnv {
  /** SHA-256 hex of the 6-digit export passcode. Empty or missing keeps the export locked. See .env.example. */
  readonly VITE_EXPORT_PASSCODE_HASH?: string;
}
