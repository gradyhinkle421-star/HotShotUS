const Stripe = require("stripe");
const { createClient } = require("@supabase/supabase-js");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
// Verifies the logged-in user from the Supabase access token the browser sends.
async function userFrom(req) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  if (!token) return null;
  const { data } = await admin.auth.getUser(token);
  return (data && data.user) || null;
}
module.exports = { stripe, admin, userFrom };
