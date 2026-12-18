/* The v2 portfolio lives at the site root; the original portfolio is kept under /v1. */
export const V1_BASE = "/v1";

/** A path on the original portfolio: v1Path("/about") → "/v1/about", v1Path("/#works") → "/v1#works". */
export const v1Path = (path = "/") => {
  if (path === "/") return V1_BASE;
  if (path.startsWith("/#")) return `${V1_BASE}${path.slice(1)}`;
  return `${V1_BASE}${path}`;
};

export const isV1Path = (pathname: string) => pathname === V1_BASE || pathname.startsWith(`${V1_BASE}/`);
