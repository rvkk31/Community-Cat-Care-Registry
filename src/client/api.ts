import type { Result } from "@ubccpsc/210-toolkit/core";


/** The shape of `fetch`: the browser's own function has this type. */
export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

