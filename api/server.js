require("dotenv").config();
const express = require("express");
const cors = require("cors");

const tasksRouter = require("./routes/tasks");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/tasks", tasksRouter);

// Gestionnaire d'erreurs : JSON invalide (400), erreur serveur ou base (500)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res
    .status(status)
    .json({ error: status === 500 ? "Erreur serveur" : "Requête invalide" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`API TaskFlow lancée sur le port ${PORT}`);
});
