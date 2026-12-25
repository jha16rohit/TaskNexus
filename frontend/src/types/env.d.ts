/// <reference types="vite/client" />

declare global {
  interface ImportMetaEnv {
    readonly VITE_DATA_MODE?: 'mock' | 'api'
  }
}

export {}
