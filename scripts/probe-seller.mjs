// Temporary: what seller/contact fields each source keeps in lots.raw.
import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
for (const src of ["publicsurplus", "municibid", "jjkane"]) {
  const { data } = await db.from("lots").select("id,agency,city,state,zip,raw").eq("source", src).gt("end_time", new Date().toISOString()).limit(1);
  const l = data?.[0];
  console.log(`\n=== ${src} ${l?.id} agency=${l?.agency} ${l?.city}, ${l?.state} ${l?.zip}`);
  const walk = (o, p = "") => { for (const [k, v] of Object.entries(o ?? {})) { if (v && typeof v === "object" && !Array.isArray(v)) walk(v, `${p}${k}.`); else if (/seller|agency|contact|phone|email|officer|org|addr|street|location|pickup|removal|inspect|preview|name|city|zip|state|dept|account|member|company|instruction/i.test(k)) console.log(`  ${p}${k} = ${String(Array.isArray(v) ? JSON.stringify(v).slice(0, 200) : v).replace(/\s+/g, " ").slice(0, 220)}`); } };
  walk(l?.raw);
  console.log("  ALL KEYS:", JSON.stringify(l?.raw).slice(0, 1500));
}
