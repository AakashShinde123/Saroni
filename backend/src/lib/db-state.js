/**
 * Shared database connectivity flag.
 * server.js boot + watchdog keep it true/false; errorHandler flips it to false
 * the instant any Prisma connectivity error is seen, so /health reports
 * degraded in real time instead of showing a stale "up" from boot.
 */
module.exports = { connected: false, host: null };
