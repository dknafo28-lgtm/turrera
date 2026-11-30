import { test } from "node:test";
import assert from "node:assert/strict";
import { basicSeller, gsaSeller, publicSurplusSeller } from "./seller.mjs";
import { placeFrom } from "./publicsurplus-details.mjs";

test("GSA seller, pickup and contracting officer", () => {
  const s = gsaSeller({
    agencyName: "Internal Revenue Service National Office", bureauName: "Internal Revenue Service National Office",
    propertyAddr1: "Red Planet Self Storage LLC", propertyAddr2: "12 Petro a.k.a 2 Determan", propertyAddr3: "null",
    propertyCity: "Roswell", propertyState: "NM", propertyZip: "88201",
    locationOrg: "Arizona Federal Surplus Property", locationStAddr: "1537 W. Jackson Street", locationCity: "Phoenix ", locationST: "AZ", locationZip: "85007null",
    contractOfficer: "ShannellLong", coPhone: "4042169812", coEmail: "Shannell.Long@gsa.gov",
    instruction: "Please contact the custodian for further information regarding the sell of this property. There will be no inspection for this property.",
  });
  assert.equal(s.name, "Internal Revenue Service National Office");
  assert.equal(s.unit, undefined);
  assert.deepEqual(s.address, ["Red Planet Self Storage LLC", "12 Petro a.k.a 2 Determan", "Roswell, NM 88201"]);
  assert.deepEqual(s.custodian, { name: "Arizona Federal Surplus Property", address: ["1537 W. Jackson Street", "Phoenix, AZ 85007"] });
  assert.deepEqual(s.contact, { name: "Shannell Long", phone: "(404) 216-9812", email: "shannell.long@gsa.gov", role: "Contracting officer" });
  assert.equal(s.notes.length, 1);
});

test("Public Surplus pick-up block, payment, shipping and terms", () => {
  const html = `<div>Pick-up Location</div><div>Snohomish County Fire District 26</div><div>[</div><div>42013 State route 2</div><div>Gold Bar,</div><div>WA</div><div>98251</div><div>]</div>
  <div>42013 State route 2</div><div>Auction Contact</div><div>Please login to view contact</div>
  <div>Payment</div><div>Visa, MasterCard, Discover</div><div>Wire Transfer</div><div>Shipping</div><div>Buyer must pickup item(s)</div><div>Bid on Item</div>
  <p>Inspection of Auction items by appointment only. Payment for an awarded item must be received within five (5) business days after notice of award. Snohomish County Fire District 26 will charge a sales tax of 9.1%.</p>`;
  const s = publicSurplusSeller(html);
  assert.equal(s.name, "Snohomish County Fire District 26");
  assert.deepEqual(s.address, ["42013 State route 2", "Gold Bar, WA 98251"]);
  assert.equal(s.payment, "Visa, MasterCard, Discover, Wire Transfer");
  assert.equal(s.shipping, "Buyer must pickup item(s)");
  assert.deepEqual(s.notes, [
    "Inspection of Auction items by appointment only.",
    "Payment for an awarded item must be received within five (5) business days after notice of award.",
    "Snohomish County Fire District 26 will charge a sales tax of 9.1%.",
  ]);
});

test("Municibid and JJ Kane: agency and town", () => {
  assert.deepEqual(basicSeller({ agency: "Yuba City Unified School District", city: "Yuba City", state: "CA" }), { name: "Yuba City Unified School District", address: ["Yuba City, CA"] });
  assert.equal(basicSeller({ agency: null, city: null, state: null }), null);
});

test("Public Surplus pick-up fills the agency and town", () => {
  assert.deepEqual(placeFrom({ name: "Snohomish County Fire District 26", address: ["42013 State route 2", "Gold Bar, WA 98251"] }), { agency: "Snohomish County Fire District 26", city: "Gold Bar", state: "WA", zip: "98251" });
});
