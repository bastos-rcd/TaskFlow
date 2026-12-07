const jwt = require("jsonwebtoken");

function decodeToken(token) {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    return payload.id;
  } catch {
    return null;
  }
}

function verifyToken(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  const userId = scheme === "Bearer" && token ? decodeToken(token) : null;

  if (!userId) {
    return res.status(401).json({ error: "Authentification requise" });
  }

  req.userId = userId;
  next();
}

module.exports = { verifyToken, decodeToken };
