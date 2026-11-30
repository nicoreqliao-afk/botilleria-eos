declare module "cloudflare:workers" {
  export const env: {
    DB: import("@cloudflare/workers-types").D1Database;
    UPLOADS: import("@cloudflare/workers-types").KVNamespace;
    ASSETS: import("@cloudflare/workers-types").Fetcher;
    ADMIN_PASSWORD: string;
    SESSION_SECRET: string;
  };
}
