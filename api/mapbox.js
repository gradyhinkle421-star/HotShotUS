// Serves the public Mapbox token from a Vercel environment variable,
// so the token never has to be stored in GitHub.
module.exports = (req, res) => {
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.send("window.MAPBOX_TOKEN=" + JSON.stringify(process.env.MAPBOX_PUBLIC_TOKEN || "") + ";");
};
