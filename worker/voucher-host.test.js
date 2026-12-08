import assert from "node:assert/strict";
import {
  DEFAULT_LANDER,
  LANDER_FILES,
  VOUCHER_ROBOTS,
  attributeCalendar,
  calendarSrc,
  isVoucherHost,
  landerCode,
  voucherReply,
} from "./voucher-host.js";

const html = '<iframe src="https://api.leadconnectorhq.com/widget/booking/k2QR6BUxxsdIHPbV6qOt" title="Book"></iframe>';
const pages = { "voucher.html": html };

assert.equal(isVoucherHost("freevoucher.rivannahomecleaning.com"), true);
assert.equal(isVoucherHost("rivannahomecleaning.com"), false);
assert.equal(isVoucherHost("www.rivannahomecleaning.com"), false);

assert.equal(landerCode("/booknow-m4"), "m4");
assert.equal(landerCode("/booknow-m4/"), "m4");
assert.equal(landerCode("/booknow"), null);
assert.equal(landerCode("/booknow-zz"), "zz");
assert.equal(landerCode("/"), null);
assert.equal(LANDER_FILES.m4, "voucher.html");
assert.equal(DEFAULT_LANDER, "m4");
assert.equal(LANDER_FILES.a1, undefined);

assert.equal(VOUCHER_ROBOTS.includes("Disallow"), false);
assert.match(VOUCHER_ROBOTS, /Allow:\s*\//);

const plain = new URL("https://freevoucher.rivannahomecleaning.com/booknow-m4");
const src = new URL(calendarSrc(plain, "m4"));
assert.equal(src.searchParams.get("utm_content"), "booknow-m4");
assert.equal(src.searchParams.get("utm_source"), null);

const tagged = new URL("https://freevoucher.rivannahomecleaning.com/booknow-m4?utm_source=facebook&utm_medium=paid&utm_campaign=dec&utm_content=adset&utm_term=fridge&fbclid=click1");
const taggedSrc = new URL(calendarSrc(tagged, "m4"));
assert.equal(taggedSrc.searchParams.get("utm_source"), "facebook");
assert.equal(taggedSrc.searchParams.get("utm_medium"), "paid");
assert.equal(taggedSrc.searchParams.get("utm_campaign"), "dec");
assert.equal(taggedSrc.searchParams.get("utm_content"), "adset");
assert.equal(taggedSrc.searchParams.get("utm_term"), "fridge");
assert.equal(taggedSrc.searchParams.get("fbclid"), "click1");

const page = voucherReply(new Request(plain), pages);
assert.equal(page.status, 200);
assert.equal(page.headers.get("X-Robots-Tag"), "noindex, nofollow");
const body = await page.text();
assert.match(body, /utm_content=booknow-m4/);
assert.equal(body.includes("free-oven-or-fridge"), false);

const root = voucherReply(new Request("https://freevoucher.rivannahomecleaning.com/?utm_source=facebook"), pages);
assert.equal(root.status, 302);
assert.equal(root.headers.get("Location"), "/booknow-m4?utm_source=facebook");

const unknown = voucherReply(new Request("https://freevoucher.rivannahomecleaning.com/booknow-zz"), pages);
assert.equal(unknown.status, 302);
assert.equal(unknown.headers.get("Location"), "/booknow-m4");

const oldPath = voucherReply(new Request("https://freevoucher.rivannahomecleaning.com/free-oven-or-fridge"), pages);
assert.equal(oldPath.status, 302);
assert.equal(oldPath.headers.get("Location"), "/booknow-m4");

const robots = voucherReply(new Request("https://freevoucher.rivannahomecleaning.com/robots.txt"), pages);
assert.equal(robots.status, 200);
assert.equal(await robots.text(), VOUCHER_ROBOTS);

assert.equal(voucherReply(new Request("https://freevoucher.rivannahomecleaning.com/assets/images/hero.jpg"), pages), null);

const attributed = attributeCalendar(html, tagged, "m4");
assert.match(attributed, /utm_source=facebook/);
assert.match(attributed, /utm_content=adset/);

console.log("voucher host checks passed");
