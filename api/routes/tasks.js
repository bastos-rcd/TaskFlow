const express = require("express");
const pool = require("../db");

const router = express.Router();

// Pas d'authentification avant le TP6 : tout est rattaché à l'utilisateur 1
const DEFAULT_USER_ID = 1;
const DEFAULT_CATEGORY_COLOR = "#8B8BA3";

const SELECT_TASKS = `
  SELECT t.id, t.title, t.description, t.finished, t.created_at,
         c.name AS category, c.color
  FROM tasks t
  JOIN categories c ON c.id = t.category_id`;

const toTask = (row) => ({ ...row, finished: Boolean(row.finished) });

async function findTask(id) {
  const [rows] = await pool.execute(`${SELECT_TASKS} WHERE t.id = ?`, [id]);
  return rows[0] ? toTask(rows[0]) : null;
}

// Retrouve la catégorie par son nom, ou la crée si elle n'existe pas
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

const isValidText = (value, maxLength) =>
  typeof value === "string" &&
  value.trim() !== "" &&
  value.trim().length <= maxLength;

// GET /api/tasks : liste complète avec le nom de la catégorie
router.get("/", async (req, res) => {
  const [rows] = await pool.execute(
    `${SELECT_TASKS} ORDER BY t.created_at DESC`,
  );
  res.json(rows.map(toTask));
});

// GET /api/tasks/:id : détail d'une tâche
router.get("/:id", async (req, res) => {
  const task = await findTask(req.params.id);
  if (!task) return res.status(404).json({ error: "Tâche introuvable" });
  res.json(task);
});

// POST /api/tasks : création
router.post("/", async (req, res) => {
  const { title, description, category } = req.body;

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

  const categoryId = await getCategoryId(category.trim());
  const [result] = await pool.execute(
    "INSERT INTO tasks (title, description, user_id, category_id) VALUES (?, ?, ?, ?)",
    [title.trim(), description ?? null, DEFAULT_USER_ID, categoryId],
  );

  res.status(201).json(await findTask(result.insertId));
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

  if (!(await findTask(req.params.id))) {
    return res.status(404).json({ error: "Tâche introuvable" });
  }

  await pool.execute(
    `UPDATE tasks
     SET title = COALESCE(?, title),
         description = COALESCE(?, description),
         finished = COALESCE(?, finished)
     WHERE id = ?`,
    [
      title?.trim() ?? null,
      description ?? null,
      finished === undefined ? null : Number(finished),
      req.params.id,
    ],
  );

  res.json(await findTask(req.params.id));
});

// DELETE /api/tasks/:id : suppression
router.delete("/:id", async (req, res) => {
  if (!(await findTask(req.params.id))) {
    return res.status(404).json({ error: "Tâche introuvable" });
  }

  await pool.execute("DELETE FROM tasks WHERE id = ?", [req.params.id]);
  res.status(204).send();
});

module.exports = router;
