const { stripe, admin } = require("./_lib");
const raw = (req) => new Promise((ok, no) => { const b = []; req.on("data", (c) => b.push(c)); req.on("end", () => ok(Buffer.concat(b))); req.on("error", no); });
async function handler(req, res) {
  let event;
  try {
    event = stripe.webhooks.constructEvent(await raw(req), req.headers["stripe-signature"], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (e) {
    return res.status(400).send("Bad signature");
  }
  if (event.type.startsWith("customer.subscription.")) {
    const sub = event.data.object;
    const end = (sub.items && sub.items.data[0] && sub.items.data[0].current_period_end) || sub.current_period_end;
    const { error } = await admin.from("profiles")
      .update({ sub_status: sub.status, sub_period_end: end ? new Date(end * 1000).toISOString() : null })
      .eq("stripe_customer_id", sub.customer);
    if (error) { console.error(error); return res.status(500).send("DB error"); }
  }
  res.json({ received: true });
}
module.exports = handler;
module.exports.config = { api: { bodyParser: false } };
