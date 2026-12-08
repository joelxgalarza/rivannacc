/** Paid landers live on this host only. The main domain does not serve them. */
export const VOUCHER_HOST = "freevoucher.rivannahomecleaning.com";

/**
 * New lander codes are random 2-character letter+digit pairs.
 * They avoid l, 1, o, 0, and i so a code stays easy to read aloud.
 * Add a page file, then one entry here.
 */
export const LANDER_FILES = {
  m4: "voucher.html",
};

export const DEFAULT_LANDER = "m4";

export const VOUCHER_ROBOTS = "User-agent: *\nAllow: /\n";

export const NOINDEX = "noindex, nofollow";

const CALENDAR_SRC = "https://api.leadconnectorhq.com/widget/booking/k2QR6BUxxsdIHPbV6qOt";

const FORWARDED_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "fbclid",
];

export function isVoucherHost(hostname) {
  return hostname === VOUCHER_HOST;
}

function barePath(pathname) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

/** "/booknow-m4" -> "m4". Anything else, including /booknow, is not a code. */
export function landerCode(pathname) {
  const match = barePath(pathname).match(/^\/booknow-([a-z0-9]+)$/i);
  return match ? match[1].toLowerCase() : null;
}

/**
 * utm_content defaults to booknow-<code>. A utm_content already on the
 * page URL wins. Other listed params are copied only when the page has them.
 */
export function calendarSrc(pageUrl, code) {
  const url = new URL(CALENDAR_SRC);
  const content = pageUrl.searchParams.get("utm_content");
  url.searchParams.set("utm_content", content || "booknow-" + code);
  FORWARDED_PARAMS.forEach(function (key) {
    const value = pageUrl.searchParams.get(key);
    if (value) url.searchParams.set(key, value);
  });
  return url.toString();
}

export function attributeCalendar(html, pageUrl, code) {
  const src = calendarSrc(pageUrl, code);
  return html.replace(
    'src="' + CALENDAR_SRC + '"',
    'src="' + src + '"'
  );
}

function noindexHeaders(extra) {
  const headers = {
    "X-Robots-Tag": NOINDEX,
    "Cache-Control": "no-store",
  };
  if (extra) {
    Object.keys(extra).forEach(function (key) {
      headers[key] = extra[key];
    });
  }
  return headers;
}

function redirectToDefault(pageUrl) {
  const target = "/booknow-" + DEFAULT_LANDER + pageUrl.search;
  return new Response(null, {
    status: 302,
    headers: noindexHeaders({ Location: target }),
  });
}

/**
 * Returns a Response, or null when the caller should serve a static asset.
 * pagesByFile maps a LANDER_FILES value to that page's HTML.
 */
export function voucherReply(request, pagesByFile) {
  const url = new URL(request.url);
  const path = barePath(url.pathname);

  if (path === "/robots.txt") {
    return new Response(VOUCHER_ROBOTS, {
      headers: noindexHeaders({
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      }),
    });
  }

  if (path === "/favicon.ico" || path.startsWith("/assets/")) return null;

  const code = landerCode(path);
  const file = code ? LANDER_FILES[code] : null;
  const html = file ? pagesByFile[file] : null;
  if (html) {
    return new Response(attributeCalendar(html, url, code), {
      headers: noindexHeaders({
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
      }),
    });
  }

  return redirectToDefault(url);
}
