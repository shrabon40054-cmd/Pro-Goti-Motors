const actions = new Set(["call", "book", "directions", "maps_listing"]);

module.exports = function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end();
  }
  if (req.headers.origin !== "https://pro-goti-motors.vercel.app" || !actions.has(req.body)) {
    return res.status(400).end();
  }
  console.info("workshop_click", req.body);
  return res.status(204).end();
};
