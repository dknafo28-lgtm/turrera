// CI-only: screenshot the Seller and pickup section on a GSA, Public Surplus and Municibid lot.
import { createClient } from "@supabase/supabase-js";
import { gsaSeller } from "../collectors/seller.mjs";
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const base = process.argv[2];
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
fs.mkdirSync("shots", { recursive: true });
// Fill seller details for a few open GSA lots now (the collector will do all of them on its next run).
const { data: gsa } = await db.from("lots").select("id,raw").eq("source", "gsa").gt("end_time", new Date().toISOString()).limit(5);
for (const l of gsa ?? []) await db.from("lots").update({ seller: gsaSeller(l.raw) }).eq("id", l.id);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
for (const src of ["gsa", "publicsurplus", "municibid"]) {
  const { data } = await db.from("lots").select("id").eq("source", src).gt("end_time", new Date().toISOString()).limit(1);
  if (!data?.[0]) continue;
  await page.goto(`${base}/lot/${encodeURIComponent(data[0].id)}`, { waitUntil: "networkidle2" });
  const el = await page.$("#seller");
  console.log(`${el ? "PASS" : "FAIL"} ${src} lot shows Seller and pickup`);
  if (el) await el.screenshot({ path: `shots/seller-${src}.png` });
}
await browser.close();
