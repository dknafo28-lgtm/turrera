// Public address of the site, used for share previews, the sitemap and structured data.
export const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://turrera.com").replace(/\/$/, "");
// WhatsApp number for buyer questions, digits only with country code (e.g. 13055550123). Hidden when not set.
export const WHATSAPP = (process.env.WHATSAPP_NUMBER || "").replace(/\D/g, "");

// Turrera's own contact details, shown on /contact, in the footer and in structured data.
// Set in Vercel; anything not set is simply left off the page.
export const CONTACT = {
  company: "Turrera, an RDI brand",
  email: (process.env.CONTACT_EMAIL || "").trim(),
  phone: (process.env.CONTACT_PHONE || "").trim(),
  address: (process.env.CONTACT_ADDRESS || "").trim(),
  hours: (process.env.CONTACT_HOURS || "Monday to Friday, 9 am to 6 pm Eastern").trim(),
};
export const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
