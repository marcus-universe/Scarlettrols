/// <reference types="svelte" />
/// <reference types="vite/client" />

// Newer HTML attributes not yet in svelte/elements
declare module "svelte/elements" {
  interface HTMLAttributes<T> {
    focusgroup?: string;
    closedby?: "any" | "closerequest" | "none";
  }
  interface HTMLButtonAttributes {
    commandfor?: string;
    command?: string;
  }
}

export {};
