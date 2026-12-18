require("dotenv").config();

const express = require("express");
const OpenAI = require("openai");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mammoth = require("mammoth");
const { PDFParse } = require("pdf-parse");
const { version: APP_VERSION } = require("./package.json");

const IS_PRODUCTION = process.env.NODE_ENV === "production";
// Public production domain of this Bio Chat service. Used as the default
// canonical origin when PUBLIC_ORIGIN is not set, and as the fallback when
// the request host is not a recognized public host. The host visited by the
// browser wins for OAuth callbacks and canonical redirects (see oauthOrigin below).
const DEFAULT_PUBLIC_ORIGIN = "https://biochat-production-f6e0c7ce.up.railway.app";

const app = express();

app.set("trust proxy", 1);

// Optional split-hosting support: when the frontend is served from another origin
// (e.g. a static site + this Express app as a separate Web Service), set
// FRONTEND_ORIGIN to the frontend origin(s), comma-separated. Same-origin
// deployments need no configuration and receive no CORS headers.
// In production PUBLIC_ORIGIN is only the fallback for unrecognized hosts;
// OAuth callbacks follow the trusted host visited by the browser (the Railway
// public URL or a connected custom domain).
function normalizeOrigin(value) {
  const raw = String(value || "").trim().replace(/\/+$/, "");
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (!/^https?:$/.test(parsed.protocol)) return "";
    return parsed.origin;
  } catch {
    return "";
  }
}

function isLoopbackOrigin(origin) {
  try {
    const hostname = new URL(origin).hostname.toLowerCase();
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "[::1]" || hostname.endsWith(".localhost");
  } catch {
    return false;
  }
}

const ALLOWED_FRONTEND_ORIGINS = String(process.env.FRONTEND_ORIGIN || "")
  .split(",")
  .map(normalizeOrigin)
  .filter((origin) => {
    if (!origin) return false;
    if (!IS_PRODUCTION) return true;
    if (!origin.startsWith("https://") || isLoopbackOrigin(origin)) {
      console.warn(`[CORS] FRONTEND_ORIGIN "${origin}" injorohet në production; lejohen vetëm origjinat HTTPS publike.`);
      return false;
    }
    return true;
  });

const configuredPublicOrigin = normalizeOrigin(process.env.PUBLIC_ORIGIN);
const PUBLIC_ORIGIN = IS_PRODUCTION
  ? (configuredPublicOrigin && configuredPublicOrigin.startsWith("https://") && !isLoopbackOrigin(configuredPublicOrigin)
      ? configuredPublicOrigin
      : DEFAULT_PUBLIC_ORIGIN)
  : "";
const CANONICAL_PUBLIC_ORIGIN = PUBLIC_ORIGIN || DEFAULT_PUBLIC_ORIGIN;

if (IS_PRODUCTION && configuredPublicOrigin && configuredPublicOrigin !== PUBLIC_ORIGIN) {
  console.warn(`[CONFIG] PUBLIC_ORIGIN "${configuredPublicOrigin}" injorohet në production; përdoret "${PUBLIC_ORIGIN}".`);
}

function normalizeHost(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return "";
  try {
    return new URL(raw.includes("://") ? raw : `https://${raw}`).host.toLowerCase();
  } catch {
    return "";
  }
}

const CANONICAL_PUBLIC_HOST = normalizeHost(CANONICAL_PUBLIC_ORIGIN);
const CONFIGURED_PUBLIC_HOST = normalizeHost(PUBLIC_ORIGIN || DEFAULT_PUBLIC_ORIGIN);
const RENDER_EXTERNAL_HOST = normalizeHost(process.env.RENDER_EXTERNAL_HOSTNAME || process.env.RENDER_EXTERNAL_URL || "");
const RAILWAY_PUBLIC_HOST = normalizeHost(process.env.RAILWAY_PUBLIC_DOMAIN || process.env.RAILWAY_STATIC_URL || "");

if (IS_PRODUCTION) {
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(self), microphone=(self), geolocation=()");

    const forwardedProto = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim().toLowerCase();
    const proto = forwardedProto || req.protocol;
    const host = String(req.headers.host || "").trim().toLowerCase();
    const canonicalHost = new URL(CANONICAL_PUBLIC_ORIGIN).host.toLowerCase();

    if (proto === "https") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }

    // Canonicalize the official domain only: http -> https and www -> apex.
    // The platform service hostname (Railway *.up.railway.app / Render *.onrender.com)
    // keeps working for health checks; the Railway public URL is the public domain.
    if (host === `www.${canonicalHost}` || (host === canonicalHost && proto === "http")) {
      return res.redirect(308, `${CANONICAL_PUBLIC_ORIGIN}${req.originalUrl || "/"}`);
    }
    return next();
  });
}

function isAllowedFrontendOrigin(origin) {
  const normalized = normalizeOrigin(origin);
  return !!normalized && ALLOWED_FRONTEND_ORIGINS.includes(normalized);
}

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && isAllowedFrontendOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
    res.setHeader("Access-Control-Max-Age", "600");
    if (req.method === "OPTIONS") return res.status(204).end();
  }
  next();
});

app.use(express.json({ limit: "20mb" }));
app.use(express.static(path.join(__dirname, "public")));
// API responses (models, chat, image) are dynamic and must never be cached by
// the browser or an intermediate proxy.
app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

const OPENAI_MODEL_FALLBACK = String(process.env.OPENAI_MODEL || "").trim();
const MODELS = {
  fast: process.env.FAST_MODEL || OPENAI_MODEL_FALLBACK || undefined,
  thinking: process.env.THINKING_MODEL || OPENAI_MODEL_FALLBACK || undefined,
  pro: process.env.PRO_MODEL || OPENAI_MODEL_FALLBACK || undefined
};

const MODEL_LABELS = {
  fast: "Bio Fast",
  thinking: "Bio Thinking",
  pro: "Bio Pro"
};

const MODEL_DESCRIPTIONS = {
  fast: "Përgjigje të shpejta për pyetje të përditshme.",
  thinking: "Arsyim më i thellë për detyra komplekse.",
  pro: "Modaliteti më i fuqishëm për punë kërkuese."
};

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
const MAX_DOCUMENT_CHARS = 60000;
const MAX_MEMORY_ITEMS = 20;
const MAX_MEMORY_CHARS = 500;
const IMAGE_SIZES = new Set(["1024x1024", "1024x1536", "1536x1024", "auto"]);

// Real OpenAI keys start with "sk-" and are long random strings. Rejecting
// placeholder / truncated values here gives the user an honest "not
// configured" error instead of a confusing 401 from upstream.
const OPENAI_API_KEY_PATTERN = /^sk-[A-Za-z0-9_\-]{16,}$/;
let invalidKeyWarned = false;

function describeApiKeyProblem() {
  const key = String(process.env.OPENAI_API_KEY || "").trim();
  if (!key) return "missing";
  if (getApiKey()) return "";
  return "invalid";
}

function getApiKey() {
  const key = String(process.env.OPENAI_API_KEY || "").trim();
  if (!key) return "";
  if (/^(api_key_jote|your[_-]?api[_-]?key|placeholder|changeme|sk-xxx)/i.test(key)) return "";
  if (key.toLowerCase().includes("your_api_key") || key.toLowerCase().includes("placeholder")) return "";
  if (!OPENAI_API_KEY_PATTERN.test(key)) {
    if (!invalidKeyWarned) {
      invalidKeyWarned = true;
      console.warn("[CONFIG] OPENAI_API_KEY ka format të pavlefshëm (duhet të fillojë me sk- dhe të jetë çelës real). AI nuk do të aktivizohet derisa të vendoset një çelës i vlefshëm.");
    }
    return "";
  }
  return key;
}

function positiveInt(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : fallback;
}

