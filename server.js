require("dotenv").config();

const express = require("express");
const OpenAI = require("openai");
const crypto = require("crypto");
const path = require("path");
const mammoth = require("mammoth");
const { PDFParse } = require("pdf-parse");
const { version: APP_VERSION } = require("./package.json");

const app = express();

app.set("trust proxy", 1);

// Optional split-hosting support: when the frontend is served from another origin
// (e.g. a static site + this Express app as a separate Web Service), set
// FRONTEND_ORIGIN to the frontend origin(s), comma-separated. Same-origin
// deployments need no configuration and receive no CORS headers.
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

const ALLOWED_FRONTEND_ORIGINS = String(process.env.FRONTEND_ORIGIN || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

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

const OPENAI_MODEL_FALLBACK = String(process.env.OPENAI_MODEL || "").trim();
const MODELS = {
  fast: process.env.FAST_MODEL || OPENAI_MODEL_FALLBACK || undefined,
  thinking: process.env.THINKING_MODEL || OPENAI_MODEL_FALLBACK || undefined,
  pro: process.env.PRO_MODEL || OPENAI_MODEL_FALLBACK || undefined
};

const MODEL_LABELS = {
  fast: "Mine Fast",
  thinking: "Mine Thinking",
  pro: "Mine Pro"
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

function getApiKey() {
  const key = String(process.env.OPENAI_API_KEY || "").trim();
  if (!key || key === "API_KEY_JOTE" || key.toLowerCase().includes("your_api_key")) return "";
  return key;
}

function getClient() {
  const apiKey = getApiKey();
  if (!apiKey) {
    const err = new Error("Mungon OPENAI_API_KEY në skedarin .env.");
    err.status = 400;
    err.code = "missing_api_key";
    throw err;
  }
  return new OpenAI({ apiKey });
}

function getModel(mode) {
  const selected = MODELS[mode] || MODELS.fast;
  if (!selected || String(selected).startsWith("model-id-")) return "";
  return String(selected).trim();
}

function getImageModel() {
  const model = String(process.env.IMAGE_MODEL || "gpt-image-1").trim();
  if (!model || model.startsWith("model-id-")) return "gpt-image-1";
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
        ? "Mungon OPENAI_API_KEY (.env lokalisht ose Environment Variables në Render)."
        : !model
          ? "Modeli nuk është konfiguruar (.env lokalisht ose Environment Variables në Render: FAST_MODEL/THINKING_MODEL/PRO_MODEL ose OPENAI_MODEL)."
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

function safeError(error) {
  const status = error?.status || error?.response?.status;
  const code = error?.code || error?.error?.code;
  const msg = String(error?.error?.message || error?.message || "").toLowerCase();

  if (code === "missing_api_key") {
    return { status: 400, message: "Mungon OPENAI_API_KEY. Vendos çelësin real në .env (lokalisht) ose te Environment Variables në Render." };
  }
  if (code === "missing_model") {
    return { status: 400, message: "Mungon konfigurimi i modelit: vendos FAST_MODEL, THINKING_MODEL dhe PRO_MODEL (ose OPENAI_MODEL) në .env (lokalisht) ose te Environment Variables në Render." };
  }
  if (code === "validation_error") {
    return { status: error?.status || 400, message: error?.message || "Kërkesë e pavlefshme." };
  }
  if (status === 401) {
    return { status: 401, message: "API key i pavlefshëm ose pa akses. Kontrollo OPENAI_API_KEY në .env (lokalisht) ose te Environment Variables në Render." };
  }
  if (status === 429) {
    return { status: 429, message: "Kufizim rate/quota nga API. Provo përsëri pak më vonë ose kontrollo planin/billing (OpenAI Platform → Billing)." };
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
  res.json({
    provider: "openai",
    apiKeyConfigured: !!getApiKey(),
    image: {
      model: getImageModel(),
      configured: !!getApiKey()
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

    const requestedLanguage = String(language || "").toLowerCase();
    const cleanLanguage = ["auto", "sq", "en"].includes(requestedLanguage) ? requestedLanguage : "auto";
    const languageLine =
      cleanLanguage === "sq"
        ? "Answer in Albanian (Shqip)."
        : cleanLanguage === "en"
          ? "Answer in English."
          : "Answer in the language used by the user.";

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
        "You are Mine Chat, a helpful, intelligent AI assistant. " +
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

    const useReasoning = selectedMode === "thinking" || selectedMode === "pro";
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

    const reply = (response.output_text || "").trim();
    if (!reply) {
      return res.status(502).json({ error: "AI nuk ktheu përgjigje. Kontrollo modelin dhe përgjigjen e API." });
    }

    res.json({ reply, sources: extractSources(response) });
  } catch (error) {
    logError("AI_CHAT", error);
    const safe = safeError(error);
    res.status(safe.status).json({ error: safe.message });
  }
});

app.post("/api/image", async (req, res) => {
  try {
    const { prompt, size } = req.body || {};
    const ai = getClient();

    const cleanPrompt = String(prompt || "").trim();
    if (!cleanPrompt) {
      return res.status(400).json({ error: "Prompt-i i imazhit mungon." });
    }
    if (cleanPrompt.length > 4000) {
      return res.status(400).json({ error: "Prompt-i është shumë i gjatë (max 4000 karaktere)." });
    }

    const selectedSize = IMAGE_SIZES.has(size) ? size : "1024x1024";
    const model = getImageModel();
    const result = await ai.images.generate({
      model,
      prompt: cleanPrompt,
      size: selectedSize
    });

    const data = Array.isArray(result?.data) ? result.data[0] : null;
    const url = data?.url || (data?.b64_json ? `data:image/png;base64,${data.b64_json}` : "");
    const revisedPrompt = data?.revised_prompt || "";

    if (!url) {
      return res.status(502).json({ error: "API nuk ktheu imazh. Kontrollo IMAGE_MODEL dhe aksesin e llogarisë." });
    }

    res.json({ url, revisedPrompt });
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
  return !!req.secure;
}

function appOrigin(req) {
  return `${req.protocol}://${req.get("host")}`;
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
  const value = String(raw || "").trim();
  if (!value) return "";
  return value.includes("\\n") ? value.replace(/\\n/g, "\n") : value;
}

function googleConfig(req) {
  const clientId = String(process.env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = String(process.env.GOOGLE_CLIENT_SECRET || "").trim();
  const redirectUri = String(process.env.GOOGLE_REDIRECT_URI || "").trim() || `${appOrigin(req)}/auth/google/callback`;
  const missing = [];
  if (!clientId) missing.push("GOOGLE_CLIENT_ID");
  if (!clientSecret) missing.push("GOOGLE_CLIENT_SECRET");
  return { configured: missing.length === 0, clientId, clientSecret, redirectUri, missing };
}

function appleConfig(req) {
  const clientId = String(process.env.APPLE_CLIENT_ID || "").trim();
  const teamId = String(process.env.APPLE_TEAM_ID || "").trim();
  const keyId = String(process.env.APPLE_KEY_ID || "").trim();
  const privateKey = readPrivateKey(process.env.APPLE_PRIVATE_KEY);
  const redirectUri = String(process.env.APPLE_REDIRECT_URI || "").trim() || `${appOrigin(req)}/auth/apple/callback`;
  const missing = [];
  if (!clientId) missing.push("APPLE_CLIENT_ID");
  if (!teamId) missing.push("APPLE_TEAM_ID");
  if (!keyId) missing.push("APPLE_KEY_ID");
  if (!privateKey) missing.push("APPLE_PRIVATE_KEY");
  return {
    configured: missing.length === 0,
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
    google: { configured: google.configured, missing: google.missing, redirectUri: google.redirectUri },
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
    name: String(session.name || "MineChat user"),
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
  const signature = crypto
    .sign("sha256", Buffer.from(signingInput), { key: privateKey, dsaEncoding: "ieee-p1363" })
    .toString("base64url");
  return `${signingInput}.${signature}`;
}

let appleJwksCache = { fetchedAt: 0, keys: [] };

async function verifyAppleIdToken(idToken, cfg) {
  const parts = String(idToken || "").split(".");
  if (parts.length !== 3) throw new Error("Apple id_token i pavlefshëm.");
  let header;
  try {
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  } catch {
    throw new Error("Apple id_token header i pavlefshëm.");
  }
  if (header.alg !== "RS256" || !header.kid) throw new Error("Algoritmi i Apple id_token nuk lejohet.");

  if (!appleJwksCache.keys.length || Date.now() - appleJwksCache.fetchedAt > 60 * 60 * 1000) {
    const jwksRes = await fetchWithTimeout("https://appleid.apple.com/auth/keys", { headers: { Accept: "application/json" } });
    if (!jwksRes.ok) throw new Error(`Apple JWKS HTTP ${jwksRes.status}`);
    const jwks = await jwksRes.json();
    appleJwksCache = { fetchedAt: Date.now(), keys: Array.isArray(jwks.keys) ? jwks.keys : [] };
  }

  const jwk = appleJwksCache.keys.find((key) => key && key.kid === header.kid);
  if (!jwk) throw new Error("Çelësi publik i Apple nuk u gjet.");
  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const validSignature = crypto.verify(
    "sha256",
    Buffer.from(`${parts[0]}.${parts[1]}`),
    publicKey,
    Buffer.from(parts[2], "base64url")
  );
  if (!validSignature) throw new Error("Nënshkrimi i Apple id_token nuk është i vlefshëm.");

  const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  const now = Math.floor(Date.now() / 1000);
  if (payload.iss !== "https://appleid.apple.com") throw new Error("Issuer i Apple id_token nuk përputhet.");
  if (payload.aud !== cfg.clientId) throw new Error("Audience e Apple id_token nuk përputhet.");
  if (!payload.sub) throw new Error("Apple id_token pa sub.");
  if (typeof payload.exp === "number" && payload.exp < now - 60) throw new Error("Apple id_token ka skaduar.");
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

app.get("/api/about", (req, res) => {
  res.json({
    name: "MineChat",
    version: APP_VERSION,
    aiProvider: "openai",
    authProviders: ["google", "apple"]
  });
});

app.post("/auth/logout", (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.get("/auth/google", (req, res) => {
  const cfg = googleConfig(req);
  if (!cfg.configured) return authErrorRedirect(res, "google_not_configured");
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
    if (error) return authErrorRedirect(res, "google_denied");
    const stateData = verifySignedToken(parseCookies(req)[STATE_COOKIE]);
    if (!stateData || stateData.provider !== "google" || !state || !timingSafeEqualStrings(stateData.state, state)) {
      return authErrorRedirect(res, "google_state_mismatch");
    }
    if (!code) return authErrorRedirect(res, "google_failed");
    const cfg = googleConfig(req);
    if (!cfg.configured) return authErrorRedirect(res, "google_not_configured");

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
      const err = new Error(`Google token exchange failed: ${tokenData.error || `HTTP ${tokenRes.status}`}`);
      err.status = tokenRes.status;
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
      name: String(info.name || info.given_name || (email ? email.split("@")[0] : "MineChat user")).slice(0, 120),
      email,
      picture
    };
    setSessionCookie(req, res, session);
    authSuccessRedirect(res, stateData.returnTo || "/");
  } catch (error) {
    logError("GOOGLE_OAUTH", error);
    authErrorRedirect(res, "google_failed");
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
      const err = new Error(`Apple token exchange failed: ${tokenData.error || `HTTP ${tokenRes.status}`}`);
      err.status = tokenRes.status;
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
      name: String(name || "MineChat user").slice(0, 120),
      email,
      picture: ""
    };
    setSessionCookie(req, res, session);
    authSuccessRedirect(res, stateData.returnTo || "/");
  } catch (error) {
    logError("APPLE_OAUTH", error);
    authErrorRedirect(res, "apple_failed");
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
  console.log(`Mine Chat running on http://${HOST}:${PORT}`);
  if (SESSION_SECRET_EPHEMERAL) {
    console.warn("[AUTH] SESSION_SECRET nuk është vendosur; po përdoret një sekret i përkohshëm. Sesionet do të pavlefshëmizohen pas rinisjes së serverit. Vendos SESSION_SECRET në .env / Render Environment Variables.");
  }
});

httpServer.on("error", (error) => {
  console.error(`[SERVER] Nuk u nis serveri në ${HOST}:${PORT}: ${redactSecrets(error?.message || error)}`);
  process.exitCode = 1;
});
