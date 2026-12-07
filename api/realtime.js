const { WebSocketServer, WebSocket } = require("ws");

const { decodeToken } = require("./middlewares/auth");

const UNAUTHORIZED_CLOSE_CODE = 4401;

let wss = null;

function initRealtime(server) {
  wss = new WebSocketServer({ server });

  wss.on("connection", (socket, request) => {
    const token = new URL(request.url, "http://localhost").searchParams.get(
      "token",
    );
    const userId = token ? decodeToken(token) : null;

    if (!userId) {
      socket.close(UNAUTHORIZED_CLOSE_CODE, "Non authentifié");
      return;
    }

    socket.userId = userId;
    socket.on("error", () => socket.terminate());
  });
}

function broadcast(userId, event) {
  if (!wss) return;
  const message = JSON.stringify(event);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client.userId === userId) {
      client.send(message);
    }
  });
}

module.exports = { initRealtime, broadcast };
