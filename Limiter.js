export default function Limiter(options) {
  const max = options.max || 10;
  const windowsMs = options.windowsMs || 1000 * 60 * 10; // by default 10 Minutes
  const message = options.message || "Too many requests.";
  const sessions = new Map();

  return function (req, res, next) {
    const now = Date.now();
    let clientIp =
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || // first IP in the list
      req.connection?.remoteAddress ||
      req.socket?.remoteAddress ||
      req.ip ||
      null;

    if (!clientIp) return res.sendStatus(400);
    const entry = {
      remaining: max - 1,
      max: max,
      startsAt: now,
      until: now + windowsMs,
    };
    clientIp = req.baseUrl + ":" + clientIp;
    let userSession = sessions.get(clientIp) || entry;
    if (sessions.has(clientIp)) {
      if (now > userSession.until) {
        sessions.set(clientIp, entry);
        userSession = entry;
      } else if (userSession.remaining <= 0) return res.status(429).send(message);
      else {
        userSession.remaining -= 1;
        sessions.set(clientIp, userSession);
      }
    } else {
      sessions.set(clientIp, userSession);
    }
    const headersMap = new Map();
    headersMap.set("X-RateLimit-max", max);
    headersMap.set("X-RateLimit-remain", userSession.remaining);
    headersMap.set("X-RateLimit-reset", new Date(userSession.until));
    res.setHeaders(headersMap);
    return next();
  };
}
