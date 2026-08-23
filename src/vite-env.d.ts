/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 'api' selects ApiWorkbenchDataSource; anything else (including unset) keeps MockWorkbenchDataSource — see services/currentDataSource.ts. */
  readonly VITE_WORKBENCH_DATASOURCE?: string;
  /** Real backend base URL; defaults to http://127.0.0.1:8000 — see services/api/httpClient.ts. */
  readonly VITE_WORKBENCH_BACKEND_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