function getClient(options = {}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    const err = new Error("Mungon OPENAI_API_KEY ose ka format të pavlefshëm.");
    err.status = 400;
    err.code = "missing_api_key";
    throw err;
  }
  const defaultTimeout = positiveInt(process.env.OPENAI_TIMEOUT_MS, 120000);
  const timeout = positiveInt(options.timeout, defaultTimeout);
  const maxRetries = Number.isInteger(options.maxRetries) ? options.maxRetries : 1;
  return new OpenAI({ apiKey, timeout, maxRetries });
}

function getModel(mode) {
  const selected = MODELS[mode] || MODELS.fast;
  if (!selected || String(selected).startsWith("model-id-")) return "";
  return String(selected).trim();
}

function getImageModel() {
  const model = String(process.env.IMAGE_MODEL || "gpt-image-2").trim();
  if (!model || model.startsWith("model-id-")) return "gpt-image-2";
  return model;
}

function modelSupportsVision(mode, model) {
  const override = process.env[`${String(mode).toUpperCase()}_VISION`];
  if (typeof override === "string" && override.trim() !== "") {
    return /^(1|true|yes|po)$/i.test(override.trim());
  }
  const name = String(model || "").toLowerCase();
  return /gpt-4o|gpt-4\.1|gpt-4\.5|gpt-5|chatgpt-4o|o1|o3|o4/.test(name);
}

function modelSupportsWebSearch(mode, model) {
  const override = process.env[`${String(mode).toUpperCase()}_WEB_SEARCH`];
  if (typeof override === "string" && override.trim() !== "") {
    return /^(1|true|yes|po)$/i.test(override.trim());
  }
  return !!model;
}

// Reasoning effort is only accepted by OpenAI reasoning models. Sending it to
// chat models such as gpt-4o/gpt-4.1 triggers a rejected request, so only add
// it when the configured model actually supports it.
function modelSupportsReasoning(model) {
  const name = String(model || "").toLowerCase().trim();
  return /^(o[1-9](?:-|$)|o4|gpt-5|codex)/.test(name);
}

function apiKeyProblemMessage() {
  return describeApiKeyProblem() === "invalid"
    ? "OPENAI_API_KEY ka format të pavlefshëm. Vendos një çelës real OpenAI (fillon me sk-) në .env (lokalisht) ose te Variables në Railway."
    : "Mungon OPENAI_API_KEY. Vendos çelësin real në .env (lokalisht) ose te Variables në Railway.";
}

function publicModels() {
  const hasKey = !!getApiKey();
  return Object.keys(MODELS).map((mode) => {
    const model = getModel(mode);
    const configured = hasKey && !!model;
    return {
      id: mode,
      label: MODEL_LABELS[mode],
      description: MODEL_DESCRIPTIONS[mode],
      model: model || null,
      configured,
      reason: !hasKey
        ? apiKeyProblemMessage()
        : !model
          ? "Modeli nuk është konfiguruar (.env lokalisht ose Variables në Railway: FAST_MODEL/THINKING_MODEL/PRO_MODEL ose OPENAI_MODEL)."
          : "",
      vision: configured && modelSupportsVision(mode, model),
      webSearch: configured && modelSupportsWebSearch(mode, model)
    };
  });
}

function validationError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  err.code = "validation_error";
  return err;
}

function parseImagePayload(image) {
  if (!image || typeof image !== "object") return null;
  const dataUrl = String(image.dataUrl || "");
  const mime = String(image.mime || "").toLowerCase();
  const match = dataUrl.match(/^data:(image\/[a-z0-9.+-]+);base64,([a-z0-9+/=\s]+)$/i);
  if (!match) throw validationError("Formati i imazhit është i pavlefshëm.");
  const dataMime = match[1].toLowerCase();
  const base64 = match[2].replace(/\s+/g, "");
  const finalMime = ALLOWED_IMAGE_MIME.has(mime) ? mime : dataMime;
  if (!ALLOWED_IMAGE_MIME.has(finalMime) || !ALLOWED_IMAGE_MIME.has(dataMime)) {
    throw validationError("Lejohen vetëm imazhe JPG, JPEG, PNG ose WEBP.");
  }
  if (mime && mime !== dataMime) throw validationError("Formati i imazhit nuk përputhet me përmbajtjen.");
  const bytes = Buffer.byteLength(base64, "base64");
  if (bytes > MAX_IMAGE_BYTES) throw validationError("Imazhi është shumë i madh (max 5MB).");
  const head = Buffer.from(base64.slice(0, 32), "base64");
  const isJpeg = head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const isPng =
    head.length >= 8 &&
    head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47 &&
    head[4] === 0x0d && head[5] === 0x0a && head[6] === 0x1a && head[7] === 0x0a;
  const isWebp =
    head.length >= 12 &&
    head.subarray(0, 4).toString("ascii") === "RIFF" &&
    head.subarray(8, 12).toString("ascii") === "WEBP";
  const signatureOk =
    (finalMime === "image/jpeg" && isJpeg) ||
    (finalMime === "image/png" && isPng) ||
    (finalMime === "image/webp" && isWebp);
  if (!signatureOk) throw validationError("Përmbajtja e skedarit nuk është imazh i vlefshëm JPG, PNG ose WEBP.");
  return { mime: dataMime, dataUrl: `data:${dataMime};base64,${base64}`, bytes };
}

function sanitizeMemory(memory) {
  if (!Array.isArray(memory)) return [];
  return memory
    .filter((item) => typeof item === "string" && item.trim())
    .map((item) => item.trim().slice(0, MAX_MEMORY_CHARS))
    .slice(0, MAX_MEMORY_ITEMS);
}

function sanitizeDocument(document) {
  if (!document || typeof document !== "object") return null;
  const text = String(document.text || "").trim();
  if (!text) return null;
  return {
    name: String(document.name || "dokument").slice(0, 200),
    text: text.slice(0, MAX_DOCUMENT_CHARS)
  };
}

function extractSources(response) {
  const sources = [];
  const seen = new Set();

  function add(url, title) {
    const cleanUrl = String(url || "").trim();
    if (!cleanUrl || seen.has(cleanUrl)) return;
    try {
      const parsed = new URL(cleanUrl);
      if (!/^https?:$/.test(parsed.protocol)) return;
    } catch {
      return;
    }
    seen.add(cleanUrl);
    sources.push({ url: cleanUrl, title: String(title || cleanUrl).slice(0, 300) });
  }

  const output = Array.isArray(response?.output) ? response.output : [];
  for (const item of output) {
    if (!item) continue;
    const actionSources = item.action?.sources || item.sources;
    if (Array.isArray(actionSources)) {
      for (const source of actionSources) add(source.url || source.uri, source.title || source.name);
    }
    if (Array.isArray(item.content)) {
      for (const content of item.content) {
        const annotations = content?.annotations;
        if (Array.isArray(annotations)) {
          for (const annotation of annotations) {
            if (annotation?.type === "url_citation" || annotation?.url) {
              add(annotation.url, annotation.title);
            }
          }
        }
      }
    }
  }

  return sources.slice(0, 10);
}

// Read the assistant text from a Responses API payload. The SDK exposes
// response.output_text, but we also walk the raw output so a valid response is
// never reported as empty just because of a missing helper property.
function extractReplyText(response) {
  const direct = typeof response?.output_text === "string" ? response.output_text.trim() : "";
  if (direct) return direct;
  const output = Array.isArray(response?.output) ? response.output : [];
  const parts = [];
  for (const item of output) {
    if (!item || !Array.isArray(item.content)) continue;
    for (const content of item.content) {
      if (!content) continue;
      if (content.type === "output_text" && typeof content.text === "string") parts.push(content.text);
      else if (content.type === "refusal" && typeof content.refusal === "string") parts.push(content.refusal);
    }
  }
  return parts.join("").trim();
}

