// Who is selling the lot, where it is, and how to reach them, from what the auction publishes.
export type Seller = {
  name?: string; unit?: string; address?: string[];
  custodian?: { name?: string; address?: string[] };
  contact?: { name?: string; phone?: string; email?: string; role?: string };
  payment?: string; shipping?: string; notes?: string[];
};

const maps = (lines: string[]) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lines.join(", "))}`;

export default function SellerInfo({ seller, auctionUrl, isOpen }: { seller: Seller; auctionUrl?: string; isOpen: boolean }) {
  const c = seller.contact;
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
        {c && (c.phone || c.email) ? (
          <div>
            <h3>Contact</h3>
            <p>
              {c.name ? <><strong>{c.name}</strong>{c.role ? `, ${c.role.toLowerCase()}` : ""}<br /></> : null}
              {c.phone ? <><a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</a><br /></> : null}
              {c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : null}
            </p>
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
      {!(c && (c.phone || c.email)) && auctionUrl ? (
        <p className="fine">The seller&apos;s phone and email are listed on the <a href={auctionUrl} target="_blank" rel="noopener noreferrer">original auction</a>.{isOpen ? " Or let us handle it: we can inspect, bid, pay and arrange pickup for you." : ""}</p>
      ) : null}
    </section>
  );
}
