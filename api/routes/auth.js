const bcrypt = require("bcrypt");
const express = require("express");
const jwt = require("jsonwebtoken");

const pool = require("../db");
const { isValidText } = require("../utils/validation");

const router = express.Router();

const SALT_ROUNDS = 10;
const TOKEN_LIFETIME = "7d";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createToken = (user) =>
  jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: TOKEN_LIFETIME,
  });

// POST /api/register : inscription (mot de passe haché avec bcrypt)
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!isValidText(name, 100)) {
    return res.status(400).json({ error: "Le nom est obligatoire" });
  }
  if (
    typeof email !== "string" ||
    email.trim().length > 150 ||
    !EMAIL_PATTERN.test(email.trim())
  ) {
    return res.status(400).json({ error: "Email invalide" });
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 72
  ) {
    return res.status(400).json({
      error: "Le mot de passe doit contenir entre 8 et 72 caractères",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name.trim(), normalizedEmail, passwordHash],
    );

    const user = {
      id: result.insertId,
      name: name.trim(),
      email: normalizedEmail,
    };
    res.status(201).json({ token: createToken(user), user });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ error: "Un compte existe déjà avec cet email" });
    }
    throw error;
  }
});

// POST /api/login : connexion (bcrypt.compare puis génération du JWT)
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (typeof email !== "string" || typeof password !== "string") {
    return res
      .status(400)
      .json({ error: "Email et mot de passe obligatoires" });
  }

  const [rows] = await pool.execute(
    "SELECT id, name, email, password FROM users WHERE email = ?",
    [email.trim().toLowerCase()],
  );
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Email ou mot de passe incorrect" });
  }

  res.json({
    token: createToken(user),
    user: { id: user.id, name: user.name, email: user.email },
  });
});

module.exports = router;
