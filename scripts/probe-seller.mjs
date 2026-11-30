// Temporary: seller/contact info on Public Surplus pages and Municibid details.
import { createClient } from "@supabase/supabase-js";
import { connect } from "../collectors/mcp.mjs";
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data: ps } = await db.from("lots").select("id").eq("source", "publicsurplus").gt("end_time", new Date().toISOString()).limit(1);
const auc = ps[0].id.split(":")[1];
const html = await (await fetch(`https://www.publicsurplus.com/sms/auction/view?auc=${auc}`, { headers: { "User-Agent": "TurreraBot/1.0 (+https://turrera.com)" } })).text();
const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "\n").replace(/&nbsp;?/g, " ").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n");
for (const label of ["Contact", "Agency", "Location", "Pick", "Phone", "Email", "Inspection", "Payment", "Removal"]) {
  const i = text.search(new RegExp(`\\n${label}`, "i"));
  if (i >= 0) console.log(`--- PS ${label}:\n${text.slice(i, i + 500)}\n`);
}
const { data: mbl } = await db.from("lots").select("id").eq("source", "municibid").gt("end_time", new Date().toISOString()).limit(1);
const mb = await connect("https://ai.municibid.com/mcp");
const d = await mb.call("get_auction_details", { auction_id: mbl[0].id.split(":")[1] });
console.log("--- MB details:", JSON.stringify(d).slice(0, 3000));
