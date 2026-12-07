const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");

const pool = require("../db");
const { verifyToken } = require("../middlewares/auth");
const { broadcast } = require("../realtime");
const { isValidText } = require("../utils/validation");

const router = express.Router();

router.use(verifyToken);

const DEFAULT_CATEGORY_COLOR = "#8B8BA3";

const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
const IMAGE_EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS_DIR,
    filename: (req, file, cb) =>
      cb(null, crypto.randomUUID() + IMAGE_EXTENSIONS[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 Mo
  fileFilter: (req, file, cb) => {
    if (IMAGE_EXTENSIONS[file.mimetype]) return cb(null, true);
    const error = new Error(
      "Seules les images JPEG, PNG ou WebP sont acceptées",
    );
    error.status = 400;
    cb(error);
  },
});

// --- Requêtes ---
const SELECT_TASKS = `
  SELECT t.id, t.title, t.description, t.finished, t.due_date,
         t.latitude, t.longitude, t.address, t.photo_url, t.created_at,
         c.name AS category, c.color
  FROM tasks t
  JOIN categories c ON c.id = t.category_id`;

const toTask = (row) => ({ ...row, finished: Boolean(row.finished) });

async function findTask(id, userId) {
  const [rows] = await pool.execute(
    `${SELECT_TASKS} WHERE t.id = ? AND t.user_id = ?`,
    [id, userId],
  );
  return rows[0] ? toTask(rows[0]) : null;
}

async function getCategoryId(name) {
  const [rows] = await pool.execute(
    "SELECT id FROM categories WHERE name = ?",
    [name],
  );
  if (rows.length > 0) return rows[0].id;

  const [result] = await pool.execute(
    "INSERT INTO categories (name, color) VALUES (?, ?)",
    [name, DEFAULT_CATEGORY_COLOR],
  );
  return result.insertId;
}

const isCoordinate = (value, limit) =>
  value === undefined ||
  value === null ||
  (typeof value === "number" && Math.abs(value) <= limit);

// --- Routes ---

// GET /api/tasks : tâches de l'utilisateur connecté
router.get("/", async (req, res) => {
  const [rows] = await pool.execute(
    `${SELECT_TASKS} WHERE t.user_id = ? ORDER BY t.created_at DESC`,
    [req.userId],
  );
  res.json(rows.map(toTask));
});

// GET /api/tasks/:id : détail d'une tâche
router.get("/:id", async (req, res) => {
  const task = await findTask(req.params.id, req.userId);
  if (!task) return res.status(404).json({ error: "Tâche introuvable" });
  res.json(task);
});

// POST /api/tasks : création
router.post("/", async (req, res) => {
  const {
    title,
    description,
    category,
    latitude,
    longitude,
    address,
    due_date,
  } = req.body;

  if (!isValidText(title, 150)) {
    return res
      .status(400)
      .json({ error: "Le titre est obligatoire (150 caractères max)" });
  }
  if (!isValidText(category, 50)) {
    return res
      .status(400)
      .json({ error: "La catégorie est obligatoire (50 caractères max)" });
  }
  if (!isCoordinate(latitude, 90) || !isCoordinate(longitude, 180)) {
    return res.status(400).json({ error: "Coordonnées invalides" });
  }
  if (address != null && !isValidText(address, 255)) {
    return res.status(400).json({ error: "Adresse invalide" });
  }

  const dueDate = due_date ? new Date(due_date) : null;
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    return res.status(400).json({ error: "Échéance invalide" });
  }

  const categoryId = await getCategoryId(category.trim());
  const [result] = await pool.execute(
    `INSERT INTO tasks
       (title, description, due_date, latitude, longitude, address, user_id, category_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title.trim(),
      description ?? null,
      dueDate,
      latitude ?? null,
      longitude ?? null,
      address?.trim() ?? null,
      req.userId,
      categoryId,
    ],
  );

  const task = await findTask(result.insertId, req.userId);
  broadcast(req.userId, { type: "task_created", task });
  res.status(201).json(task);
});

// PUT /api/tasks/:id : modification (title, description et/ou finished)
router.put("/:id", async (req, res) => {
  const { title, description, finished } = req.body;

  if (title !== undefined && !isValidText(title, 150)) {
    return res.status(400).json({ error: "Titre invalide" });
  }
  if (finished !== undefined && typeof finished !== "boolean") {
    return res.status(400).json({ error: "finished doit être un booléen" });
  }

  if (!(await findTask(req.params.id, req.userId))) {
    return res.status(404).json({ error: "Tâche introuvable" });
  }

  await pool.execute(
    `UPDATE tasks
     SET title = COALESCE(?, title),
         description = COALESCE(?, description),
         finished = COALESCE(?, finished)
     WHERE id = ? AND user_id = ?`,
    [
      title?.trim() ?? null,
      description ?? null,
      finished === undefined ? null : Number(finished),
      req.params.id,
      req.userId,
    ],
  );

  const task = await findTask(req.params.id, req.userId);
  broadcast(req.userId, { type: "task_updated", task });
  res.json(task);
});

// POST /api/tasks/:id/photo : envoi d'une photo (multipart, champ « photo »)
router.post("/:id/photo", upload.single("photo"), async (req, res) => {
  if (!req.file) {
    return res
      .status(400)
      .json({ error: "Aucune photo reçue (champ « photo »)" });
  }

  if (!(await findTask(req.params.id, req.userId))) {
    await fs.promises.unlink(req.file.path);
    return res.status(404).json({ error: "Tâche introuvable" });
  }

  await pool.execute(
    "UPDATE tasks SET photo_url = ? WHERE id = ? AND user_id = ?",
    [`/uploads/${req.file.filename}`, req.params.id, req.userId],
  );

  const task = await findTask(req.params.id, req.userId);
  broadcast(req.userId, { type: "task_updated", task });
  res.json(task);
});

// DELETE /api/tasks/:id : suppression
router.delete("/:id", async (req, res) => {
  if (!(await findTask(req.params.id, req.userId))) {
    return res.status(404).json({ error: "Tâche introuvable" });
  }

  await pool.execute("DELETE FROM tasks WHERE id = ? AND user_id = ?", [
    req.params.id,
    req.userId,
  ]);
  broadcast(req.userId, { type: "task_deleted", id: Number(req.params.id) });
  res.status(204).send();
});

module.exports = router;
