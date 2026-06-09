import client from "prom-client";

export const register = new client.Registry();
client.collectDefaultMetrics({ register });

export const tickHistogram = new client.Histogram({
  name: "server_tick_seconds",
  help: "Time spent processing server ticks/messages",
  buckets: [0.001, 0.005, 0.01, 0.02, 0.05]
});
register.registerMetric(tickHistogram);

const wsGauge = new client.Gauge({
  name: "ws_clients",
  help: "Number of connected WebSocket clients"
});
register.registerMetric(wsGauge);

export function metricsMiddleware(_req, _res, next) { next(); }

export function trackWsClientsGauge(wss) {
  const update = () => wsGauge.set(wss.clients.size);
  wss.on("connection", (ws) => {
    update();
    ws.on("close", update);
  });
  update();
}
