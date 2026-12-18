/*
 * Bio Chat 2.0 - runtime configuration (frontend only; never put secrets here).
 *
 * Default: leave MINECHAT_API_BASE empty. The frontend then sends every
 * /api/* and /auth/* request to the same origin that served the page, which
 * is the expected production setup for https://mine-chat-otya.onrender.com
 * (single Render Web Service: server.js serves public/ and the API). Internal
 * key names are kept unchanged.
 *
 * Split hosting only (e.g. frontend on a separate static host, backend on a
 * separate HTTPS Web Service): set the backend's public origin below and set
 * FRONTEND_ORIGIN on the backend to this frontend's public HTTPS origin (CORS
 * allowlist). In production, http:// and localhost origins are ignored.
 *
 * Example (current production service):
 *   window.MINECHAT_API_BASE = "https://mine-chat-otya.onrender.com";
 */
window.MINECHAT_API_BASE = window.MINECHAT_API_BASE || "";