function safeError(error) {
  const status = error?.status || error?.response?.status;
  const code = error?.code || error?.error?.code;
  const msg = String(error?.error?.message || error?.message || "").toLowerCase();

  if (code === "missing_api_key") {
    return { status: 400, message: apiKeyProblemMessage() };
  }
  if (code === "missing_model") {
    return { status: 400, message: "Mungon konfigurimi i modelit: vendos FAST_MODEL, THINKING_MODEL dhe PRO_MODEL (ose OPENAI_MODEL) në .env (lokalisht) ose te Variables në Railway." };
  }
  if (code === "validation_error") {
    return { status: error?.status || 400, message: error?.message || "Kërkesë e pavlefshme." };
  }
  if (status === 401) {
    return { status: 401, message: "API key i pavlefshëm ose pa akses. Kontrollo OPENAI_API_KEY në .env (lokalisht) ose te Variables në Railway." };
  }
  const rawCode = String(error?.code || error?.error?.code || "").toLowerCase();
  if (rawCode === "content_policy_violation" || rawCode === "moderation_blocked" || msg.includes("safety") || msg.includes("moderation") || msg.includes("content policy")) {
    return { status: 400, message: "Kërkesa u refuzua nga filtri i përmbajtjes së OpenAI. Ndrysho përshkrimin/pyetjen dhe provo përsëri." };
  }
  if (rawCode === "billing_hard_limit_reached" || rawCode === "insufficient_quota" || msg.includes("quota") || msg.includes("billing")) {
    return { status: 429, message: "Kuota/billing i llogarisë OpenAI është i pamjaftueshëm. Kontrollo planin/billing në OpenAI Platform." };
  }
  if (status === 429) {
    return { status: 429, message: "Kufizim rate/quota nga API. Provo përsëri pak më vonë ose kontrollo planin/billing (OpenAI Platform → Billing)." };
  }
  if (
    error instanceof OpenAI.APIConnectionTimeoutError ||
    error?.name === "APIConnectionTimeoutError" ||
    rawCode === "timeout" ||
    status === 408 ||
    status === 504 ||
    /timed?\s*out/i.test(msg)
  ) {
    return { status: 504, message: "API-ja e OpenAI nuk u përgjigj në kohë. Provo përsëri." };
  }
  if (
    error instanceof OpenAI.APIConnectionError ||
    error?.name === "APIConnectionError" ||
    msg.includes("connection error") ||
    msg.includes("fetch failed")
  ) {
    return { status: 503, message: "Nuk mund të lidhem me API-n e OpenAI. Kontrollo lidhjen e serverit dhe provo përsëri." };
  }
  if (status === 400 && (msg.includes("image") || msg.includes("vision") || msg.includes("input_image") || msg.includes("multimodal") || msg.includes("unsupported"))) {
    return { status: 400, message: `Modeli i zgjedhur nuk e mbështet këtë kërkesë vision/imazh ose formati nuk u pranua: ${error?.error?.message || error?.message || "kërkesë e pavlefshme"}` };
  }
  if (status === 400 && (msg.includes("web_search") || msg.includes("web search") || msg.includes("tool"))) {
    return { status: 400, message: `Web search nuk është i disponueshëm për modelin e zgjedhur: ${error?.error?.message || error?.message || "kërkesë e pavlefshme"}` };
  }
  if (status === 400 || status === 404) {
    const apiMsg = error?.error?.message || error?.message || "Kërkesë e pavlefshme.";
    return { status, message: `Kërkesa u refuzua nga API: ${apiMsg}` };
  }
  return { status: 500, message: "Ndodhi një gabim gjatë komunikimit me AI. Kontrollo konfigurimin e serverit/API." };
}

function redactSecrets(text) {
  return String(text || "")
    .replace(/Bearer\s+[A-Za-z0-9._\-]+/gi, "Bearer ***")
    .replace(/sk-[A-Za-z0-9_*\-]+/gi, "sk-***");
}

function logError(label, error) {
  const status = error?.status || error?.response?.status || "unknown";
  const type = error?.type || error?.error?.type || "error";
  const code = error?.code || error?.error?.code || "no_code";
  const message = redactSecrets(error?.message || "Unknown error").slice(0, 300);
  console.error(`[${label}] status=${status} type=${type} code=${code} message=${message}`);
}

