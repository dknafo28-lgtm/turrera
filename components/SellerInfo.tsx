// Who is selling the lot, where it is, and how to reach them, from what the auction publishes.
export type Seller = {
  name?: string; unit?: string; address?: string[];
  custodian?: { name?: string; address?: string[] };
  contact?: { name?: string; phone?: string; email?: string; role?: string };
  payment?: string; shipping?: string; notes?: string[];
};

const maps = (lines: string[]) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lines.join(", "))}`;

export type Contact = { name?: string; phone?: string; email?: string; role?: string };

export default function SellerInfo({ seller, contacts = [], auctionUrl, isOpen }: { seller: Seller; contacts?: Contact[]; auctionUrl?: string; isOpen: boolean }) {
  // The auction's own contact first, then people named in the seller's description.
  const people: Contact[] = [];
  for (const c of [seller.contact, ...contacts]) {
    if (!c || !(c.phone || c.email)) continue;
    const dup = people.find((p) => (c.email && p.email?.toLowerCase() === c.email.toLowerCase()) || (c.phone && p.phone === c.phone));
    if (dup) { dup.name ??= c.name; dup.phone ??= c.phone; dup.email ??= c.email; continue; }
    people.push({ ...c });
  }
  const addr = seller.address ?? [];
  return (
    <section className="lot-section seller-info" id="seller" aria-labelledby="seller-h">
      <h2 id="seller-h">Seller and pickup</h2>
      <div className="seller-grid">
        {seller.name ? (
          <div>
            <h3>Seller</h3>
            <p><strong>{seller.name}</strong>{seller.unit ? <><br />{seller.unit}</> : null}</p>
          </div>
        ) : null}
        {addr.length ? (
          <div>
            <h3>Item location</h3>
            <address>{addr.map((l, i) => <span key={i}>{l}<br /></span>)}</address>
            {addr.some((l) => /\d/.test(l)) ? <a href={maps(addr)} target="_blank" rel="noopener noreferrer">Get directions</a> : null}
          </div>
        ) : null}
        {people.length ? (
          <div>
            <h3>{people.length > 1 ? "Contacts" : "Contact"}</h3>
            {people.map((c, i) => (
              <p key={i} className="seller-contact">
                {c.name ? <><strong>{c.name}</strong>{c.role ? `, ${c.role.toLowerCase()}` : ""}<br /></> : null}
                {c.phone ? <><a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</a><br /></> : null}
                {c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : null}
              </p>
            ))}
          </div>
        ) : null}
        {seller.custodian?.name ? (
          <div>
            <h3>Property custodian</h3>
            <p><strong>{seller.custodian.name}</strong><br />{(seller.custodian.address ?? []).map((l, i) => <span key={i}>{l}<br /></span>)}</p>
          </div>
        ) : null}
      </div>
      {seller.payment || seller.shipping ? (
        <dl className="facts seller-terms">
          {seller.payment ? <div><dt>Payment accepted</dt><dd>{seller.payment}</dd></div> : null}
          {seller.shipping ? <div><dt>Shipping</dt><dd>{seller.shipping}</dd></div> : null}
        </dl>
      ) : null}
      {seller.notes?.length ? (
        <ul className="seller-notes">{seller.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
      ) : null}
      {!people.length && auctionUrl ? (
        <p className="fine">The seller&apos;s phone and email are listed on the <a href={auctionUrl} target="_blank" rel="noopener noreferrer">original auction</a>.{isOpen ? " Or let us handle it: we can inspect, bid, pay and arrange pickup for you." : ""}</p>
      ) : null}
    </section>
  );
}
