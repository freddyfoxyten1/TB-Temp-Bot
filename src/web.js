// Tiny web server. Render needs a port to be open, and UptimeRobot visits
// /healthz every 5 minutes so Render's free plan never puts the bot to sleep.
const http = require('node:http');
const db = require('./db');

function startWebServer(getClient) {
  const port = Number(process.env.PORT) || 3000;
  const server = http.createServer(async (req, res) => {
    const path = (req.url || '/').split('?')[0];
    if (path === '/healthz' || path === '/') {
      const body = {
        status: 'ok',
        bot: getClient().isReady() ? 'online' : 'connecting',
        database: await db.ping() ? 'ok' : 'unavailable',
        uptimeSeconds: Math.floor(process.uptime()),
      };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
      return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  });
  server.listen(port, () => console.log(`Health check on port ${port} (/healthz)`));
  return server;
}

module.exports = { startWebServer };