app.get("/api/models", (req, res) => {
  const models = publicModels();
  const apiKeyConfigured = !!getApiKey();
  const imageModel = getImageModel();
  res.json({
    provider: "openai",
    apiKeyConfigured,
    image: {
      model: imageModel,
      configured: apiKeyConfigured && !!imageModel,
      reason: apiKeyConfigured ? "" : apiKeyProblemMessage()
    },
    models
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, mode, image, document, memory, webSearch, language, customInstructions, responseStyle } = req.body || {};
    const ai = getClient();

    if (typeof mode !== "undefined" && !Object.prototype.hasOwnProperty.call(MODELS, mode)) {
      return res.status(400).json({ error: "Modalitet i pavlefshëm." });
    }

    const selectedMode = mode || "fast";
    const selectedModel = getModel(selectedMode);
    if (!selectedModel) {
      const err = new Error("Mungon konfigurimi i modelit në .env.");
      err.status = 400;
      err.code = "missing_model";
      throw err;
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Mesazhi mungon." });
    }

    const parsedImage = parseImagePayload(image);
    const parsedDocument = sanitizeDocument(document);
    const parsedMemory = sanitizeMemory(memory);
    const wantsWebSearch = webSearch === true;

    if (parsedImage && !modelSupportsVision(selectedMode, selectedModel)) {
      return res.status(400).json({
        error: `Modeli "${MODEL_LABELS[selectedMode]}" nuk është konfiguruar si vision-capable. Zgjidh një model vision ose vendos ${String(selectedMode).toUpperCase()}_VISION=true vetëm nëse modeli e mbështet.`
      });
    }

    const history = messages.slice(-30).map((message, index, arr) => {
      if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string") {
        throw validationError("Mesazh i pavlefshëm.");
      }
      const content = message.content.slice(0, 12000);
      const isLastUser = index === arr.length - 1 && message.role === "user";
      if (!isLastUser) return { role: message.role, content };

      let lastText = content;
      if (parsedDocument) {
        lastText = `[Dokument i bashkangjitur: ${parsedDocument.name}]\n${parsedDocument.text}\n\n[Pyetja e përdoruesit]\n${content || "Përmbledh dokumentin."}`;
      }

      if (parsedImage) {
        return {
          role: "user",
          content: [
            { type: "input_text", text: lastText || "Përshkruaj këtë imazh." },
            { type: "input_image", image_url: parsedImage.dataUrl }
          ]
        };
      }
      return { role: "user", content: lastText };
    });

    const memoryText = parsedMemory.length
      ? `\n\nInformacione të ruajtura nga përdoruesi (përdori vetëm nëse janë relevante për kërkesën):\n- ${parsedMemory.join("\n- ")}`
      : "";

    // Language detection rule: always follow the language of the user's most
    // recent message, regardless of the UI/settings language or earlier turns.
    const languageLine =
      "Always detect the language of the user's most recent message and write your reply in that same language. " +
      "If the latest message mixes multiple languages, mirror its dominant language or natural mix. " +
      "If the user explicitly asks for a translation, a specific language, or to switch languages, obey that request even when it differs from the message language. " +
      "Never force English or any fixed language, and preserve the conversation context across language switches.";

    const requestedStyle = String(responseStyle || "").toLowerCase();
    const cleanStyle = ["balanced", "concise", "detailed"].includes(requestedStyle) ? requestedStyle : "balanced";
    const styleLine =
      cleanStyle === "concise"
        ? " Prefer concise, direct answers unless the user asks for more detail."
        : cleanStyle === "detailed"
          ? " Give thorough, detailed answers with clear structure."
          : "";

    const cleanCustomInstructions = String(customInstructions || "").trim().slice(0, 2000);
    const customText = cleanCustomInstructions
      ? `\n\nCustom instructions from the user (follow them unless they conflict with safety or the current request):\n${cleanCustomInstructions}`
      : "";

    const basePayload = {
      model: selectedModel,
      instructions:
        "You are Bio Chat, a helpful, intelligent AI assistant. " +
        languageLine + " " +
        "If an image is provided, analyze the image content carefully and answer the user's request about it. " +
        "If a document is provided, use its content to answer the user's question. " +
        "If web search is enabled, use the search results and cite sources. " +
        "Explain clearly and format code when necessary." +
        styleLine +
        customText +
        memoryText,
      input: history,
      max_output_tokens: selectedMode === "fast" ? 2048 : 4096
    };

    const useReasoning = (selectedMode === "thinking" || selectedMode === "pro") && modelSupportsReasoning(selectedModel);
    const preferredTool = String(process.env.WEB_SEARCH_TOOL_TYPE || "web_search").trim() || "web_search";
    const alternateTool = preferredTool === "web_search_preview" ? "web_search" : "web_search_preview";

    // Build only the variants we need. Never silently drop web search when the user
    // asked for it: if every tool variant is rejected, the API error is shown instead.
    const variants = [];
    if (wantsWebSearch) {
      variants.push({ reasoning: useReasoning, tool: preferredTool });
      if (alternateTool !== preferredTool) variants.push({ reasoning: useReasoning, tool: alternateTool });
      if (useReasoning) {
        variants.push({ reasoning: false, tool: preferredTool });
        if (alternateTool !== preferredTool) variants.push({ reasoning: false, tool: alternateTool });
      }
    } else {
      variants.push({ reasoning: useReasoning });
      if (useReasoning) variants.push({ reasoning: false });
    }

    let response = null;
    let lastError = null;
    for (let i = 0; i < variants.length; i += 1) {
      const variant = variants[i];
      const payload = { ...basePayload };
      if (variant.reasoning) payload.reasoning = { effort: "medium" };
      if (variant.tool) payload.tools = [{ type: variant.tool }];
      try {
        response = await ai.responses.create(payload);
        lastError = null;
        break;
      } catch (err) {
        lastError = err;
        const status = err?.status || err?.response?.status;
        const msg = String(err?.error?.message || err?.message || "").toLowerCase();
        const retryable =
          status === 400 &&
          (msg.includes("reasoning") ||
            msg.includes("web_search") ||
            msg.includes("web search") ||
            msg.includes("tool") ||
            msg.includes("unsupported") ||
            msg.includes("unknown") ||
            msg.includes("parameter"));
        if (!retryable || i === variants.length - 1) throw err;
      }
    }
    if (!response) throw lastError || new Error("Kërkesa nuk u ekzekutua.");

    const reply = extractReplyText(response);
    if (!reply) {
      if (response?.status === "incomplete") {
        return res.status(502).json({ error: "Përgjigjja e AI u ndërpre para se të përfundonte (arriti limitin ose u bllokua nga filtri i përmbajtjes). Provo përsëri ose shkurto pyetjen." });
      }
      return res.status(502).json({ error: "AI nuk ktheu përgjigje. Kontrollo modelin dhe përgjigjen e API." });
    }

    res.json({ reply, sources: extractSources(response), model: selectedModel, mode: selectedMode });
  } catch (error) {
    logError("AI_CHAT", error);
    const safe = safeError(error);
    res.status(safe.status).json({ error: safe.message });
  }
});

app.post("/api/image", async (req, res) => {
  try {
    const { prompt, size, mode } = req.body || {};

    if (typeof mode !== "undefined" && mode !== "image") {
      return res.status(400).json({ error: "Modalitet i pavlefshëm për gjenerimin e imazhit." });
    }

    const cleanPrompt = String(prompt || "").trim();
    if (!cleanPrompt) {
      return res.status(400).json({ error: "Prompt-i i imazhit mungon." });
    }
    if (cleanPrompt.length > 4000) {
      return res.status(400).json({ error: "Prompt-i është shumë i gjatë (max 4000 karaktere)." });
    }

    // Image generation is slower than chat and must not be retried blindly
    // (each attempt is billed), so give it a longer timeout and no retries.
    const ai = getClient({
      timeout: positiveInt(process.env.IMAGE_TIMEOUT_MS, 180000),
      maxRetries: 0
    });
    const selectedSize = IMAGE_SIZES.has(size) ? size : "1024x1024";
    const model = getImageModel();
    const result = await ai.images.generate({
      model,
      prompt: cleanPrompt,
      size: selectedSize,
      n: 1
    });

    const data = Array.isArray(result?.data) ? result.data[0] : null;
    const url = data?.url || (data?.b64_json ? `data:image/png;base64,${data.b64_json}` : "");
    const revisedPrompt = data?.revised_prompt || "";

    if (!url) {
      return res.status(502).json({ error: "API nuk ktheu imazh. Kontrollo IMAGE_MODEL dhe aksesin e llogarisë." });
    }

    res.json({ url, revisedPrompt, model, size: selectedSize });
  } catch (error) {
    logError("AI_IMAGE", error);
    const safe = safeError(error);
    res.status(safe.status).json({ error: safe.message });
  }
});

app.post("/api/extract", async (req, res) => {
  let parser = null;
  try {
    const { name, mime, dataBase64 } = req.body || {};
    const cleanName = String(name || "dokument").slice(0, 200);
    const ext = path.extname(cleanName).toLowerCase();
    const cleanMime = String(mime || "").toLowerCase();

    const allowed =
      ext === ".pdf" || cleanMime === "application/pdf" ||
      ext === ".docx" || cleanMime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      ext === ".txt" || cleanMime === "text/plain";

    if (!allowed) {
      return res.status(400).json({ error: "Lejohen vetëm skedarë PDF, DOCX ose TXT." });
    }

    const base64 = String(dataBase64 || "").replace(/^data:[^;]+;base64,/, "");
    if (!base64) {
      return res.status(400).json({ error: "Skedari mungon." });
    }

    const buffer = Buffer.from(base64, "base64");
    if (!buffer.length) {
      return res.status(400).json({ error: "Skedari është bosh ose i pavlefshëm." });
    }
    if (buffer.length > MAX_DOCUMENT_BYTES) {
      return res.status(413).json({ error: "Dokumenti është shumë i madh (max 10MB)." });
    }

    let text = "";
    if (ext === ".pdf" || cleanMime === "application/pdf") {
      if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return res.status(400).json({ error: "Skedari nuk është PDF i vlefshëm." });
      }
      parser = new PDFParse({ data: new Uint8Array(buffer) });
      const result = await parser.getText();
      text = String(result?.text || "");
    } else if (ext === ".docx" || cleanMime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      if (!(buffer[0] === 0x50 && buffer[1] === 0x4b)) {
        return res.status(400).json({ error: "Skedari nuk është DOCX i vlefshëm." });
      }
      const result = await mammoth.extractRawText({ buffer });
      text = String(result?.value || "");
    } else {
      text = buffer.toString("utf8");
      if (text.includes("\u0000")) {
        return res.status(400).json({ error: "Skedari TXT nuk është tekst i lexueshëm." });
      }
    }

    text = text.replace(/\u0000/g, "").trim();
    if (!text) {
      return res.status(422).json({ error: "Nuk u gjet tekst i lexueshëm në dokument." });
    }

    const truncated = text.length > MAX_DOCUMENT_CHARS;
    res.json({
      name: cleanName,
      text: text.slice(0, MAX_DOCUMENT_CHARS),
      chars: Math.min(text.length, MAX_DOCUMENT_CHARS),
      truncated
    });
  } catch (error) {
    logError("DOCUMENT_EXTRACT", error);
    res.status(400).json({ error: "Dokumenti nuk mund të lexohej. Kontrollo formatin dhe provo përsëri." });
  } finally {
    if (parser && typeof parser.destroy === "function") {
      try { await parser.destroy(); } catch {}
    }
  }
});

