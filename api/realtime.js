const { WebSocketServer, WebSocket } = require("ws");

let wss = null;

function initRealtime(server) {
  wss = new WebSocketServer({ server });
}

function broadcast(event) {
  if (!wss) return;
  const message = JSON.stringify(event);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) client.send(message);
  });
}

module.exports = { initRealtime, broadcast };
