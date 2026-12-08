/** Hostname for the paid voucher lander. Not served on the main domain. */
export const VOUCHER_HOST = "freevoucher.rivannahomecleaning.com";

export function isVoucherHost(hostname) {
  return hostname === VOUCHER_HOST;
}

/**
 * / and /free-oven-or-fridge are the lander.
 * /robots.txt is an allow-all file so crawlers can see the noindex tag.
 * /assets and the favicon are shared static files.
 * Anything else on this host redirects to the lander.
 */
export function voucherPathKind(pathname) {
  const path = pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;
  if (path === "/robots.txt") return "robots";
  if (path === "" || path === "/" || path === "/free-oven-or-fridge") return "page";
  if (path === "/favicon.ico" || path.startsWith("/assets/")) return "asset";
  return "redirect";
}

export const VOUCHER_ROBOTS = "User-agent: *\nAllow: /\n";

export const NOINDEX = "noindex, nofollow";