/* =================================================
   AUTH — LOCAL SIGNED-COOKIE SESSION + OAUTH (GOOGLE / APPLE)
================================================== */

const SESSION_COOKIE = "mc_session";
const STATE_COOKIE = "mc_oauth_state";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const STATE_TTL_MS = 10 * 60 * 1000;
const OAUTH_TIMEOUT_MS = 15000;

const configuredSessionSecret = String(process.env.SESSION_SECRET || "").trim();
const SESSION_SECRET = configuredSessionSecret || crypto.randomBytes(32).toString("hex");
const SESSION_SECRET_EPHEMERAL = !configuredSessionSecret;

function b64url(value) {
  return Buffer.from(value).toString("base64url");
}

function signValue(value) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(String(value)).digest("base64url");
}

function timingSafeEqualStrings(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function createSignedToken(payload, ttlMs) {
  const body = b64url(JSON.stringify({ ...payload, exp: Date.now() + ttlMs }));
  return `${body}.${signValue(body)}`;
}

function verifySignedToken(token) {
  const raw = String(token || "");
  const dot = raw.lastIndexOf(".");
  if (dot <= 0 || dot === raw.length - 1) return null;
  const body = raw.slice(0, dot);
  const signature = raw.slice(dot + 1);
  if (!timingSafeEqualStrings(signature, signValue(body))) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload || typeof payload !== "object") return null;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = String(req.headers.cookie || "");
  const cookies = {};
  header.split(";").forEach((part) => {
    const eq = part.indexOf("=");
    if (eq < 0) return;
    const key = part.slice(0, eq).trim();
    if (!key) return;
    try {
      cookies[key] = decodeURIComponent(part.slice(eq + 1).trim());
    } catch {
      cookies[key] = part.slice(eq + 1).trim();
    }
  });
  return cookies;
}

function isSecureRequest(req) {
  // Railway/Render terminate TLS and forward X-Forwarded-Proto; trust proxy is enabled.
  // In production, always mark auth cookies Secure so they are never sent in clear.
  return IS_PRODUCTION ? true : !!req.secure;
}

function requestOrigin(req) {
  const host = normalizeHost(req.get ? req.get("host") : req.headers?.host);
  if (!host) return "";
  const forwardedProto = String(req.headers?.["x-forwarded-proto"] || "").split(",")[0].trim().toLowerCase();
  const proto = forwardedProto || req.protocol || "http";
  if (IS_PRODUCTION) {
    // Public production callbacks must be HTTPS; Railway/Render terminates TLS and
    // forwards X-Forwarded-Proto=https (trust proxy is enabled above).
    if (proto !== "https" && !req.secure) return "";
    return `https://${host}`;
  }
  return `${proto}://${host}`;
}

function isTrustedOAuthHost(host) {
  if (!host) return false;
  if (host === CANONICAL_PUBLIC_HOST || host === `www.${CANONICAL_PUBLIC_HOST}`) return true;
  if (CONFIGURED_PUBLIC_HOST && host === CONFIGURED_PUBLIC_HOST) return true;
  if (RENDER_EXTERNAL_HOST && host === RENDER_EXTERNAL_HOST) return true;
  if (RAILWAY_PUBLIC_HOST && host === RAILWAY_PUBLIC_HOST) return true;
  // Keep the existing Render service URL working even if RENDER_EXTERNAL_HOSTNAME is absent.
  return /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.onrender\.com$/.test(host);
}

function oauthOrigin(req) {
  // OAuth callbacks must match the host the browser is actually using.
  // Supported: the public Railway URL (canonical), the connected Railway/Render
  // service hostname, and localhost in development. Unknown hosts fall back to PUBLIC_ORIGIN.
  const host = normalizeHost(req.get ? req.get("host") : req.headers?.host);
  const origin = requestOrigin(req);
  if (origin && isTrustedOAuthHost(host)) return origin;
  if (IS_PRODUCTION) return PUBLIC_ORIGIN || CANONICAL_PUBLIC_ORIGIN;
  return origin || `${req.protocol}://${req.get("host")}`;
}

const ignoredRedirectUriWarnings = new Set();

function oauthRedirectUri(req, envName, callbackPath) {
  const derivedOrigin = oauthOrigin(req);
  const derived = `${derivedOrigin}${callbackPath}`;
  const raw = String(process.env[envName] || "").trim();
  if (!raw) return derived;
  // Development / tunnel testing may legitimately use a public HTTPS callback
  // while the server is reached on localhost, so keep explicit overrides there.
  if (!IS_PRODUCTION) return raw.replace(/\/+$/, "");

  let parsed = null;
  try {
    parsed = new URL(raw);
  } catch {}
  if (parsed) {
    let derivedHost = "";
    try { derivedHost = new URL(derivedOrigin).host.toLowerCase(); } catch {}
    const hostOk = parsed.host.toLowerCase() === derivedHost;
    const pathOk = parsed.pathname === callbackPath && !parsed.search && !parsed.hash;
    if (parsed.protocol === "https:" && hostOk && pathOk) return `${parsed.origin}${parsed.pathname}`;
    if (!ignoredRedirectUriWarnings.has(envName)) {
      ignoredRedirectUriWarnings.add(envName);
      console.warn(`[AUTH] ${envName} injorohet (${parsed.origin}${parsed.pathname} nuk përputhet me ${derived}); përdoret ${derived}.`);
    }
  } else if (!ignoredRedirectUriWarnings.has(envName)) {
    ignoredRedirectUriWarnings.add(envName);
    console.warn(`[AUTH] ${envName} nuk është URL e vlefshme; përdoret ${derived}.`);
  }
  return derived;
}

// When a separate frontend origin is configured, redirects after OAuth go back
// to that frontend; otherwise they stay on this server (same-origin default).
function frontendBaseUrl() {
  return ALLOWED_FRONTEND_ORIGINS[0] || "";
}

function safeReturnTo(value) {
  const raw = String(value || "").trim();
  if (!raw) return "/";
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\")) return raw.slice(0, 300);
  if (ALLOWED_FRONTEND_ORIGINS.length) {
    try {
      const parsed = new URL(raw);
      if (ALLOWED_FRONTEND_ORIGINS.includes(parsed.origin)) {
        return `${parsed.origin}${parsed.pathname || "/"}${parsed.search || ""}${parsed.hash || ""}`.slice(0, 500);
      }
    } catch {}
  }
  return "/";
}

function readPrivateKey(raw) {
  let value = String(raw || "").trim();
  if (!value) return "";
  // Railway/Render dashboard / .env values are sometimes pasted with surrounding quotes.
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1).trim();
  }
  return value.includes("\\n") ? value.replace(/\\n/g, "\n") : value;
}

function missingEnvVars(names) {
  return names.filter((name) => !String(process.env[name] || "").trim());
}

