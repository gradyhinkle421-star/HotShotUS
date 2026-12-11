const { stripe, admin, userFrom } = require("./_lib");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const u = await userFrom(req);
    if (!u) return res.status(401).json({ error: "Log in first." });
 const { data: p, error: pe } = await admin.from("profiles").select("*").eq("id", u.id).single();
if (!p) throw new Error("Profile lookup failed: " + (pe ? pe.message : "no row for user " + u.id));
    const price = p.role === "Broker" ? process.env.STRIPE_PRICE_BROKER : process.env.STRIPE_PRICE_DRIVER;
    let cid = p.stripe_customer_id;
    if (!cid) {
      const c = await stripe.customers.create({ email: u.email, name: p.name, metadata: { supabase_id: u.id } });
      cid = c.id;
      await admin.from("profiles").update({ stripe_customer_id: cid }).eq("id", u.id);
    }
    const s = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: cid,
      line_items: [{ price, quantity: 1 }],
      allow_promotion_codes: true,
            subscription_data: process.env.TRIAL_DAYS ? { trial_period_days: +process.env.TRIAL_DAYS } : undefined,
      success_url: process.env.SITE_URL + "/board?paid=1",
      cancel_url: process.env.SITE_URL + "/board",
    });
    res.json({ url: s.url });
  } catch (e) {
    console.error(e);
   res.status(500).json({ error: "Could not start checkout: " + e.message });
  }
};
