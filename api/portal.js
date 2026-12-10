const { stripe, admin, userFrom } = require("./_lib");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const u = await userFrom(req);
    if (!u) return res.status(401).json({ error: "Log in first." });
    const { data: p } = await admin.from("profiles").select("stripe_customer_id").eq("id", u.id).single();
    if (!p || !p.stripe_customer_id) return res.status(400).json({ error: "No billing account yet." });
    const s = await stripe.billingPortal.sessions.create({ customer: p.stripe_customer_id, return_url: process.env.SITE_URL + "/board" });
    res.json({ url: s.url });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not open billing." });
  }
};
