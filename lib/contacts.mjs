// Pulls the people to contact out of a seller's description: "please contact: JD Younker
// jyounker@nmsu.edu 575-270-6776" -> { name: "JD Younker", email: "jyounker@nmsu.edu", phone: "(575) 270-6776" }.
// Shared by the site and the tests.

const PHONE = /\(?\b(\d{3})\)?[\s.\-]?(\d{3})[\s.\-](\d{4})\b/g;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi;
// Auction-house mailboxes and addresses that aren't a person to contact about this item.
const SKIP_EMAIL = /@(jjkane\.com|publicsurplus\.com|municibid\.com|govdeals\.com)$|^(no-?reply|donotreply)@/i;
const NOT_NAME = /^(Auction|Auctions|Location|Contact|Contacts|Please|Phone|Email|E-mail|Office|Officer|Contracting|Sales|Department|Dept|Street|Avenue|Road|County|City|Town|Pick|Pickup|Questions|For|Call|Text|Or|And|The|Site|Facility|Building|Property|Custodian|Manager|Unknown|Condition|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|US|USA|Fax|Cell|Mobile|Main|Ext)$/i;

function nameBefore(text, at) {
  const before = text.slice(Math.max(0, at - 70), at);
  const m = before.match(/([A-Z][A-Za-z'.-]+(?:\s+[A-Z]\.?)?\s+[A-Z][A-Za-z'.-]+)[\s@:,(\-]*$/);
  if (!m) return null;
  const words = m[1].split(/\s+/);
  if (words.some((w) => NOT_NAME.test(w.replace(/[.']/g, "")))) return null;
  return m[1];
}

export function contactsFromText(raw, limit = 3) {
  const text = String(raw ?? "").replace(/\s+/g, " ");
  const hits = [];
  for (const m of text.matchAll(EMAIL)) if (!SKIP_EMAIL.test(m[0])) hits.push({ at: m.index, end: m.index + m[0].length, email: m[0].toLowerCase() });
  for (const m of text.matchAll(PHONE)) {
    if (/^(800|888|877|866|855|844|833)$/.test(m[1])) continue; // company toll-free lines
    hits.push({ at: m.index, end: m.index + m[0].length, phone: `(${m[1]}) ${m[2]}-${m[3]}` });
  }
  hits.sort((a, b) => a.at - b.at);
  // Hits within a short stretch of text belong to the same person.
  const groups = [];
  for (const h of hits) {
    const g = groups[groups.length - 1];
    if (g && h.at - g.end < 45 && !(h.email && g.email) && !(h.phone && g.phone)) { Object.assign(g, h.email ? { email: h.email } : { phone: h.phone }); g.end = h.end; }
    else groups.push({ at: h.at, end: h.end, ...(h.email ? { email: h.email } : { phone: h.phone }) });
  }
  const out = [];
  for (const g of groups) {
    const c = { name: nameBefore(text, g.at) ?? undefined, phone: g.phone, email: g.email };
    if (out.some((o) => (c.email && o.email === c.email) || (c.phone && o.phone === c.phone))) continue;
    out.push(Object.fromEntries(Object.entries(c).filter(([, v]) => v)));
    if (out.length >= limit) break;
  }
  return out;
}
