require("dotenv").config();
const http = require("http");
const path = require("path");
const express = require("express");
const cors = require("cors");

const tasksRouter = require("./routes/tasks");
const { initRealtime } = require("./realtime");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/tasks", tasksRouter);

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  const message =
    err.code === "LIMIT_FILE_SIZE"
      ? "Photo trop lourde (5 Mo maximum)"
      : err.message;
  res
    .status(status)
    .json({ error: status === 500 ? "Erreur serveur" : message });
});

const server = http.createServer(app);
initRealtime(server);

const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`API TaskFlow lancée sur le port ${PORT}`);
});
