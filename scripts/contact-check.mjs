// CI-only: screenshot the seller contacts on real lots whose descriptions name a contact.
import { createClient } from "@supabase/supabase-js";
import puppeteer from "puppeteer-core";
import fs from "node:fs";
const base = process.argv[2];
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
fs.mkdirSync("shots", { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
for (const [src, like] of [["publicsurplus", "%contact:%@%"], ["jjkane", "%please contact %(%"], ["gsa", "%@%"]]) {
  const { data } = await db.from("lots").select("id").eq("source", src).ilike("description", like).gt("end_time", new Date().toISOString()).limit(1);
  if (!data?.[0]) { console.log(`SKIP ${src}: none found`); continue; }
  await page.goto(`${base}/lot/${encodeURIComponent(data[0].id)}`, { waitUntil: "networkidle2" });
  const el = await page.$("#seller");
  const txt = el ? await el.evaluate((e) => e.innerText.replace(/\s+/g, " ")) : "";
  console.log(`${/@|\(\d{3}\)/.test(txt) ? "PASS" : "FAIL"} ${src} ${data[0].id}: ${txt.slice(0, 300)}`);
  if (el) await el.screenshot({ path: `shots/contact-${src}.png` });
}
await browser.close();