function googleConfig(req) {
  const clientId = String(process.env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = String(process.env.GOOGLE_CLIENT_SECRET || "").trim();
  const redirectUri = oauthRedirectUri(req, "GOOGLE_REDIRECT_URI", "/auth/google/callback");
  // Google Identity Services (same popup flow as the old MineChat) verifies a
  // signed ID token on the server and needs only the public Web Client ID.
  // GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET enable the standard OAuth 2.0 Web
  // Client redirect flow (/auth/google -> /auth/google/callback).
  const missing = missingEnvVars(["GOOGLE_CLIENT_ID"]);
  const redirectMissing = missingEnvVars(["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"]);
  return {
    configured: missing.length === 0,
    clientId,
    clientSecret,
    redirectUri,
    redirectConfigured: redirectMissing.length === 0,
    redirectMissing,
    missing
  };
}

function appleConfig(req) {
  const clientId = String(process.env.APPLE_CLIENT_ID || "").trim();
  const teamId = String(process.env.APPLE_TEAM_ID || "").trim();
  const keyId = String(process.env.APPLE_KEY_ID || "").trim();
  const privateKey = readPrivateKey(process.env.APPLE_PRIVATE_KEY);
  const redirectUri = oauthRedirectUri(req, "APPLE_REDIRECT_URI", "/auth/apple/callback");
  const missing = missingEnvVars(["APPLE_CLIENT_ID", "APPLE_TEAM_ID", "APPLE_KEY_ID", "APPLE_PRIVATE_KEY"]);
  return {
    configured: missing.length === 0 && !!privateKey,
    clientId,
    teamId,
    keyId,
    privateKey,
    redirectUri,
    missing,
    httpsRequired: !redirectUri.startsWith("https://")
  };
}

function publicProviderInfo(req) {
  const google = googleConfig(req);
  const apple = appleConfig(req);
  return {
    google: {
      configured: google.configured,
      missing: google.missing,
      redirectUri: google.redirectUri,
      // Public OAuth client identifier needed by Google Identity Services in the
      // frontend. Never expose GOOGLE_CLIENT_SECRET here.
      clientId: google.clientId || "",
      redirectConfigured: google.redirectConfigured,
      redirectMissing: google.redirectMissing
    },
    apple: {
      configured: apple.configured,
      missing: apple.missing,
      redirectUri: apple.redirectUri,
      httpsRequired: apple.httpsRequired
    }
  };
}

function scopeIdFor(provider, subject) {
  return crypto.createHash("sha256").update(`${provider}:${subject}`).digest("hex").slice(0, 16);
}

function getSession(req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const payload = verifySignedToken(token);
  if (!payload || typeof payload.scope !== "string" || typeof payload.provider !== "string") return null;
  return payload;
}

function publicUser(session) {
  if (!session) return null;
  return {
    id: session.scope,
    provider: session.provider,
    name: String(session.name || "Bio Chat user"),
    email: String(session.email || ""),
    picture: String(session.picture || "")
  };
}

function sessionCookieSameSite(req) {
  // Split hosting on public HTTPS domains needs SameSite=None so the browser
  // sends the session cookie on cross-origin fetch calls with credentials.
  return ALLOWED_FRONTEND_ORIGINS.length > 0 && isSecureRequest(req) ? "none" : "lax";
}

function setSessionCookie(req, res, session) {
  const token = createSignedToken(session, SESSION_TTL_MS);
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: sessionCookieSameSite(req),
    secure: isSecureRequest(req),
    path: "/",
    maxAge: SESSION_TTL_MS
  });
}

function clearSessionCookie(req, res) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: sessionCookieSameSite(req),
    secure: isSecureRequest(req),
    path: "/"
  });
}

function setStateCookie(req, res, payload) {
  const token = createSignedToken(payload, STATE_TTL_MS);
  const secure = isSecureRequest(req);
  const crossSite = payload.provider === "apple" || ALLOWED_FRONTEND_ORIGINS.length > 0;
  res.cookie(STATE_COOKIE, token, {
    httpOnly: true,
    // Apple posts back cross-site (response_mode=form_post), so the state cookie
    // must be SameSite=None on HTTPS for the browser to send it on that POST.
    sameSite: crossSite && secure ? "none" : "lax",
    secure,
    path: "/",
    maxAge: STATE_TTL_MS
  });
}

function clearStateCookie(req, res) {
  res.clearCookie(STATE_COOKIE, {
    httpOnly: true,
    sameSite: sessionCookieSameSite(req),
    secure: isSecureRequest(req),
    path: "/"
  });
}

function authErrorRedirect(res, code) {
  res.redirect(`${frontendBaseUrl()}/?auth_error=${encodeURIComponent(code)}`);
}

function authSuccessRedirect(res, returnTo) {
  const target = safeReturnTo(returnTo || "/");
  res.redirect(`${target}${target.includes("?") ? "&" : "?"}auth=success`);
}

function fetchWithTimeout(url, options = {}, timeoutMs = OAUTH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
}

function createAppleClientSecret(cfg) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "ES256", kid: cfg.keyId, typ: "JWT" };
  const payload = {
    iss: cfg.teamId,
    iat: now,
    exp: now + 300,
    aud: "https://appleid.apple.com",
    sub: cfg.clientId
  };
  const signingInput = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
  const privateKey = crypto.createPrivateKey(cfg.privateKey);
  const curve = privateKey.asymmetricKeyDetails?.namedCurve;
  if (privateKey.asymmetricKeyType !== "ec" || (curve && curve !== "prime256v1")) {
    throw new Error("APPLE_PRIVATE_KEY duhet të jetë çelës EC P-256 (.p8).");
  }
  const signature = crypto
    .sign("sha256", Buffer.from(signingInput), { key: privateKey, dsaEncoding: "ieee-p1363" })
    .toString("base64url");
  return `${signingInput}.${signature}`;
}

let appleJwksCache = { fetchedAt: 0, keys: [] };
let appleJwksForcedAt = 0;

async function getAppleJwks(force = false) {
  const now = Date.now();
  const cacheFresh = appleJwksCache.keys.length > 0 && now - appleJwksCache.fetchedAt < 60 * 60 * 1000;
  // Force a refresh when Apple rotates signing keys (unknown kid), throttled
  // so bogus kid values cannot trigger unlimited JWKS requests.
  if (cacheFresh && (!force || now - appleJwksForcedAt < 15 * 1000)) {
    return appleJwksCache.keys;
  }
  const jwksRes = await fetchWithTimeout("https://appleid.apple.com/auth/keys", { headers: { Accept: "application/json" } });
  if (!jwksRes.ok) throw new Error(`Apple JWKS HTTP ${jwksRes.status}`);
  const jwks = await jwksRes.json();
  const keys = Array.isArray(jwks.keys) ? jwks.keys : [];
  if (!keys.length) throw new Error("Apple JWKS list is empty.");
  appleJwksCache = { fetchedAt: Date.now(), keys };
  if (force) appleJwksForcedAt = Date.now();
  return keys;
}

async function verifyAppleIdToken(idToken, cfg) {
  const parts = String(idToken || "").split(".");
  if (parts.length !== 3 || parts.some((part) => !part)) throw new Error("Apple id_token i pavlefshëm.");
  let header;
  try {
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  } catch {
    throw new Error("Apple id_token header i pavlefshëm.");
  }
  if (header.alg !== "RS256" || !header.kid) throw new Error("Algoritmi i Apple id_token nuk lejohet.");

  let jwk = (await getAppleJwks()).find((key) => key && key.kid === header.kid);
  if (!jwk) {
    jwk = (await getAppleJwks(true)).find((key) => key && key.kid === header.kid);
  }
  if (!jwk || jwk.kty !== "RSA") throw new Error("Çelësi publik i Apple nuk u gjet.");
  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const validSignature = crypto.verify(
    "sha256",
    Buffer.from(`${parts[0]}.${parts[1]}`),
    publicKey,
    Buffer.from(parts[2], "base64url")
  );
  if (!validSignature) throw new Error("Nënshkrimi i Apple id_token nuk është i vlefshëm.");

  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    throw new Error("Apple id_token payload i pavlefshëm.");
  }
  const now = Math.floor(Date.now() / 1000);
  if (payload.iss !== "https://appleid.apple.com") throw new Error("Issuer i Apple id_token nuk përputhet.");
  if (payload.aud !== cfg.clientId) throw new Error("Audience e Apple id_token nuk përputhet.");
  if (!payload.sub) throw new Error("Apple id_token pa sub.");
  if (typeof payload.exp !== "number" || payload.exp < now - 60) throw new Error("Apple id_token ka skaduar.");
  if (typeof payload.iat === "number" && payload.iat > now + 300) throw new Error("Apple id_token është lëshuar në të ardhmen.");
  return payload;
}

