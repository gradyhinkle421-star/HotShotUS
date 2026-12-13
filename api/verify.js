// Checks a broker's MC number against FMCSA and marks the account verified if broker authority is active.
const { admin, userFrom } = require("./_lib");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  try {
    const u = await userFrom(req);
    if (!u) return res.status(401).json({ error: "Log in first." });
    if (!process.env.FMCSA_WEBKEY) return res.status(503).json({ error: "Verification is not set up yet." });
    const { data: p } = await admin.from("profiles").select("role").eq("id", u.id).single();
    if (!p || p.role !== "Broker") return res.status(403).json({ error: "Only broker accounts can verify." });
    const mc = String((req.body && req.body.mc) || "").replace(/\D/g, "");
    if (mc.length < 3 || mc.length > 8) return res.status(400).json({ error: "Enter your MC number, digits only." });
    const r = await fetch("https://mobile.fmcsa.dot.gov/qc/services/carriers/docket-number/" + mc + "?webKey=" + encodeURIComponent(process.env.FMCSA_WEBKEY));
    if (!r.ok) return res.status(502).json({ error: "The FMCSA lookup failed. Try again later." });
    const j = await r.json();
    const list = Array.isArray(j.content) ? j.content : j.content ? [j.content] : [];
    const c = list.map((x) => x.carrier || x).find((x) => x && x.legalName);
    if (!c) return res.status(404).json({ error: "No FMCSA record found for MC " + mc + "." });
    if (c.brokerAuthorityStatus !== "A") return res.status(422).json({ error: "FMCSA does not show active broker authority for MC " + mc + "." });
    const { error } = await admin.from("profiles").update({ mc_number: mc, verified: true, verified_name: String(c.legalName).slice(0, 120), verified_at: new Date().toISOString() }).eq("id", u.id);
    if (error) {
      if (error.code === "23505") return res.status(409).json({ error: "That MC number is already linked to another account. Email us if it is yours." });
      throw error;
    }
    res.json({ ok: true, name: c.legalName });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Could not verify right now." });
  }
};
