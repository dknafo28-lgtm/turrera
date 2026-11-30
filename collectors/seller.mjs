// Seller, pickup location and contact details for a lot, in one shape for every source.
// { name, unit, address: [lines], contact: { name, phone, email }, payment, shipping, notes: [..] }

const clean = (v) => {
  const s = String(v ?? "").replace(/\bnull\b/gi, "").replace(/\s+/g, " ").trim();
  return s || null;
};
const phone = (v) => {
  const d = String(v ?? "").replace(/\D/g, "");
  if (d.length === 10) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  if (d.length === 11 && d.startsWith("1")) return `(${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7)}`;
  return clean(v);
};
// "ShannellLong" -> "Shannell Long"
const person = (v) => clean(String(v ?? "").replace(/([a-z])([A-Z])/g, "$1 $2"));
const compact = (o) => {
  for (const k of Object.keys(o)) {
    const v = o[k];
    if (v == null || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && !Object.values(v).some(Boolean))) delete o[k];
  }
  return Object.keys(o).length ? o : null;
};

// GSA keeps the agency, where the item sits, the custodian and the contracting officer in its feed.
export function gsaSeller(raw) {
  if (!raw) return null;
  const cityLine = [clean(raw.propertyCity), [clean(raw.propertyState), clean(raw.propertyZip)].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const custodianCity = [clean(raw.locationCity), [clean(raw.locationST), clean(raw.locationZip)?.slice(0, 5)].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  return compact({
    name: clean(raw.agencyName),
    unit: clean(raw.bureauName) !== clean(raw.agencyName) ? clean(raw.bureauName) : null,
    address: [clean(raw.propertyAddr1), clean(raw.propertyAddr2), clean(raw.propertyAddr3), cityLine].filter(Boolean),
    custodian: compact({ name: clean(raw.locationOrg), address: [clean(raw.locationStAddr), custodianCity].filter(Boolean) }),
    contact: compact({ name: person(raw.contractOfficer), phone: phone(raw.coPhone), email: clean(raw.coEmail)?.toLowerCase(), role: "Contracting officer" }),
    notes: [clean(raw.instruction)].filter(Boolean),
  });
}

// Public Surplus item pages: the pick-up block, payment, shipping and the key terms.
// (Their contact details are only shown to signed-in Public Surplus users, so there are none here.)
export function publicSurplusSeller(html) {
  const text = String(html ?? "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "\n")
    .replace(/&nbsp;?/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n");
  const block = (label, stop) => {
    const m = text.match(new RegExp(`\\n${label}\\n([\\s\\S]*?)\\n(?:${stop})\\n`));
    return m ? m[1].split("\n").map((l) => l.trim()).filter(Boolean) : [];
  };
  const pick = block("Pick-up Location", "Auction Contact|Payment|Shipping");
  let name = null; let address = [];
  if (pick.length) {
    const open = pick.indexOf("[");
    const close = pick.indexOf("]");
    name = clean(pick[0]);
    const addr = open >= 0 && close > open ? pick.slice(open + 1, close) : pick.slice(1);
    // "Gold Bar," "WA" "98251" -> "Gold Bar, WA 98251"
    const lines = addr.map((l) => l.replace(/,$/, ""));
    const zipAt = lines.findIndex((l) => /^\d{5}(-\d{4})?$/.test(l));
    if (zipAt >= 2) address = [...lines.slice(0, zipAt - 2), `${lines[zipAt - 2]}, ${lines[zipAt - 1]} ${lines[zipAt]}`];
    else address = lines;
  }
  const payment = block("Payment", "Shipping|Bid on Item").join(", ") || null;
  const shipping = block("Shipping", "Bid on Item|Region:").join(", ") || null;
  const sentences = text.split("\n").flatMap((line) => line.split(/(?<=[.!])\s+/));
  const notes = [];
  for (const re of [/inspection/i, /payment .*(within|due)/i, /sales tax/i, /(removed|removal|pick(ed)?[- ]up) .*within/i]) {
    const s = sentences.find((x) => re.test(x) && x.length < 260 && !notes.includes(x));
    if (s) notes.push(s.trim());
  }
  return compact({ name, address, payment, shipping, notes });
}

// Municibid and JJ Kane give the agency name and town only.
export function basicSeller(lot) {
  return compact({ name: clean(lot.agency), address: [[clean(lot.city), clean(lot.state)].filter(Boolean).join(", ")].filter(Boolean) });
}
