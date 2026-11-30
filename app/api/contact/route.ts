import { getUser, getUserClient } from "@/lib/auth";
import { EMAIL_RE, back, field } from "@/lib/forms";

const TOPICS = ["Buying", "Buy for me", "Inspection", "Selling a fleet", "Financing", "Shipping", "Partnership", "Other"];

export async function POST(req: Request) {
  const fd = await req.formData();
  if (field(fd, "website")) return back(req, "/contact?sent=1");
  const me = await getUser();
  const email = me?.user.email ?? field(fd, "email", 200);
  const name = field(fd, "name", 80);
  const message = field(fd, "message", 4000);
  const topic = TOPICS.includes(field(fd, "topic", 40)) ? field(fd, "topic", 40) : "Other";
  if (!name || !EMAIL_RE.test(email) || message.length < 5) return back(req, "/contact?e=missing#message");
  const db = await getUserClient();
  if (!db) return back(req, "/contact?e=failed#message");
  const { error } = await db.rpc("send_contact_message", { p_name: name, p_email: email, p_phone: field(fd, "phone", 40) || null, p_topic: topic, p_message: message });
  return back(req, error ? `/contact?e=${/too many/.test(error.message) ? "many" : "failed"}#message` : "/contact?sent=1");
}