const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const GOOGLE_ISSUERS = new Set(["accounts.google.com", "https://accounts.google.com"]);
let googleJwksCache = { fetchedAt: 0, keys: [] };
let googleJwksForcedAt = 0;

async function getGoogleJwks(force = false) {
  const now = Date.now();
  const cacheFresh = googleJwksCache.keys.length > 0 && now - googleJwksCache.fetchedAt < 60 * 60 * 1000;
  // A forced refresh bypasses the 1h cache when Google rotates keys (unknown
  // kid), but is throttled so bogus kid values cannot trigger unlimited fetches.
  if (cacheFresh && (!force || now - googleJwksForcedAt < 15 * 1000)) {
    return googleJwksCache.keys;
  }
  const response = await fetchWithTimeout(GOOGLE_JWKS_URL, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Google JWKS HTTP ${response.status}`);
  const data = await response.json().catch(() => ({}));
  const keys = Array.isArray(data.keys) ? data.keys : [];
  if (!keys.length) throw new Error("Google JWKS list is empty");
  googleJwksCache = { fetchedAt: Date.now(), keys };
  if (force) googleJwksForcedAt = Date.now();
  return keys;
}

// Verifies the Google ID token (credential) returned by Google Identity
// Services, mirroring the old MineChat Google Sign-In flow.
async function verifyGoogleIdToken(idToken, clientId) {
  const parts = String(idToken || "").split(".");
  if (parts.length !== 3 || parts.some((part) => !part)) throw new Error("Malformed Google ID token.");
  let header;
  let payload;
  try {
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    throw new Error("Unreadable Google ID token.");
  }
  if (!header || header.alg !== "RS256" || !header.kid) {
    throw new Error("Google ID token algorithm is not allowed.");
  }

  let jwk = (await getGoogleJwks()).find((key) => key && key.kid === header.kid);
  if (!jwk) {
    // Google may have rotated signing keys since the cache was filled.
    jwk = (await getGoogleJwks(true)).find((key) => key && key.kid === header.kid);
  }
  if (!jwk || jwk.kty !== "RSA") throw new Error("Google signing key not found.");
  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const validSignature = crypto.verify(
    "sha256",
    Buffer.from(`${parts[0]}.${parts[1]}`),
    publicKey,
    Buffer.from(parts[2], "base64url")
  );
  if (!validSignature) throw new Error("Invalid Google ID token signature.");

  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audiences.includes(clientId)) throw new Error("Google ID token audience mismatch.");
  if (!GOOGLE_ISSUERS.has(payload.iss)) throw new Error("Google ID token issuer mismatch.");
  const now = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp <= now - 30) throw new Error("Google ID token expired.");
  if (payload.iat && payload.iat > now + 300) throw new Error("Google ID token issued in the future.");
  if (payload.email_verified !== true) throw new Error("Google account email is not verified.");
  if (!payload.sub || !payload.email) throw new Error("Google ID token is missing sub or email.");
  return payload;
}

app.get("/api/auth/session", (req, res) => {
  res.set("Cache-Control", "no-store");
  const session = getSession(req);
  res.json({
    user: publicUser(session),
    providers: publicProviderInfo(req),
    version: APP_VERSION
  });
});

app.post("/api/auth/google", async (req, res) => {
  res.set("Cache-Control", "no-store");
  const cfg = googleConfig(req);
  if (!cfg.configured) {
    return res.status(503).json({ error: "google_not_configured", missing: cfg.missing });
  }
  try {
    const payload = await verifyGoogleIdToken(req.body?.credential, cfg.clientId);
    const email = String(payload.email || "").slice(0, 200);
    const rawName = String(payload.name || payload.given_name || (email ? email.split("@")[0] : "Bio Chat user")).trim();
    const picture = /^https:\/\//i.test(String(payload.picture || "")) ? String(payload.picture).slice(0, 500) : "";
    const session = {
      scope: scopeIdFor("google", payload.sub),
      provider: "google",
      name: (rawName || "Bio Chat user").slice(0, 120),
      email,
      picture
    };
    setSessionCookie(req, res, session);
    res.json({ user: publicUser(session), providers: publicProviderInfo(req), version: APP_VERSION });
  } catch (error) {
    logError("GOOGLE_OAUTH", error);
    res.status(401).json({ error: "google_failed" });
  }
});

app.get("/api/about", (req, res) => {
  res.json({
    name: "Bio Chat",
    version: APP_VERSION,
    aiProvider: "openai",
    authProviders: ["google", "apple"]
  });
});

app.post("/auth/logout", (req, res) => {
  clearSessionCookie(req, res);
  clearStateCookie(req, res);
  res.set("Cache-Control", "no-store");
  res.json({ ok: true });
});

// Apple Developer domain verification file for Sign in with Apple on the web.
// Either place the downloaded file at public/apple-developer-domain-association.txt
// or set APPLE_DOMAIN_ASSOCIATION in the environment. express.static ignores
// dot-directories by default, so this explicit route serves /.well-known/....
app.get("/.well-known/apple-developer-domain-association.txt", (req, res) => {
  res.type("text/plain");
  // Keep the downloaded file content byte-for-byte (a trailing newline or
  // formatting may matter); only translate escaped \n from dashboard env vars.
  const inlineRaw = String(process.env.APPLE_DOMAIN_ASSOCIATION || "");
  if (inlineRaw.trim()) return res.send(inlineRaw.replace(/\\n/g, "\n"));
  const associationFile = path.join(__dirname, "public", "apple-developer-domain-association.txt");
  if (fs.existsSync(associationFile)) return res.sendFile(associationFile);
  return res.status(404).send("Not found");
});

app.get("/auth/google", (req, res) => {
  const cfg = googleConfig(req);
  if (!cfg.configured) return authErrorRedirect(res, "google_not_configured");
  if (!cfg.redirectConfigured) return authErrorRedirect(res, "google_secret_missing");
  const state = crypto.randomBytes(24).toString("base64url");
  setStateCookie(req, res, { state, provider: "google", returnTo: safeReturnTo(req.query.returnTo) });
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account"
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

app.get("/auth/google/callback", async (req, res) => {
  clearStateCookie(req, res);
  try {
    const { code, state, error } = req.query;
    if (error) {
      const providerError = String(error).toLowerCase();
      if (providerError === "access_denied") return authErrorRedirect(res, "google_denied");
      if (/deleted_client|invalid_client/.test(providerError)) return authErrorRedirect(res, "google_client_invalid");
      return authErrorRedirect(res, "google_failed");
    }
    const stateData = verifySignedToken(parseCookies(req)[STATE_COOKIE]);
    if (!stateData || stateData.provider !== "google" || !state || !timingSafeEqualStrings(stateData.state, state)) {
      return authErrorRedirect(res, "google_state_mismatch");
    }
    if (!code) return authErrorRedirect(res, "google_failed");
    const cfg = googleConfig(req);
    if (!cfg.redirectConfigured) return authErrorRedirect(res, "google_not_configured");

    const tokenRes = await fetchWithTimeout("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        code: String(code),
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code"
      })
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.access_token) {
      const providerError = String(tokenData.error || "").toLowerCase();
      const err = new Error(`Google token exchange failed: ${providerError || `HTTP ${tokenRes.status}`}`);
      err.status = tokenRes.status;
      if (["invalid_client", "deleted_client", "unauthorized_client"].includes(providerError)) err.oauthCode = "google_client_invalid";
      else if (providerError === "redirect_uri_mismatch") err.oauthCode = "google_redirect_mismatch";
      throw err;
    }

    const infoRes = await fetchWithTimeout("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}`, Accept: "application/json" }
    });
    const info = await infoRes.json().catch(() => ({}));
    if (!infoRes.ok || !info.sub) {
      const err = new Error(`Google userinfo failed: HTTP ${infoRes.status}`);
      err.status = infoRes.status;
      throw err;
    }

    const email = String(info.email || "").slice(0, 200);
    const picture = /^https:\/\//i.test(String(info.picture || "")) ? String(info.picture).slice(0, 500) : "";
    const session = {
      scope: scopeIdFor("google", info.sub),
      provider: "google",
      name: String(info.name || info.given_name || (email ? email.split("@")[0] : "Bio Chat user")).slice(0, 120),
      email,
      picture
    };
    setSessionCookie(req, res, session);
    authSuccessRedirect(res, stateData.returnTo || "/");
  } catch (error) {
    logError("GOOGLE_OAUTH", error);
    authErrorRedirect(res, error?.oauthCode || "google_failed");
  }
});

