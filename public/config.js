/*
 * MineChat 2.0 - runtime configuration (frontend only; never put secrets here).
 *
 * Default: leave MINECHAT_API_BASE empty. The frontend then sends every
 * /api/* and /auth/* request to the same origin that served the page, which
 * is the expected setup for the single Render Web Service (server.js serves
 * both public/ and the API).
 *
 * Split hosting only (e.g. frontend on a static host, backend on a separate
 * Render Web Service): set the backend's public origin below and set
 * FRONTEND_ORIGIN on the backend to this frontend's origin (CORS allowlist).
 *
 * Example:
 *   window.MINECHAT_API_BASE = "https://minechat-api.onrender.com";
 */
window.MINECHAT_API_BASE = window.MINECHAT_API_BASE || "";
