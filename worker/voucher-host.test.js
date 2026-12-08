import assert from "node:assert/strict";
import { isVoucherHost, voucherPathKind, VOUCHER_ROBOTS } from "./voucher-host.js";

assert.equal(isVoucherHost("freevoucher.rivannahomecleaning.com"), true);
assert.equal(isVoucherHost("rivannahomecleaning.com"), false);
assert.equal(isVoucherHost("www.rivannahomecleaning.com"), false);

assert.equal(voucherPathKind("/"), "page");
assert.equal(voucherPathKind(""), "page");
assert.equal(voucherPathKind("/free-oven-or-fridge"), "page");
assert.equal(voucherPathKind("/free-oven-or-fridge/"), "page");
assert.equal(voucherPathKind("/robots.txt"), "robots");
assert.equal(voucherPathKind("/assets/images/hero.jpg"), "asset");
assert.equal(voucherPathKind("/favicon.ico"), "asset");
assert.equal(voucherPathKind("/booknow"), "redirect");
assert.equal(voucherPathKind("/freevoucher"), "redirect");

assert.equal(VOUCHER_ROBOTS.includes("Disallow"), false);
assert.match(VOUCHER_ROBOTS, /Allow:\s*\//);

console.log("voucher host checks passed");