app.get("/auth/apple", (req, res) => {
  const cfg = appleConfig(req);
  if (!cfg.configured) return authErrorRedirect(res, "apple_not_configured");
  if (cfg.httpsRequired) return authErrorRedirect(res, "apple_https_required");

  let clientSecret;
  try {
    clientSecret = createAppleClientSecret(cfg);
  } catch (error) {
    logError("APPLE_OAUTH", error);
    return authErrorRedirect(res, "apple_key_invalid");
  }

  const state = crypto.randomBytes(24).toString("base64url");
  setStateCookie(req, res, { state, provider: "apple", returnTo: safeReturnTo(req.query.returnTo) });
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    response_mode: "form_post",
    scope: "name email",
    state
  });
  // Keep the generated secret only for the redirect URL; Apple needs it on /auth/apple/authorize.
  res.redirect(`https://appleid.apple.com/auth/authorize?${params.toString()}`);
});

app.post("/auth/apple/callback", express.urlencoded({ extended: false, limit: "64kb" }), async (req, res) => {
  clearStateCookie(req, res);
  try {
    const { code, state, error, user: userPayload } = req.body || {};
    if (error) return authErrorRedirect(res, "apple_denied");
    const stateData = verifySignedToken(parseCookies(req)[STATE_COOKIE]);
    if (!stateData || stateData.provider !== "apple" || !state || !timingSafeEqualStrings(stateData.state, state)) {
      return authErrorRedirect(res, "apple_state_mismatch");
    }
    if (!code) return authErrorRedirect(res, "apple_failed");
    const cfg = appleConfig(req);
    if (!cfg.configured) return authErrorRedirect(res, "apple_not_configured");

    let clientSecret;
    try {
      clientSecret = createAppleClientSecret(cfg);
    } catch (keyError) {
      logError("APPLE_OAUTH", keyError);
      return authErrorRedirect(res, "apple_key_invalid");
    }

    const tokenRes = await fetchWithTimeout("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        client_id: cfg.clientId,
        client_secret: clientSecret,
        code: String(code),
        grant_type: "authorization_code",
        redirect_uri: cfg.redirectUri
      })
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    if (!tokenRes.ok || !tokenData.id_token) {
      const providerError = String(tokenData.error || "").toLowerCase();
      const err = new Error(`Apple token exchange failed: ${providerError || `HTTP ${tokenRes.status}`}`);
      err.status = tokenRes.status;
      if (["invalid_client", "unauthorized_client"].includes(providerError)) err.oauthCode = "apple_client_invalid";
      throw err;
    }

    const claims = await verifyAppleIdToken(tokenData.id_token, cfg);
    let name = "";
    if (typeof userPayload === "string" && userPayload.trim()) {
      try {
        const parsed = JSON.parse(userPayload);
        name = [parsed?.name?.firstName, parsed?.name?.lastName].filter(Boolean).join(" ");
      } catch {}
    }
    const email = String(claims.email || "").slice(0, 200);
    if (!name && email) name = email.split("@")[0];
    const session = {
      scope: scopeIdFor("apple", claims.sub),
      provider: "apple",
      name: String(name || "Bio Chat user").slice(0, 120),
      email,
      picture: ""
    };
    setSessionCookie(req, res, session);
    authSuccessRedirect(res, stateData.returnTo || "/");
  } catch (error) {
    logError("APPLE_OAUTH", error);
    authErrorRedirect(res, error?.oauthCode || "apple_failed");
  }
});

// Apple only posts to the callback. A stray GET should fail cleanly instead of 404.
app.get("/auth/apple/callback", (req, res) => {
  authErrorRedirect(res, "apple_failed");
});

// Unknown API routes must return JSON (never the default Express HTML error page),
// so the frontend never fails while parsing a 404/500 response as JSON.
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API endpoint nuk ekziston.", path: req.originalUrl });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const isApi = req.path.startsWith("/api/");
  const status = error?.status && Number.isInteger(error.status) && error.status >= 400 && error.status < 600
    ? error.status
    : 500;
  if (isApi) {
    if (error?.type === "entity.parse.failed") {
      return res.status(400).json({ error: "JSON i pavlefshëm në kërkesë." });
    }
    if (error?.type === "entity.too.large") {
      return res.status(413).json({ error: "Kërkesa është shumë e madhe." });
    }
    logError("API_ERROR", error);
    return res.status(status).json({ error: status === 404 ? "API endpoint nuk ekziston." : "Gabim i brendshëm i serverit." });
  }
  logError("SERVER_ERROR", error);
  return res.status(status).send("Gabim i brendshëm i serverit.");
});

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const httpServer = app.listen(PORT, HOST, () => {
  console.log(`Bio Chat running on http://${HOST}:${PORT}`);
  if (IS_PRODUCTION) {
    console.log(`[CONFIG] Production public origin (fallback): ${PUBLIC_ORIGIN}`);
  }
  const bootGoogleMissing = missingEnvVars(["GOOGLE_CLIENT_ID"]);
  const bootAppleMissing = missingEnvVars(["APPLE_CLIENT_ID", "APPLE_TEAM_ID", "APPLE_KEY_ID", "APPLE_PRIVATE_KEY"]);
  const bootGoogleMode = bootGoogleMissing.length
    ? `jo aktiv (mungon: ${bootGoogleMissing.join(", ")})`
    : String(process.env.GOOGLE_CLIENT_SECRET || "").trim()
      ? "aktiv (Google Identity Services popup + redirect fallback)"
      : "aktiv (Google Identity Services popup)";
  console.log(`[AUTH] Google Sign-In: ${bootGoogleMode}`);
  console.log(`[AUTH] Apple Sign-In: ${bootAppleMissing.length ? `jo aktiv (mungon: ${bootAppleMissing.join(", ")})` : "aktiv"}`);
  if (IS_PRODUCTION) {
    console.log(`[AUTH] OAuth callback origin: ndjek hostin e vizituar (${DEFAULT_PUBLIC_ORIGIN} ose URL e shërbimit Railway/Render); fallback ${PUBLIC_ORIGIN}.`);
  }
  if (SESSION_SECRET_EPHEMERAL) {
    console.warn("[AUTH] SESSION_SECRET nuk është vendosur; po përdoret një sekret i përkohshëm. Sesionet do të pavlefshëmizohen pas rinisjes së serverit. Vendos SESSION_SECRET në .env / Railway Variables.");
  }
});

httpServer.on("error", (error) => {
  console.error(`[SERVER] Nuk u nis serveri në ${HOST}:${PORT}: ${redactSecrets(error?.message || error)}`);
  process.exitCode = 1;
});
