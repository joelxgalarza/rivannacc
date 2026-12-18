/** Downloadable contact card for the Meta Instant Form. */
export const CONTACT_CARD_PATH = "/contact.vcf";

export const CONTACT_CARD_TYPE = "text/vcard; charset=utf-8";

export const CONTACT_CARD_DISPOSITION =
  'attachment; filename="rivanna-home-cleaning.vcf"';

export function isContactCard(pathname) {
  return pathname === CONTACT_CARD_PATH;
}

/**
 * Keep the asset body and every other header. Force the type and filename
 * phones need to open the card in Contacts.
 */
export function withContactCardHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("Content-Type", CONTACT_CARD_TYPE);
  headers.set("Content-Disposition", CONTACT_CARD_DISPOSITION);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers
  });
}
