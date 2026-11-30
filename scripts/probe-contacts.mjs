// Temporary: which public pages and descriptions carry a government contact (name, phone, email).
import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const UA = { "User-Agent": "TurreraBot/1.0 (+https://turrera.com)" };
const PHONE = /\(?\b\d{3}\)?[\s.\-]?\d{3}[\s.\-]\d{4}\b/g, EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
for (const host of ["https://municibid.com/robots.txt", "https://www.jjkane.com/robots.txt"]) {
  const r = await fetch(host, { headers: UA }); console.log(`\n### ${host} ${r.status}\n${(await r.text()).slice(0, 600)}`);
}
for (const src of ["publicsurplus", "municibid", "jjkane", "gsa"]) {
  const { data } = await db.from("lots").select("id,description,lot_url").eq("source", src).not("description", "is", null).gt("end_time", new Date().toISOString()).limit(400);
  let withPhone = 0, withEmail = 0, withContact = 0; const samples = [];
  for (const l of data ?? []) {
    const d = l.description ?? "";
    const p = d.match(PHONE), e = d.match(EMAIL), c = /contact/i.test(d);
    if (p) withPhone++; if (e) withEmail++; if (c) withContact++;
    if ((p || e) && samples.length < 4) { const i = d.search(/contact|phone|email|call/i); samples.push(d.slice(Math.max(0, i - 60), i + 220).replace(/\s+/g, " ")); }
  }
  console.log(`\n=== ${src}: ${data?.length} with descriptions; phone ${withPhone}, email ${withEmail}, says "contact" ${withContact}`);
  for (const s of samples) console.log("   >", s);
}
for (const src of ["municibid", "jjkane"]) {
  const { data } = await db.from("lots").select("lot_url").eq("source", src).gt("end_time", new Date().toISOString()).limit(1);
  const r = await fetch(data[0].lot_url, { headers: UA });
  const html = await r.text();
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, "\n").replace(/\s*\n\s*/g, "\n");
  console.log(`\n### page ${data[0].lot_url} ${r.status} len ${html.length}`);
  for (const m of text.matchAll(/[^\n]*(contact|phone|email|seller|pickup|pick-up|questions)[^\n]*\n[^\n]*\n[^\n]*/gi)) console.log("   ~", m[0].replace(/\n/g, " | ").slice(0, 200));
  console.log("   phones:", [...new Set(html.match(PHONE) ?? [])].slice(0, 5), "emails:", [...new Set(html.match(EMAIL) ?? [])].slice(0, 5));
}
