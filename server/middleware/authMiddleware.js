const jwt = require("jsonwebtoken");
const db = require("../database/db");

function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const user = db.prepare(
      "SELECT token_version FROM users WHERE id = ?"
    ).get(decoded.id);

    if (!user || decoded.tokenVersion !== user.token_version) {
      return res.status(401).json({
        message: "Session expired. Please log in again.",
      });
    }

    req.user = decoded;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token.",
    });
  }
}

module.exports = verifyToken;