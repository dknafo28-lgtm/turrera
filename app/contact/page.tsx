import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import { getUser } from "@/lib/auth";
import { CONTACT, WHATSAPP, telHref } from "@/lib/site";

export const metadata: Metadata = { title: "Contact Turrera", description: "Questions about a lot, buying for you, inspections, shipping or selling a fleet? Contact Turrera." };
export const dynamic = "force-dynamic";

const ERR: Record<string, string> = {
  missing: "Please add your name, email and a message.",
  many: "You've sent several messages in the last hour. We'll reply to those first.",
  failed: "That didn't send. Please try again, or email us directly.",
};

export default async function Contact({ searchParams }: { searchParams: Promise<{ sent?: string; e?: string }> }) {
  const q = await searchParams;
  const me = await getUser();
  return (
    <>
      <SiteHeader />
      <main className="page contact-page">
        <h1>Contact Turrera</h1>
        <p className="page-lead">Questions about a lot, having us bid for you, inspections, shipping overseas or selling a fleet? We usually reply within one business day.</p>
        <div className="contact-layout">
          <section className="page-section contact-details" aria-label="Contact details">
            <h2>{CONTACT.company}</h2>
            <dl className="facts">
              {CONTACT.phone ? <div><dt>Phone</dt><dd><a href={telHref(CONTACT.phone)}>{CONTACT.phone}</a></dd></div> : null}
              {WHATSAPP ? <div><dt>WhatsApp</dt><dd><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">Message us</a></dd></div> : null}
              {CONTACT.email ? <div><dt>Email</dt><dd><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></dd></div> : null}
              {CONTACT.address ? <div><dt>Office</dt><dd>{CONTACT.address}</dd></div> : null}
              <div><dt>Hours</dt><dd>{CONTACT.hours}</dd></div>
            </dl>
            <p className="fine">For a specific lot, include its link so we can look it up.</p>
          </section>
          <section className="page-section" id="message" aria-labelledby="msg-h">
            <h2 id="msg-h">Send us a message</h2>
            {q.sent ? <p className="form-note" role="status">Thanks, your message is on its way. We&apos;ll reply by email.</p> : null}
            {q.e && ERR[q.e] ? <p className="form-error" role="alert">{ERR[q.e]}</p> : null}
            <form action="/api/contact" method="post" className="form-grid contact-form">
              <input type="text" name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <label>Your name<input name="name" required autoComplete="name" /></label>
              <label>Email<input name="email" type="email" required autoComplete="email" defaultValue={me?.user.email ?? ""} /></label>
              <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>
              <label>About
                <select name="topic" defaultValue="Buying">
                  {["Buying", "Buy for me", "Inspection", "Selling a fleet", "Financing", "Shipping", "Partnership", "Other"].map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="span-2">Message<textarea name="message" rows={5} required minLength={5} /></label>
              <div className="span-2"><button type="submit" className="btn btn-primary">Send message</button></div>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}
