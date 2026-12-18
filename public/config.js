/*
 * Bio Chat 2.0 - runtime configuration (frontend only; never put secrets here).
 *
 * Default: leave MINECHAT_API_BASE empty. The frontend then sends every
 * /api/* and /auth/* request to the same origin that served the page using
 * relative URLs (e.g. /api/chat, /api/about), which is the expected production
 * setup for https://biochat-production-f6e0c7ce.up.railway.app (single web service: server.js serves public/
 * and the API). Internal key names are kept unchanged.
 *
 * http://localhost:3000 is for local development only.
 *
 * Split hosting only (e.g. frontend on a separate static host, backend on a
 * separate HTTPS web service): set the backend's public origin below and set
 * FRONTEND_ORIGIN on the backend to this frontend's public HTTPS origin (CORS
 * allowlist). In production, http:// and localhost origins are ignored.
 *
 * Example (current production domain):
 *   window.MINECHAT_API_BASE = "https://biochat-production-f6e0c7ce.up.railway.app";
 */
window.MINECHAT_API_BASE = window.MINECHAT_API_BASE || "";
