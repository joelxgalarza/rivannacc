import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CONTACT_CARD_DISPOSITION,
  CONTACT_CARD_PATH,
  CONTACT_CARD_TYPE,
  isContactCard,
  withContactCardHeaders,
} from "./contact-card.js";

const card = readFileSync(fileURLToPath(new URL("../contact.vcf", import.meta.url)));
const text = card.toString("latin1");

assert.equal(card.subarray(0, 13).toString("latin1"), "BEGIN:VCARD\r\n");
assert.equal(text.replace(/\r\n/g, "").includes("\n"), false);
assert.equal(text.replace(/\r\n/g, "").includes("\r"), false);
assert.equal(text.includes("PHOTO;ENCODING=b;TYPE=JPEG:"), true);
assert.equal(text.includes("TEL;TYPE=WORK,VOICE,MSG:+14342056384"), true);
assert.equal(text.trimEnd().endsWith("END:VCARD"), true);

assert.equal(isContactCard(CONTACT_CARD_PATH), true);
assert.equal(isContactCard("/contact.vcf/"), false);
assert.equal(isContactCard("/assets/rivanna-home-cleaning.vcf"), false);

const wrapped = withContactCardHeaders(new Response(card, {
  status: 200,
  headers: { "Cache-Control": "public, max-age=60" },
}));
assert.equal(wrapped.status, 200);
assert.equal(wrapped.headers.get("Content-Type"), CONTACT_CARD_TYPE);
assert.equal(wrapped.headers.get("Content-Disposition"), CONTACT_CARD_DISPOSITION);
assert.equal(wrapped.headers.get("Cache-Control"), "public, max-age=60");
assert.equal(Buffer.compare(Buffer.from(await wrapped.arrayBuffer()), card), 0);

console.log("contact card checks passed");
