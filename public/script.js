/* =================================================
   BIO CHAT — FRONTEND LOGIC
================================================== */

const BIO_LOGO_SVG =
  '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
  '<defs>' +
  '<linearGradient id="bioLogoBubble" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#124534"/><stop offset=".55" stop-color="#08271c"/><stop offset="1" stop-color="#03110b"/></linearGradient>' +
  '<linearGradient id="bioLogoRim" x1="6" y1="9" x2="58" y2="56" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#87ffd0"/><stop offset=".5" stop-color="#2ee68f"/><stop offset="1" stop-color="#0a9e5c"/></linearGradient>' +
  '<linearGradient id="bioLogoLeafBig" x1="30" y1="39" x2="49" y2="14" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0fae63"/><stop offset=".55" stop-color="#2ee68f"/><stop offset="1" stop-color="#8affca"/></linearGradient>' +
  '<linearGradient id="bioLogoLeafSmall" x1="11" y1="23" x2="30" y2="39" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7dffc4"/><stop offset=".55" stop-color="#32e893"/><stop offset="1" stop-color="#0b9a58"/></linearGradient>' +
  '</defs>' +
  '<path d="M32 5.5c-15 0-27 10.2-27 22.8 0 6.3 3.3 12 8.7 15.9-.2 4.4-1.6 8.3-4.7 11.4 5.2-.5 9.7-2.1 13.3-4.7 3 .8 6.3 1.2 9.7 1.2 15 0 27-10.2 27-22.8S47 5.5 32 5.5Z" fill="url(#bioLogoBubble)" stroke="url(#bioLogoRim)" stroke-width="2.3" stroke-linejoin="round"/>' +
  '<path d="M11.8 23.4C14.4 16.8 20.8 11.9 28.6 10.3" fill="none" stroke="#ffffff" stroke-opacity=".2" stroke-width="1.6" stroke-linecap="round"/>' +
  '<path d="M22.4 43.2c3.1-2.1 5.7-4.9 7.6-8.2" fill="none" stroke="#6dffc0" stroke-width="2.2" stroke-linecap="round"/>' +
  '<path d="M28.8 38.4c.2-10.5 6.4-19.6 18.4-22 0 11-5.8 20.2-17 23.4-.8.2-1.4-.5-1.4-1.4Z" fill="url(#bioLogoLeafBig)"/>' +
  '<path d="M31.4 37.4c4.2-6.4 8.8-12.9 14.8-19" fill="none" stroke="#053d28" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/>' +
  '<path d="M30.6 38.6c-9.8.8-16.9-4.4-18.4-14.8 9.8-.1 17.2 5.2 19.2 13.2.2 1-.1 1.5-.8 1.6Z" fill="url(#bioLogoLeafSmall)"/>' +
  '<path d="M29.6 37.4c-5.3-2.8-10.2-7-14.6-12.2" fill="none" stroke="#053d28" stroke-opacity=".5" stroke-width="1.4" stroke-linecap="round"/>' +
  '</svg>';

const form = document.getElementById("chat-form");
const input = document.getElementById("message");
const messagesBox = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const historyBox = document.getElementById("history");
const sendButton = document.getElementById("send");
const conversation = document.getElementById("conversation");
const themeLabel = document.getElementById("theme-label");
const historySearchWrap = document.getElementById("history-search-wrap");
const historySearchInput = document.getElementById("history-search-input");
const historySearchClear = document.getElementById("history-search-clear");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalCard = document.getElementById("modal-card");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalActions = document.getElementById("modal-actions");
const modalClose = document.getElementById("modal-close");
const attachmentButton = document.getElementById("attach-button");
const attachmentMenu = document.getElementById("attachment-menu");
const micButton = document.getElementById("mic-button");
const imageModeButton = document.getElementById("image-mode-button");
const sendIcon = document.getElementById("send-icon");
const stopIcon = document.getElementById("stop-icon");
const cameraButton = document.getElementById("camera-button");
const galleryButton = document.getElementById("gallery-button");
const galleryInput = document.getElementById("gallery-input");
const pendingImageWrap = document.getElementById("pending-image");
const pendingImagePreview = document.getElementById("pending-image-preview");
const pendingImageName = document.getElementById("pending-image-name");
const pendingImageRemove = document.getElementById("pending-image-remove");
const cameraModal = document.getElementById("camera-modal");
const cameraVideo = document.getElementById("camera-video");
const cameraCanvas = document.getElementById("camera-canvas");
const cameraStatus = document.getElementById("camera-status");
const cameraCapture = document.getElementById("camera-capture");
const cameraClose = document.getElementById("camera-close");
const cameraCancel = document.getElementById("camera-cancel");
const webSearchButton = document.getElementById("web-search-button");
const voiceStatus = document.getElementById("voice-status");
const documentInput = document.getElementById("document-input");
const pendingDocumentWrap = document.getElementById("pending-document");
const pendingDocumentName = document.getElementById("pending-document-name");
const pendingDocumentStatus = document.getElementById("pending-document-status");
const documentProgress = document.getElementById("document-progress");
const pendingDocumentRemove = document.getElementById("pending-document-remove");
const projectsList = document.getElementById("projects-list");
const projectBanner = document.getElementById("project-banner");
const projectBannerName = document.getElementById("project-banner-name");
const projectBannerClear = document.getElementById("project-banner-clear");
const memoryCount = document.getElementById("memory-count");
const memoryNavButton = document.getElementById("memory-nav-button");
const modelSelector = document.getElementById("model-selector");
const toastStack = document.getElementById("toast-stack");
const modeChatButton = document.getElementById("mode-chat-button");
const modeThinkButton = document.getElementById("mode-think-button");
const accountPanel = document.getElementById("account-panel");
const accountActionLabel = document.getElementById("account-action-label");

/* ---------- API CONNECTION (SAME-ORIGIN BY DEFAULT, CONFIGURABLE FOR SPLIT HOSTING) ---------- */

function normalizeApiBase(value) {
  const raw = String(value || "").trim().replace(/\/+$/, "");
  if (!raw) return "";
  try {
    const parsed = new URL(raw, window.location.href);
    if (!/^https?:$/.test(parsed.protocol)) return "";
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return "";
  }
}

// Backend origin. Empty string means "same origin that served this page" (default,
// single web service). For split hosting, set window.MINECHAT_API_BASE in
// config.js (or the minechat-api-base meta tag) to the public Bio Chat backend URL.
// Internal key names are kept unchanged for compatibility with existing deployments.
const API_BASE = (() => {
  const meta = document.querySelector('meta[name="minechat-api-base"]');
  const configured =
    (typeof window.MINECHAT_API_BASE === "string" && window.MINECHAT_API_BASE.trim()) ||
    (meta && meta.content ? meta.content.trim() : "");
  return normalizeApiBase(configured);
})();

const API_IS_CROSS_ORIGIN = (() => {
  if (!API_BASE) return false;
  try {
    return new URL(API_BASE).origin !== window.location.origin;
  } catch {
    return false;
  }
})();

function apiOrigin() {
  if (API_BASE) {
    try {
      return new URL(API_BASE, window.location.href).origin;
    } catch {}
  }
  return window.location.origin;
}

function apiUrl(path) {
  const clean = String(path || "");
  if (!API_BASE || /^https?:\/\//i.test(clean)) return clean;
  return `${API_BASE}${clean.startsWith("/") ? clean : `/${clean}`}`;
}

function backendUnreachableMessage() {
  if (!/^https?:$/.test(window.location.protocol)) {
    return "Faqja është hapur jashtë serverit të Bio Chat (si skedar lokal ose parapamje statike). Hape përmes serverit: http://localhost:3000 (vetëm zhvillim lokal) ose https://biochat-production-f6e0c7ce.up.railway.app në prodhim.";
  }
  if (API_IS_CROSS_ORIGIN) {
    return `Nuk mund të lidhem me serverin e Bio Chat në ${API_BASE}. Kontrollo që backend-i është duke punuar dhe që origjina ${window.location.origin} është lejuar në FRONTEND_ORIGIN të serverit.`;
  }
  return "Nuk mund të lidhem me serverin. Kontrollo lidhjen dhe provo përsëri.";
}

async function apiFetch(path, options = {}) {
  const target = apiUrl(path);
  let requestOptions = options;
  if (/^https?:\/\//i.test(target)) {
    try {
      if (new URL(target).origin !== window.location.origin && !("credentials" in options)) {
        requestOptions = { ...options, credentials: "include" };
      }
    } catch {}
  }
  try {
    return await fetch(target, requestOptions);
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    console.error(`[Bio Chat] Kërkesa dështoi: ${target}`, error);
    const wrapped = new Error(backendUnreachableMessage());
    wrapped.isNetworkError = true;
    wrapped.cause = error;
    wrapped.apiTarget = target;
    throw wrapped;
  }
}

/* ---------- STORAGE (SCOPED PER ACCOUNT / GUEST) ---------- */

let dataScope = "";

function scopedKey(base) {
  return dataScope ? `minechat_u_${dataScope}_${base}` : base;
}

function readStorage(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(scopedKey(key)) || "null");
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function scopedGet(key) {
  try {
    return localStorage.getItem(scopedKey(key));
  } catch {
    return null;
  }
}

function scopedSet(key, value) {
  localStorage.setItem(scopedKey(key), value);
}

function scopedRemove(key) {
  try {
    localStorage.removeItem(scopedKey(key));
  } catch {}
}

function normalizeConversations(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((chat) => chat && typeof chat === "object" && Array.isArray(chat.messages));
}

function normalizeProjects(value) {
  if (!Array.isArray(value)) return [];
  const list = value.filter((project) => project && typeof project.name === "string" && project.name.trim());
  list.forEach((project) => {
    if (!project.id) project.id = `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    project.name = project.name.trim().slice(0, 60);
  });
  return list;
}

function normalizeMemories(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === "string" && item.trim())
    .map((item) => item.trim().slice(0, 500))
    .slice(0, 20);
}

function normalizeImageHistory(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => item && typeof item.url === "string" && item.url).slice(0, 12);
}

function normalizeProfile(value) {
  const source = value && typeof value === "object" ? value : {};
  const avatar = typeof source.avatar === "string" && /^data:image\/(png|jpeg|webp);base64,/i.test(source.avatar) && source.avatar.length < 400000
    ? source.avatar
    : "";
  return {
    name: typeof source.name === "string" ? source.name.trim().slice(0, 60) : "",
    avatar
  };
}

let conversations = [];
let projects = [];
let memories = [];
let imageHistory = [];
let currentChat = null;
let busy = false;
let historyFilter = "";
let recognition = null;
let listening = false;
let imageMode = false;
let webSearchEnabled = false;
let memoryEnabled = false;
let activeProjectId = null;
let availableModels = [];
let modelConfig = null;
let modelsLoadError = "";
let activeController = null;
let activeTimeoutId = null;
let activeTimedOut = false;
const CHAT_REQUEST_TIMEOUT_MS = 150000;
const IMAGE_REQUEST_TIMEOUT_MS = 210000;
const STUDIO_REQUEST_TIMEOUT_MS = 210000;
let pendingImage = null; // { dataUrl, mime, name }
let pendingDocument = null; // { name, text, chars, truncated }
let documentLoading = false;
let documentRequestId = 0;
let pendingDocumentLabel = "";
let documentStatusText = "";
let documentError = false;
let cameraStream = null;
let speakingButton = null;
let speechToken = 0;
let modalCleanup = null;
let studio = null;
let projectModalState = { editingId: null, confirmDeleteId: null };
let storageWarned = false;

let customInstructions = "";
let responseStyle = "balanced";
let profile = { name: "", avatar: "" };
let authSession = { user: null, providers: null, version: "2.0.0", loaded: false };
let prefs = loadGeneralPrefs();
let settingsPanelRefresh = null;

function tr(text) {
  return window.BioI18n && typeof window.BioI18n.t === "function" ? window.BioI18n.t(text) : text;
}

function loadGeneralPrefs() {
  const read = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };
  const fontSize = read("minechat_font_size", "md");
  const defaultModel = read("minechat_default_model", "auto");
  const storedUiLanguage = read("minechat_ui_language", "sq");
  const uiLanguage = window.BioI18n && window.BioI18n.isSupported(storedUiLanguage) ? storedUiLanguage : "sq";
  return {
    uiLanguage,
    fontSize: ["sm", "md", "lg"].includes(fontSize) ? fontSize : "md",
    animatedBg: read("minechat_animated_bg", "on") !== "off",
    notifications: read("minechat_notifications", "off") === "on",
    defaultModel: ["auto", "fast", "thinking", "pro"].includes(defaultModel) ? defaultModel : "auto"
  };
}

function loadScopedData() {
  conversations = normalizeConversations(readStorage("minechat_chats", []));
  projects = normalizeProjects(readStorage("minechat_projects", []));
  memories = normalizeMemories(readStorage("minechat_memory", []));
  imageHistory = normalizeImageHistory(readStorage("minechat_image_history", []));
  memoryEnabled = scopedGet("minechat_memory_enabled") === "on";
  webSearchEnabled = localStorage.getItem("minechat_web_search") === "on";
  customInstructions = String(scopedGet("minechat_custom_instructions") || "").slice(0, 2000);
  const storedStyle = scopedGet("minechat_response_style");
  responseStyle = ["balanced", "concise", "detailed"].includes(storedStyle) ? storedStyle : "balanced";
  profile = normalizeProfile(readStorage("minechat_profile", {}));
  activeProjectId = null;
}

loadScopedData();

/* ---------- TOASTS ---------- */

function showToast(message, type = "info", timeout = 2800) {
  if (!toastStack || !message) return;
  while (toastStack.children.length >= 3) toastStack.firstElementChild.remove();
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  toast.textContent = message;
  toastStack.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 260);
  }, timeout);
}

/* ---------- STORAGE WRITERS ---------- */

function saveChats() {
  try {
    scopedSet("minechat_chats", JSON.stringify(conversations));
    storageWarned = false;
    return true;
  } catch (error) {
    try {
      // Text-only fallback: if generated image data URLs filled localStorage,
      // persist the conversation text without the huge image payloads instead
      // of losing the entire chat history. Live UI keeps showing the images.
      const compact = conversations.map((chat) => ({
        ...chat,
        messages: (chat.messages || []).map((message) => {
          if (message && typeof message.imageUrl === "string" && /^data:/i.test(message.imageUrl)) {
            return { ...message, imageUrl: "", imageOmitted: true };
          }
          return message;
        })
      }));
      scopedSet("minechat_chats", JSON.stringify(compact));
      console.error("LocalStorage error (saved text-only chat history):", error.message);
      if (!storageWarned) {
        storageWarned = true;
        showToast("Imazhet e gjeneruara janë shumë të mëdha për ruajtje lokale; biseda u ruajt pa imazhe.", "info", 4500);
      }
      return true;
    } catch (fallbackError) {
      console.error("LocalStorage error:", fallbackError.message);
      if (!storageWarned) {
        storageWarned = true;
        showToast("Hapësira e ruajtjes lokale është plot. Biseda e fundit mund të mos ruhet pas rifreskimit.", "error", 4500);
      }
      return false;
    }
  }
}

function saveProjects() {
  try {
    scopedSet("minechat_projects", JSON.stringify(projects));
    return true;
  } catch (error) {
    console.error("Projects storage error:", error.message);
    showToast("Projektet nuk mund të ruhen në këtë pajisje.", "error");
    return false;
  }
}

function saveMemories() {
  try {
    scopedSet("minechat_memory", JSON.stringify(memories));
    scopedSet("minechat_memory_enabled", memoryEnabled ? "on" : "off");
    return true;
  } catch (error) {
    console.error("Memory storage error:", error.message);
    return false;
  }
}

function saveImageHistory() {
  try {
    scopedSet("minechat_image_history", JSON.stringify(imageHistory.slice(0, 12)));
    return true;
  } catch {
    return false;
  }
}

function projectName(id) {
  return projects.find((project) => project.id === id)?.name || "";
}

/* ---------- HELPERS ---------- */

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Skedari nuk mund të lexohej."));
    reader.readAsDataURL(file);
  });
}

function sanitizeFilename(name, fallback = "biochat") {
  const clean = String(name || fallback)
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return clean || fallback;
}

function downloadTextFile(filename, text, mime = "text/plain") {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/* ---------- COMPOSER STATE ---------- */

function syncThemeLabel() {
  if (!themeLabel) return;
  themeLabel.textContent = document.body.classList.contains("light") ? "Light mode" : "Dark mode";
}

function syncSendState() {
  const hasText = !!input.value.trim();
  const hasAttachment = !!pendingImage || !!pendingDocument;
  sendButton.disabled = busy ? false : documentLoading || !(hasText || hasAttachment);
  sendButton.classList.toggle("stop-mode", busy);
  sendButton.setAttribute("aria-label", busy ? "Ndalo" : "Dërgo");
  sendButton.title = busy ? "Ndalo" : "Dërgo";
  if (sendIcon) sendIcon.style.display = busy ? "none" : "";
  if (stopIcon) stopIcon.style.display = busy ? "" : "none";
  input.readOnly = busy;
  if (micButton) micButton.disabled = busy;
  if (attachmentButton) attachmentButton.disabled = busy;
  if (imageModeButton) imageModeButton.disabled = busy;
  if (cameraButton) cameraButton.disabled = busy;
  if (galleryButton) galleryButton.disabled = busy;
  if (pendingImageRemove) pendingImageRemove.disabled = busy;
  if (pendingDocumentRemove) pendingDocumentRemove.disabled = busy;
  if (modeChatButton) modeChatButton.disabled = busy;
  if (modeThinkButton) modeThinkButton.disabled = busy;
  syncWebSearchButton();
}

function setImageMode(next) {
  imageMode = !!next;
  imageModeButton.classList.toggle("active", imageMode);
  imageModeButton.setAttribute("aria-pressed", String(imageMode));
  input.placeholder = imageMode ? "Përshkruaj imazhin që dëshiron..." : "Pyet çfarë të duash...";
  syncSendState();
}

function resizeInput() {
  const maxHeight = window.innerWidth <= 780 ? 132 : 180;
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, maxHeight)}px`;
}

function syncViewportHeight() {
  const viewport = window.visualViewport;
  const height = viewport ? viewport.height : window.innerHeight;
  if (height > 0) {
    document.documentElement.style.setProperty("--app-height", `${Math.round(height)}px`);
  }
  return height > 0 ? height : window.innerHeight;
}

function clearInput() {
  input.value = "";
  resizeInput();
  syncSendState();
}

function insertIntoInput(text) {
  if (!text) return;
  const value = input.value;
  const needsBreak = value.length > 0 && !value.endsWith("\n");
  input.value = `${value}${needsBreak ? "\n" : ""}${text}`;
  resizeInput();
  syncSendState();
  input.focus();
}

/* ---------- MARKDOWN ---------- */

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function safeUrl(url) {
  const value = String(url || "").trim();
  if (/^(https?:|mailto:|\/|#)/i.test(value)) return value;
  return "#";
}

function inlineMarkdown(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) =>
      `<a href="${safeUrl(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
}

const JS_KEYWORDS = "const let var function return if else for while class new async await import export from try catch finally throw typeof instanceof switch case break continue default extends super this null undefined true false";
const PY_KEYWORDS = "def class return if elif else for while import from as try except finally raise with lambda yield async await pass break continue global nonlocal None True False and or not in is";
const C_KEYWORDS = "int char float double void long short unsigned signed struct enum typedef static const return if else for while do switch case break continue sizeof";
const JAVA_KEYWORDS = "public private protected class interface extends implements static final void int long double float boolean char String new return if else for while try catch finally throw throws import package";

const CODE_KEYWORDS = {
  javascript: JS_KEYWORDS,
  js: JS_KEYWORDS,
  typescript: `${JS_KEYWORDS} interface type enum implements public private protected readonly`,
  ts: `${JS_KEYWORDS} interface type enum implements public private protected readonly`,
  python: PY_KEYWORDS,
  py: PY_KEYWORDS,
  java: JAVA_KEYWORDS,
  csharp: "public private protected class interface struct static readonly void int long double float bool char string var new return if else for foreach while try catch finally throw using namespace",
  cs: "public private protected class interface struct static readonly void int long double float bool char string var new return if else for foreach while try catch finally throw using namespace",
  c: C_KEYWORDS,
  cpp: `${C_KEYWORDS} class public private protected virtual template namespace using new delete nullptr auto bool true false`,
  "c++": `${C_KEYWORDS} class public private protected virtual template namespace using new delete nullptr auto bool true false`,
  css: "important media supports keyframes from to",
  json: "true false null",
  sql: "SELECT FROM WHERE INSERT INTO UPDATE DELETE CREATE TABLE ALTER DROP JOIN LEFT RIGHT INNER OUTER ON GROUP BY ORDER LIMIT OFFSET AND OR NOT NULL PRIMARY KEY FOREIGN REFERENCES",
  bash: "if then else fi for while do done case esac function echo export cd ls grep sed awk",
  sh: "if then else fi for while do done case esac function echo export cd ls grep sed awk",
  php: "function class public private protected static return if else elseif foreach for while try catch finally throw new echo namespace use",
  go: "package import func return if else for range switch case break continue defer go chan interface struct type var const nil true false",
  rust: "fn let mut pub use mod struct enum impl trait return if else match for while loop break continue async await move ref self Self true false",
  ruby: "def class module end return if elsif else unless while until do begin rescue ensure raise yield self nil true false",
  rb: "def class module end return if elsif else unless while until do begin rescue ensure raise yield self nil true false"
};

function highlightCode(code, lang) {
  const language = String(lang || "").toLowerCase();
  const keywordList = CODE_KEYWORDS[language];
  if (!keywordList) return escapeHtml(code);

  const keywords = keywordList.split(/\s+/).filter(Boolean).join("|");
  const hashComment = ["python", "py", "bash", "sh", "ruby", "rb"].includes(language);
  const commentPattern = hashComment ? "(?:#[^\\n]*)" : "(?:\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)";
  const pattern = new RegExp(
    "(" + commentPattern + "|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'|`(?:\\\\.|[^`\\\\])*`|\\b\\d+(?:\\.\\d+)?\\b|\\b(?:" + keywords + ")\\b)",
    "g"
  );

  let result = "";
  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(code)) !== null) {
    result += escapeHtml(code.slice(lastIndex, match.index));
    const token = match[0];
    let className = "tok-keyword";
    if (token.startsWith("//") || token.startsWith("/*") || token.startsWith("#")) className = "tok-comment";
    else if (token.startsWith('"') || token.startsWith("'") || token.startsWith("`")) className = "tok-string";
    else if (/^\d/.test(token)) className = "tok-number";
    result += `<span class="${className}">${escapeHtml(token)}</span>`;
    lastIndex = match.index + token.length;
  }
  result += escapeHtml(code.slice(lastIndex));
  return result;
}

function renderMarkdown(text) {
  const source = String(text || "");
  const codeBlocks = [];

  const withPlaceholders = source.replace(/```([\w+#-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const token = `\u0000CODE${codeBlocks.length}\u0000`;
    const language = String(lang || "text").toLowerCase().replace(/[^a-z0-9+#-]/g, "") || "text";
    const highlighted = highlightCode(code.trim(), language);
    codeBlocks.push(
      `<div class="code-block"><div class="code-head"><span>${escapeHtml(language)}</span><button type="button" class="code-copy" aria-label="Kopjo kodin">Kopjo</button></div><pre><code class="language-${escapeHtml(language)}">${highlighted}</code></pre></div>`
    );
    return token;
  });

  const lines = withPlaceholders.split("\n");
  const html = [];
  let listType = null;
  let inQuote = false;
  let paragraph = [];

  function closeParagraph() {
    if (paragraph.length) {
      html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
  }

  function closeList() {
    if (listType) {
      html.push(`</${listType}>`);
      listType = null;
    }
  }

  function closeQuote() {
    if (inQuote) {
      html.push("</blockquote>");
      inQuote = false;
    }
  }

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    const codeMatch = line.match(/^\u0000CODE(\d+)\u0000$/);

    if (codeMatch) {
      closeParagraph();
      closeList();
      closeQuote();
      html.push(codeBlocks[Number(codeMatch[1])]);
      return;
    }

    if (!line) {
      closeParagraph();
      closeList();
      closeQuote();
      return;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      closeParagraph();
      closeList();
      closeQuote();
      const level = heading[1].length;
      html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      return;
    }

    const unordered = line.match(/^[-*+]\s+(.*)$/);
    const ordered = line.match(/^\d+\.\s+(.*)$/);
    if (unordered || ordered) {
      closeParagraph();
      closeQuote();
      const nextType = unordered ? "ul" : "ol";
      if (listType !== nextType) {
        closeList();
        html.push(`<${nextType}>`);
        listType = nextType;
      }
      html.push(`<li>${inlineMarkdown((unordered || ordered)[1])}</li>`);
      return;
    }

    if (line.startsWith(">")) {
      closeParagraph();
      closeList();
      if (!inQuote) {
        html.push("<blockquote>");
        inQuote = true;
      }
      html.push(inlineMarkdown(line.replace(/^>\s?/, "")));
      return;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      closeParagraph();
      closeList();
      closeQuote();
      html.push("<hr>");
      return;
    }

    closeList();
    closeQuote();
    paragraph.push(line);
  });

  closeParagraph();
  closeList();
  closeQuote();

  return html.join("\n");
}


/* ---------- HISTORY ---------- */

function getVisibleConversations() {
  const needle = historyFilter.trim().toLowerCase();
  let list = conversations;
  if (activeProjectId) {
    list = list.filter((chat) => (chat.projectId || null) === activeProjectId);
  }
  if (!needle) return list;

  return list.filter((chat) =>
    String(chat.title || "").toLowerCase().includes(needle) ||
    chat.messages.some((m) => String(m?.content || "").toLowerCase().includes(needle))
  );
}

function closeChatMenus(except = null) {
  document.querySelectorAll(".history-menu.open").forEach((menu) => {
    if (menu !== except) menu.classList.remove("open");
  });
}

function toggleChatMenu(id, button) {
  const menu = button.closest(".history-item").querySelector(".history-menu");
  const willOpen = !menu.classList.contains("open");
  closeChatMenus();
  if (willOpen) menu.classList.add("open");
}

function renderHistory() {
  historyBox.innerHTML = "";
  const visible = getVisibleConversations();

  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = historyFilter.trim()
      ? "Nuk u gjetën biseda."
      : activeProjectId
        ? "Ky projekt nuk ka biseda ende. Shkruaj një mesazh të ri për ta nisur këtu."
        : "Nuk ka biseda ende.";
    historyBox.appendChild(empty);
    return;
  }

  visible.forEach((chat) => {
    const item = document.createElement("div");
    item.className = "history-item";
    const project = projectName(chat.projectId);
    item.title = project ? `${chat.title || "Bisedë"} • ${project}` : (chat.title || "Bisedë");
    if (chat.id === currentChat) item.classList.add("active");

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "history-open";
    openButton.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.2-4A8 8 0 1 1 21 12Z"/></svg>';

    const title = document.createElement("span");
    title.className = "history-title";
    title.textContent = chat.title || "Bisedë";
    openButton.appendChild(title);
    openButton.onclick = () => openChat(chat.id);

    const moreButton = document.createElement("button");
    moreButton.type = "button";
    moreButton.className = "history-more";
    moreButton.title = "Opsione";
    moreButton.setAttribute("aria-label", "Opsione për bisedën");
    moreButton.innerHTML =
      '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>';
    moreButton.onclick = (event) => {
      event.stopPropagation();
      toggleChatMenu(chat.id, moreButton);
    };

    const menu = document.createElement("div");
    menu.className = "history-menu";

    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></svg><span>Riemërto</span>';
    renameButton.onclick = (event) => {
      event.stopPropagation();
      menu.classList.remove("open");
      renameChat(chat.id, item);
    };

    const moveButton = document.createElement("button");
    moveButton.type = "button";
    moveButton.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M9 13h6m-3-3 3 3-3 3"/></svg><span>Zhvendos në projekt</span>';
    moveButton.onclick = (event) => {
      event.stopPropagation();
      menu.classList.remove("open");
      openMoveToProject(chat.id);
    };

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "danger";
    deleteButton.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"/></svg><span>Fshij</span>';
    deleteButton.onclick = (event) => {
      event.stopPropagation();
      menu.classList.remove("open");
      confirmDeleteChat(chat.id);
    };

    menu.append(renameButton, moveButton, deleteButton);
    item.append(openButton, moreButton, menu);
    historyBox.appendChild(item);
  });
}

function renameChat(id, item) {
  if (busy) return;

  const chat = conversations.find((c) => c.id === id);
  if (!chat) return;

  const title = item.querySelector(".history-title");
  if (!title) return;

  const oldTitle = title.textContent || "";
  const renameInput = document.createElement("input");
  renameInput.type = "text";
  renameInput.className = "history-rename-input";
  renameInput.value = oldTitle;
  renameInput.maxLength = 80;
  renameInput.setAttribute("aria-label", "Emri i bisedës");
  title.replaceWith(renameInput);
  renameInput.focus();
  renameInput.select();

  let done = false;
  function commit(save) {
    if (done) return;
    done = true;
    const nextTitle = renameInput.value.trim();
    if (save && nextTitle) chat.title = nextTitle;
    saveChats();
    renderHistory();
  }

  renameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit(true);
    } else if (event.key === "Escape") {
      event.preventDefault();
      commit(false);
    }
  });
  renameInput.addEventListener("blur", () => commit(true));
}

function confirmDeleteChat(id) {
  if (busy) return;

  const chat = conversations.find((c) => c.id === id);
  if (!chat) return;

  openModal({
    title: "Fshij bisedën?",
    content: `Biseda "${chat.title || "Bisedë"}" do të fshihet përgjithmonë nga kjo pajisje.`,
    actions: [
      { label: "Anulo", onClick: closeModal },
      {
        label: "Fshij",
        className: "danger",
        onClick: () => {
          closeModal();
          deleteChat(id);
        }
      }
    ]
  });
}

function deleteChat(id) {
  if (busy) return;

  conversations = conversations.filter((c) => c.id !== id);
  if (currentChat === id) {
    stopSpeaking();
    currentChat = null;
    messagesBox.innerHTML = "";
    welcome.style.display = "block";
    clearPendingImage();
    clearPendingDocument();
  }

  saveChats();
  renderHistory();
  renderProjects();
}

/* ---------- MESSAGES ---------- */

function scrollToBottom(force = false) {
  const nearBottom =
    conversation.scrollHeight - conversation.scrollTop - conversation.clientHeight < 180;
  if (force || nearBottom) {
    conversation.scrollTop = conversation.scrollHeight;
  }
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below.
  }

  try {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.cssText = "position:fixed;top:-9999px;left:-9999px;opacity:0";
    document.body.appendChild(helper);
    helper.select();
    const ok = document.execCommand("copy");
    helper.remove();
    return ok;
  } catch {
    return false;
  }
}

function isErrorMessage(message) {
  return (
    message?.role === "assistant" &&
    (message.error === true ||
      (typeof message.content === "string" && message.content.startsWith("Gabim:")))
  );
}

function createActionButton({ label, iconSvg, title, onClick, className = "", ariaLabel }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `copy-button${className ? ` ${className}` : ""}`;
  button.title = title || label;
  button.setAttribute("aria-label", ariaLabel || title || label);
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = iconSvg;
  const text = document.createElement("span");
  text.textContent = label;
  button.append(icon, text);
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    onClick(button, text);
  });
  return button;
}

const ICONS = {
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
  regenerate: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/>',
  speak: '<path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 21h14"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>'
};

function createCopyButton(getText) {
  return createActionButton({
    label: "Kopjo",
    iconSvg: ICONS.copy,
    title: "Kopjo mesazhin",
    onClick: async (button, label) => {
      const ok = await copyText(getText());
      label.textContent = ok ? "Kopjuar" : "Dështoi";
      button.classList.toggle("copied", ok);
      setTimeout(() => {
        label.textContent = "Kopjo";
        button.classList.remove("copied");
      }, 1400);
    }
  });
}

function createSourcesBlock(sources) {
  if (!Array.isArray(sources) || !sources.length) return null;
  const box = document.createElement("div");
  box.className = "sources";
  const title = document.createElement("div");
  title.className = "sources-title";
  title.textContent = "Burimet";
  box.appendChild(title);

  const list = document.createElement("ol");
  list.className = "sources-list";
  sources.forEach((source) => {
    const url = safeUrl(source?.url || "");
    if (url === "#") return;
    const li = document.createElement("li");
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const name = document.createElement("span");
    name.className = "source-title";
    name.textContent = source.title || url;
    const domain = document.createElement("span");
    domain.className = "source-domain";
    domain.textContent = getHostname(url) || "burim";
    link.append(name, domain);
    li.appendChild(link);
    list.appendChild(li);
  });
  if (!list.children.length) return null;
  box.appendChild(list);
  return box;
}

function appendDocumentNote(container, documentName) {
  if (!documentName) return;
  const note = document.createElement("div");
  note.className = "message-note";
  note.textContent = `📄 ${documentName}`;
  container.appendChild(note);
}

function addMessage(role, content, options = {}) {
  const row = document.createElement("div");
  row.className = `message ${role}${options.error ? " error" : ""}${options.loading ? " loading" : ""}`;
  if (options.stopped) row.classList.add("stopped");

  const shell = document.createElement("div");
  shell.className = "message-shell";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  if (options.loading) {
    const loading = document.createElement("div");
    loading.className = "loading-indicator";
    loading.setAttribute("role", "status");
    loading.setAttribute("aria-label", options.loadingText || "Duke menduar...");
    const dot = document.createElement("span");
    dot.className = "thinking-dot";
    dot.setAttribute("aria-hidden", "true");
    loading.appendChild(dot);
    bubble.appendChild(loading);
  } else if (options.imageUrl) {
    const wrap = document.createElement("div");
    wrap.className = "generated-image-wrap";
    const img = document.createElement("img");
    img.src = options.imageUrl;
    img.alt = content || "Imazh i gjeneruar";
    img.className = "generated-image";
    img.loading = "lazy";
    wrap.appendChild(img);
    const loadError = document.createElement("div");
    loadError.className = "image-caption image-load-error";
    loadError.setAttribute("role", "alert");
    loadError.hidden = true;
    loadError.textContent = "Imazhi nuk mund të shfaqet. Provo ta rigjenerosh ose hape në Image Studio.";
    img.addEventListener("error", () => {
      img.hidden = true;
      loadError.hidden = false;
    });
    if (content) {
      const cap = document.createElement("div");
      cap.className = "image-caption";
      cap.textContent = content;
      wrap.appendChild(cap);
    }
    wrap.appendChild(loadError);
    bubble.appendChild(wrap);
    appendDocumentNote(bubble, options.documentName);
  } else if (options.imageOmitted) {
    const wrap = document.createElement("div");
    wrap.className = "generated-image-wrap";
    const cap = document.createElement("div");
    cap.className = "image-caption";
    cap.textContent = content || "Imazh i gjeneruar";
    const note = document.createElement("div");
    note.className = "image-caption image-load-error";
    note.textContent = "Imazhi i gjeneruar nuk u ruajt në historikun lokal për shkak të hapësirës. Gjeneroje përsëri për ta shkarkuar.";
    wrap.append(cap, note);
    bubble.appendChild(wrap);
    appendDocumentNote(bubble, options.documentName);
  } else if (role === "user") {
    const text = content || "";
    if (options.userImageUrl || options.userImageNote) {
      const wrap = document.createElement("div");
      wrap.className = "user-image-wrap";
      if (options.userImageUrl) {
        const img = document.createElement("img");
        img.src = options.userImageUrl;
        img.alt = "Imazhi i dërguar";
        img.className = "user-image";
        wrap.appendChild(img);
      } else {
        const note = document.createElement("div");
        note.className = "image-caption";
        note.textContent = `📷 ${options.userImageNote} (imazhi nuk ruhet në historik lokal)`;
        wrap.appendChild(note);
      }
      if (text) {
        const textEl = document.createElement("div");
        textEl.className = "user-image-text";
        textEl.textContent = text;
        wrap.appendChild(textEl);
      }
      appendDocumentNote(wrap, options.documentName);
      bubble.appendChild(wrap);
    } else {
      bubble.textContent = text;
      appendDocumentNote(bubble, options.documentName);
    }
  } else if (!options.error && !options.plain) {
    const markdown = document.createElement("div");
    markdown.className = "md-content";
    markdown.innerHTML = renderMarkdown(content);
    bubble.appendChild(markdown);
    const sources = createSourcesBlock(options.sources);
    if (sources) bubble.appendChild(sources);
  } else {
    bubble.textContent = content;
  }

  const actions = document.createElement("div");
  actions.className = "message-actions";
  if (!options.loading) {
    actions.appendChild(createCopyButton(() => options.imageUrl || content));

    if (role === "assistant" && !options.error && !options.imageUrl && !options.stopped && typeof content === "string" && content.trim()) {
      actions.appendChild(
        createActionButton({
          label: "Dëgjo",
          iconSvg: ICONS.speak,
          title: "Lexo me zë",
          ariaLabel: "Lexo me zë",
          onClick: (button) => speakText(content, button)
        })
      );
    }

    if (options.canRegenerate) {
      actions.appendChild(
        createActionButton({
          label: "Rigjenero",
          iconSvg: ICONS.regenerate,
          title: "Rigjenero përgjigjen",
          ariaLabel: "Rigjenero përgjigjen",
          onClick: () => regenerateResponse()
        })
      );
    }

    if (options.imageUrl) {
      const baseName = sanitizeFilename(options.imagePrompt || "biochat-image");
      actions.appendChild(
        createActionButton({
          label: "Shkarko",
          iconSvg: ICONS.download,
          title: "Shkarko imazhin",
          ariaLabel: "Shkarko imazhin",
          onClick: () => downloadImage(options.imageUrl, `${baseName}.png`)
        })
      );
      actions.appendChild(
        createActionButton({
          label: "Studio",
          iconSvg: ICONS.image,
          title: "Hap në Image Studio",
          ariaLabel: "Hap në Image Studio",
          onClick: () => openImageStudio(options.imagePrompt || content.replace(/^Imazh i gjeneruar:\s*/i, ""))
        })
      );
    }
  }

  if (actions.childElementCount) {
    shell.append(bubble, actions);
  } else {
    shell.append(bubble);
  }
  row.appendChild(shell);
  messagesBox.appendChild(row);
  scrollToBottom(options.forceScroll !== false);
  return row;
}

function appendMessageElement(message, chat, index, extra = {}) {
  const role = message.role === "assistant" ? "assistant" : "user";
  const imageUrl = typeof message.imageUrl === "string" ? message.imageUrl : "";
  const imageAttached = !!message.imageAttached && !imageUrl;
  const isLastAssistant =
    role === "assistant" &&
    index === chat.messages.length - 1 &&
    chat.messages.slice(0, index).some((m) => m.role === "user");

  return addMessage(role, message.content, {
    error: isErrorMessage(message),
    stopped: message.stopped === true,
    plain: role === "user",
    imageUrl,
    imageOmitted: message.imageOmitted === true,
    imagePrompt: message.imagePrompt || "",
    userImageUrl: extra.liveUserImageUrl || "",
    userImageNote: imageAttached ? (message.imageName || "Imazh i dërguar") : "",
    documentName: message.documentAttached ? (message.documentName || "dokument") : "",
    sources: Array.isArray(message.sources) ? message.sources : [],
    canRegenerate: isLastAssistant,
    forceScroll: extra.forceScroll !== false
  });
}

function renderCurrentChat() {
  const chat = getCurrentChat();
  messagesBox.innerHTML = "";
  if (!chat || !chat.messages.length) {
    welcome.style.display = "block";
    return;
  }
  welcome.style.display = "none";
  chat.messages.forEach((message, index) => {
    if (!message || typeof message.content !== "string") return;
    appendMessageElement(message, chat, index, { forceScroll: false });
  });
  scrollToBottom(true);
}

function appendLoadingRow(text) {
  welcome.style.display = "none";
  return addMessage("assistant", "", { loading: true, loadingText: text });
}


/* ---------- CHAT ACTIONS ---------- */

function newChat() {
  if (busy) return;

  if (window.innerWidth <= 780) closeSidebar();
  closeChatMenus();
  closeAttachmentMenu();
  stopSpeaking();
  if (prefs.defaultModel !== "auto") setModel(prefs.defaultModel, { silent: true, keepModal: true });
  currentChat = null;
  messagesBox.innerHTML = "";
  welcome.style.display = "block";
  clearInput();
  clearPendingImage();
  clearPendingDocument();
  input.focus();
  renderHistory();
  scrollToBottom(true);
}

function openChat(id) {
  if (busy) return;

  if (window.innerWidth <= 780) closeSidebar();
  closeChatMenus();
  closeAttachmentMenu();
  const chat = conversations.find((c) => c.id === id);
  if (!chat) return;

  stopSpeaking();
  stopListening();
  clearInput();
  clearPendingImage();
  clearPendingDocument();
  currentChat = id;
  renderCurrentChat();
  renderHistory();
}

function getCurrentChat() {
  return conversations.find((c) => c.id === currentChat) || null;
}

function createChat(firstMessage) {
  const titleSource = String(firstMessage || "").replace(/\s+/g, " ").trim();
  const chat = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: titleSource.slice(0, 42) || "Bisedë e re",
    messages: [],
    projectId: activeProjectId || null
  };

  conversations.unshift(chat);
  currentChat = chat.id;
  saveChats();
  renderHistory();
  renderProjects();
  return chat;
}

function selectedModelInfo() {
  const id = modelSelector.value;
  return availableModels.find((model) => model.id === id) || null;
}

function precheckChatConfig(mode) {
  if (!modelConfig) return modelsLoadError || "";
  const info = availableModels.find((model) => model.id === mode);
  if (mode && info?.configured) return "";
  return (
    info?.reason ||
    availableModels.find((model) => model.reason)?.reason ||
    "Asnjë model nuk është i konfiguruar. Vendos OPENAI_API_KEY dhe modelet (FAST_MODEL, THINKING_MODEL, PRO_MODEL ose OPENAI_MODEL) në .env lokalisht ose te Variables në Railway."
  );
}

function precheckImageConfig() {
  if (!modelConfig) return modelsLoadError || "";
  if (modelConfig.image && !modelConfig.image.configured) {
    return modelConfig.image.reason || "Mungon OPENAI_API_KEY. Vendos çelësin real në .env (lokalisht) ose te Variables në Railway.";
  }
  return "";
}

function friendlyError(error) {
  if (error?.isNetworkError) return error.message || backendUnreachableMessage();
  if (error?.name === "TypeError") {
    const detail = String(error?.message || "");
    console.error("[Bio Chat] Gabim TypeError:", error);
    if (/fetch|network|load failed/i.test(detail)) return backendUnreachableMessage();
    return detail || backendUnreachableMessage();
  }
  return error?.message || "Gabim i panjohur.";
}

function stopGeneration() {
  if (activeController) {
    try { activeController.abort(); } catch {}
  }
}

function armRequestTimeout(timeoutMs) {
  disarmRequestTimeout();
  activeTimedOut = false;
  activeTimeoutId = setTimeout(() => {
    activeTimedOut = true;
    if (activeController) {
      try { activeController.abort(); } catch {}
    }
  }, timeoutMs);
}

function disarmRequestTimeout() {
  if (activeTimeoutId) {
    clearTimeout(activeTimeoutId);
    activeTimeoutId = null;
  }
}

function timeoutMessage() {
  return "Kërkesa zgjati shumë dhe u ndërpre. Provo përsëri.";
}

async function requestAssistantReply(chat, options = {}) {
  if (!chat) return;
  busy = true;
  syncSendState();
  const loadingRow = appendLoadingRow(options.loadingText || "Duke menduar...");
  activeController = new AbortController();
  armRequestTimeout(CHAT_REQUEST_TIMEOUT_MS);

  try {
    // /api/models may have failed transiently (e.g. server cold start). Retry once
    // before sending so the request is not fired blind against an unknown state.
    if (!modelConfig) await loadModels();
    const mode = modelSelector.value;
    const precheck = precheckChatConfig(mode);
    if (precheck) throw new Error(precheck);

    // Send the real conversation history, excluding local error/stop notices and
    // image-placeholder notes that are not actual assistant answers.
    const historyForApi = chat.messages
      .filter((m) => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string" && m.content.trim())
      .filter((m) => !(m.role === "assistant" && (m.error === true || m.stopped === true || m.imageOmitted === true)))
      .map((m) => ({ role: m.role, content: m.content }));
    if (!historyForApi.length) throw new Error("Mesazhi mungon.");

    const payload = {
      messages: historyForApi,
      mode,
      // AI always auto-detects the language of the latest user message.
      language: "auto",
      responseStyle
    };
    if (customInstructions.trim()) payload.customInstructions = customInstructions.trim();
    if (options.image) {
      payload.image = { dataUrl: options.image.dataUrl, mime: options.image.mime, name: options.image.name };
    }
    if (options.document) {
      payload.document = { name: options.document.name, text: options.document.text };
    }
    if (memoryEnabled && memories.length) {
      payload.memory = memories.slice(0, 20);
    }
    const selected = selectedModelInfo();
    const webActive = webSearchEnabled && (modelConfig ? selected?.webSearch === true : true);
    if (webActive) payload.webSearch = true;

    const response = await apiFetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: activeController.signal,
      body: JSON.stringify(payload)
    });

    let data = {};
    try {
      data = await response.json();
    } catch {
      throw new Error("Serveri nuk ktheu përgjigje të vlefshme.");
    }

    if (!response.ok) {
      throw new Error(data.error || `Gabim serveri (${response.status}).`);
    }
    if (typeof data.reply !== "string" || !data.reply.trim()) {
      throw new Error("Përgjigja e AI ishte bosh.");
    }

    loadingRow.remove();
    const message = { role: "assistant", content: data.reply };
    if (Array.isArray(data.sources) && data.sources.length) {
      message.sources = data.sources
        .filter((source) => source && typeof source.url === "string" && safeUrl(source.url) !== "#")
        .map((source) => ({ url: source.url, title: source.title || source.url }));
    }
    chat.messages.push(message);
    appendMessageElement(message, chat, chat.messages.length - 1);
    saveChats();
    scrollToBottom(true);
    notifyIfHidden("Bio Chat", "Përgjigjja është gati.");
  } catch (error) {
    loadingRow.remove();
    const aborted = error?.name === "AbortError" || activeController?.signal?.aborted;
    const timedOut = aborted && activeTimedOut;
    const message = timedOut
      ? { role: "assistant", content: `Gabim: ${timeoutMessage()}`, error: true }
      : aborted
        ? { role: "assistant", content: "Përgjigjja u ndalua.", stopped: true }
        : { role: "assistant", content: `Gabim: ${friendlyError(error)}`, error: true };
    chat.messages.push(message);
    appendMessageElement(message, chat, chat.messages.length - 1);
    saveChats();
    scrollToBottom(true);
  } finally {
    disarmRequestTimeout();
    activeTimedOut = false;
    activeController = null;
    busy = false;
    syncSendState();
    input.focus();
    renderHistory();
  }
}

async function sendMessage(text, attachedImage = null, attachedDocument = null) {
  const cleanText = String(text || "").trim();
  if (busy || (!cleanText && !attachedImage && !attachedDocument)) return;
  if (documentLoading) {
    showToast("Dokumenti po lexohet ende. Prit pak.", "info");
    return;
  }

  stopSpeaking();
  syncSendState();

  let chat = getCurrentChat();
  if (!chat) chat = createChat(cleanText || attachedImage?.name || attachedDocument?.name || "Bisedë e re");

  const userContent = cleanText || (attachedDocument ? "Përmbledh këtë dokument." : "Përshkruaj këtë imazh.");
  const userMessage = { role: "user", content: userContent };
  if (attachedImage) {
    userMessage.imageAttached = true;
    userMessage.imageName = attachedImage.name || "image";
  }
  if (attachedDocument) {
    userMessage.documentAttached = true;
    userMessage.documentName = attachedDocument.name || "dokument";
  }
  chat.messages.push(userMessage);
  welcome.style.display = "none";
  appendMessageElement(userMessage, chat, chat.messages.length - 1, {
    liveUserImageUrl: attachedImage?.dataUrl || ""
  });
  saveChats();
  scrollToBottom(true);

  const loadingText = attachedDocument
    ? "Duke analizuar dokumentin..."
    : attachedImage
      ? "Duke analizuar imazhin..."
      : "Duke menduar...";
  await requestAssistantReply(chat, {
    image: attachedImage,
    document: attachedDocument,
    loadingText
  });
}

async function sendImageRequest(prompt) {
  const cleanPrompt = String(prompt || "").trim();
  if (busy || !cleanPrompt) return;

  stopSpeaking();
  busy = true;
  syncSendState();
  welcome.style.display = "none";

  let chat = getCurrentChat();
  if (!chat) chat = createChat(cleanPrompt);

  const userMessage = { role: "user", content: cleanPrompt };
  chat.messages.push(userMessage);
  appendMessageElement(userMessage, chat, chat.messages.length - 1);
  saveChats();
  scrollToBottom(true);

  await requestImageGeneration(chat, cleanPrompt);
}

async function requestImageGeneration(chat, prompt, loadingText = "Po gjeneroj imazhin...", size = "") {
  if (!chat) return;
  busy = true;
  syncSendState();
  const loadingRow = appendLoadingRow(loadingText);
  activeController = new AbortController();
  armRequestTimeout(IMAGE_REQUEST_TIMEOUT_MS);

  try {
    if (!modelConfig) await loadModels();
    const precheck = precheckImageConfig();
    if (precheck) throw new Error(precheck);
    const data = await callImageApi(prompt, size, activeController.signal);
    loadingRow.remove();

    const caption = data.revisedPrompt || `Imazh i gjeneruar: ${prompt}`;
    const message = { role: "assistant", content: caption, imageUrl: data.url, imagePrompt: prompt };
    if (size) message.imageSize = size;
    chat.messages.push(message);
    appendMessageElement(message, chat, chat.messages.length - 1);
    addImageHistory({ prompt, url: data.url, size: size || "1024x1024", revisedPrompt: data.revisedPrompt || "" });
    saveChats();
    scrollToBottom(true);
    notifyIfHidden("Bio Chat", "Imazhi u gjenerua.");
  } catch (error) {
    loadingRow.remove();
    const aborted = error?.name === "AbortError" || activeController?.signal?.aborted;
    const timedOut = aborted && activeTimedOut;
    const message = timedOut
      ? { role: "assistant", content: `Gabim: ${timeoutMessage()}`, error: true }
      : aborted
        ? { role: "assistant", content: "Gjenerimi i imazhit u ndalua.", stopped: true }
        : { role: "assistant", content: `Gabim: ${friendlyError(error)}`, error: true };
    chat.messages.push(message);
    appendMessageElement(message, chat, chat.messages.length - 1);
    saveChats();
    scrollToBottom(true);
  } finally {
    disarmRequestTimeout();
    activeTimedOut = false;
    activeController = null;
    busy = false;
    syncSendState();
    input.focus();
    renderHistory();
  }
}

function regenerateResponse() {
  if (busy) return;
  const chat = getCurrentChat();
  if (!chat || !chat.messages.length) return;

  const last = chat.messages[chat.messages.length - 1];
  if (!last || last.role !== "assistant") return;

  let prevIndex = chat.messages.length - 2;
  while (prevIndex >= 0 && chat.messages[prevIndex]?.role !== "user") prevIndex -= 1;
  const prevUser = prevIndex >= 0 ? chat.messages[prevIndex] : null;
  if (!prevUser) {
    showToast("Nuk ka mesazh përdoruesi për të rigjeneruar.", "info");
    return;
  }
  if (prevUser.imageAttached) {
    showToast("Imazhi origjinal nuk ruhet në historik, prandaj vizioni nuk mund të rigjenerohet. Dërgo foton përsëri.", "info", 4200);
    return;
  }
  if (prevUser.documentAttached) {
    showToast("Dokumenti origjinal nuk ruhet në historik. Ngarko dokumentin përsëri për ta analizuar.", "info", 4200);
    return;
  }

  stopSpeaking();
  if (last.imageUrl) {
    const prompt = prevUser.content || last.imagePrompt || "";
    chat.messages.pop();
    renderCurrentChat();
    requestImageGeneration(chat, prompt, "Po rigjeneroj imazhin...");
    return;
  }

  chat.messages.pop();
  renderCurrentChat();
  requestAssistantReply(chat, { loadingText: "Duke rigjeneruar..." });
}


/* ---------- IMAGE API + STUDIO ---------- */

async function callImageApi(prompt, size, signal) {
  const body = { prompt, mode: "image" };
  if (size) body.size = size;
  const response = await apiFetch("/api/image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify(body)
  });
  let data = {};
  try {
    data = await response.json();
  } catch {
    throw new Error("Serveri nuk ktheu përgjigje të vlefshme.");
  }
  if (!response.ok) throw new Error(data.error || `Gabim serveri (${response.status}).`);
  if (typeof data.url !== "string" || !data.url) {
    throw new Error("Imazhi nuk u kthye nga serveri.");
  }
  return { url: data.url, revisedPrompt: typeof data.revisedPrompt === "string" ? data.revisedPrompt : "" };
}

function addImageHistory({ prompt, url, size, revisedPrompt }) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    prompt: String(prompt || ""),
    url,
    size: size || "1024x1024",
    revisedPrompt: revisedPrompt || "",
    createdAt: Date.now()
  };
  imageHistory = [entry, ...imageHistory.filter((item) => !(item.url === url && item.prompt === entry.prompt))].slice(0, 12);

  let persisted = saveImageHistory();
  while (!persisted && imageHistory.length > 1) {
    imageHistory.pop();
    persisted = saveImageHistory();
  }
  if (!persisted) {
    imageHistory = [entry];
    persisted = saveImageHistory();
  }
  if (!persisted) {
    showToast("Imazhi nuk mund të ruhet në historikun lokal (hapësira u mbush).", "info", 3800);
  }
  return entry;
}

function imageExtensionFor(url, mime) {
  const cleanMime = String(mime || "").toLowerCase();
  if (cleanMime.includes("png")) return "png";
  if (cleanMime.includes("jpeg") || cleanMime.includes("jpg")) return "jpg";
  if (cleanMime.includes("webp")) return "webp";
  const dataMatch = String(url || "").match(/^data:image\/([a-z0-9.+-]+)[;,]/i);
  if (dataMatch) {
    const sub = dataMatch[1].toLowerCase();
    if (sub === "jpeg" || sub === "jpg") return "jpg";
    if (["png", "webp", "gif"].includes(sub)) return sub;
  }
  const pathMatch = String(url || "").split(/[?#]/)[0].match(/\.(png|jpe?g|webp)$/i);
  if (pathMatch) return pathMatch[1].toLowerCase() === "jpeg" ? "jpg" : pathMatch[1].toLowerCase();
  return "png";
}

function withImageExtension(filename, url, mime) {
  const base = String(filename || "biochat-image").replace(/\.[a-z0-9]+$/i, "") || "biochat-image";
  return `${base}.${imageExtensionFor(url, mime)}`;
}

async function downloadImage(url, filename = "biochat-image.png") {
  if (!url) return;
  try {
    if (/^(data|blob):/i.test(url)) {
      const link = document.createElement("a");
      link.href = url;
      link.download = withImageExtension(filename, url);
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast("Imazhi u shkarkua.", "success");
      return;
    }

    let downloaded = false;
    try {
      const response = await fetch(url, { mode: "cors" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = withImageExtension(filename, url, blob.type);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
      downloaded = true;
      showToast("Imazhi u shkarkua.", "success");
    } catch {
      downloaded = false;
    }

    if (!downloaded) {
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast("Imazhi u hap në një tab të ri; shkarkoje nga aty.", "info", 3800);
    }
  } catch {
    showToast("Shkarkimi nuk u lejua nga shfletuesi.", "error");
  }
}

function setStudioBusy(isBusy) {
  const button = document.getElementById("studio-generate");
  if (button) {
    button.disabled = isBusy;
    const label = button.querySelector("span");
    if (label) label.textContent = isBusy ? "Duke gjeneruar..." : "Gjenero imazhin";
  }
  const promptEl = document.getElementById("studio-prompt");
  const sizeEl = document.getElementById("studio-size");
  if (promptEl) promptEl.disabled = isBusy;
  if (sizeEl) sizeEl.disabled = isBusy;
}

function updateStudioResult() {
  if (!studio) return;
  const container = document.getElementById("studio-result");
  const errorEl = document.getElementById("studio-error");
  if (!container) return;

  setStudioBusy(!!studio.generating);
  if (errorEl) {
    errorEl.hidden = !studio.error;
    errorEl.textContent = studio.error || "";
  }

  container.innerHTML = "";
  if (studio.generating) {
    const loading = document.createElement("div");
    loading.className = "studio-placeholder";
    loading.innerHTML =
      '<span class="loading-dots"><span></span><span></span><span></span></span><span>Po gjeneroj imazhin me AI...</span>';
    container.appendChild(loading);
    return;
  }

  if (!studio.result) {
    const placeholder = document.createElement("div");
    placeholder.className = "studio-placeholder";
    placeholder.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg><span>Imazhi i gjeneruar do të shfaqet këtu.</span>';
    container.appendChild(placeholder);
    return;
  }

  const result = studio.result;
  const card = document.createElement("div");
  card.className = "studio-result-card";

  const img = document.createElement("img");
  img.src = result.url;
  img.alt = result.prompt || "Imazh i gjeneruar";
  img.className = "studio-image";
  img.addEventListener("error", () => {
    if (!studio || studio.result !== result) return;
    studio.result = null;
    studio.error = "Imazhi i gjeneruar nuk mund të shfaqet. Provo ta gjenerosh përsëri.";
    updateStudioResult();
  });
  card.appendChild(img);

  const meta = document.createElement("div");
  meta.className = "studio-result-meta";
  if (result.revisedPrompt) {
    const revised = document.createElement("div");
    revised.className = "studio-result-revised";
    revised.textContent = result.revisedPrompt;
    meta.appendChild(revised);
  }
  if (result.prompt) {
    const prompt = document.createElement("div");
    prompt.className = "studio-result-prompt";
    prompt.textContent = `Prompt: ${result.prompt}`;
    meta.appendChild(prompt);
  }

  const actions = document.createElement("div");
  actions.className = "studio-result-actions";
  actions.appendChild(
    createActionButton({
      label: "Shkarko",
      iconSvg: ICONS.download,
      title: "Shkarko imazhin",
      className: "studio-action",
      onClick: () => downloadImage(result.url, `${sanitizeFilename(result.prompt || "biochat-image")}.png`)
    })
  );
  actions.appendChild(
    createActionButton({
      label: "Gjenero përsëri",
      iconSvg: ICONS.regenerate,
      title: "Gjenero përsëri me të njëjtin prompt",
      className: "studio-action",
      onClick: () => studioGenerate(result.prompt, result.size)
    })
  );
  actions.appendChild(
    createActionButton({
      label: "Kopjo promptin",
      iconSvg: ICONS.copy,
      title: "Kopjo promptin",
      className: "studio-action",
      onClick: async (button, label) => {
        const ok = await copyText(result.prompt || "");
        label.textContent = ok ? "Kopjuar" : "Dështoi";
        setTimeout(() => { label.textContent = "Kopjo promptin"; }, 1400);
      }
    })
  );
  meta.appendChild(actions);
  card.appendChild(meta);
  container.appendChild(card);
}

function renderStudioHistory() {
  const container = document.getElementById("studio-history");
  if (!container) return;
  container.innerHTML = "";

  if (!imageHistory.length) {
    const empty = document.createElement("div");
    empty.className = "studio-history-empty";
    empty.textContent = "Nuk ka imazhe të ruajtura ende.";
    container.appendChild(empty);
    return;
  }

  imageHistory.forEach((entry) => {
    const item = document.createElement("div");
    item.className = "studio-history-item";

    const thumb = document.createElement("button");
    thumb.type = "button";
    thumb.className = "studio-history-thumb";
    thumb.title = entry.prompt || "Imazh i gjeneruar";
    thumb.setAttribute("aria-label", `Shfaq imazhin: ${entry.prompt || "imazh"}`);
    const img = document.createElement("img");
    img.src = entry.url;
    img.alt = entry.prompt || "Imazh i historikut";
    img.loading = "lazy";
    thumb.appendChild(img);
    thumb.onclick = () => {
      if (!studio) return;
      studio.result = {
        prompt: entry.prompt || "",
        url: entry.url,
        revisedPrompt: entry.revisedPrompt || "",
        size: entry.size || "1024x1024"
      };
      studio.error = "";
      const promptEl = document.getElementById("studio-prompt");
      const sizeEl = document.getElementById("studio-size");
      if (promptEl) promptEl.value = studio.result.prompt;
      if (sizeEl && Array.from(sizeEl.options).some((option) => option.value === studio.result.size)) {
        sizeEl.value = studio.result.size;
      }
      updateStudioResult();
    };

    const prompt = document.createElement("div");
    prompt.className = "studio-history-prompt";
    prompt.textContent = entry.prompt || "Pa përshkrim";

    const download = document.createElement("button");
    download.type = "button";
    download.className = "studio-history-download";
    download.title = "Shkarko imazhin";
    download.setAttribute("aria-label", "Shkarko imazhin");
    download.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 21h14"/></svg>';
    download.onclick = (event) => {
      event.stopPropagation();
      downloadImage(entry.url, `${sanitizeFilename(entry.prompt || "biochat-image")}.png`);
    };

    item.append(thumb, prompt, download);
    container.appendChild(item);
  });
}

async function studioGenerate(promptOverride, sizeOverride) {
  if (!studio || studio.generating) return;
  const promptEl = document.getElementById("studio-prompt");
  const sizeEl = document.getElementById("studio-size");
  const prompt = String(promptOverride !== undefined ? promptOverride : promptEl?.value || "").trim();
  const size = String(sizeOverride !== undefined ? sizeOverride : sizeEl?.value || "1024x1024");

  if (!prompt) {
    studio.error = "Shkruaj një përshkrim për imazhin.";
    updateStudioResult();
    promptEl?.focus();
    return;
  }
  if (prompt.length > 4000) {
    studio.error = "Përshkrimi është shumë i gjatë (max 4000 karaktere).";
    updateStudioResult();
    return;
  }

  studio.prompt = prompt;
  studio.size = size;
  studio.error = "";
  studio.generating = true;
  if (promptEl) promptEl.value = prompt;
  if (sizeEl && Array.from(sizeEl.options).some((option) => option.value === size)) sizeEl.value = size;

  const controller = new AbortController();
  studio.abort = controller;
  let studioTimedOut = false;
  const studioTimeoutId = setTimeout(() => {
    studioTimedOut = true;
    try { controller.abort(); } catch {}
  }, STUDIO_REQUEST_TIMEOUT_MS);
  updateStudioResult();

  try {
    if (!modelConfig) await loadModels();
    const precheck = precheckImageConfig();
    if (precheck) throw new Error(precheck);
    const data = await callImageApi(prompt, size, controller.signal);
    if (!studio || studio.abort !== controller) return;
    studio.result = { prompt, url: data.url, revisedPrompt: data.revisedPrompt, size };
    studio.generating = false;
    studio.abort = null;
    addImageHistory({ prompt, url: data.url, size, revisedPrompt: data.revisedPrompt });
    updateStudioResult();
    renderStudioHistory();
    showToast("Imazhi u gjenerua.", "success");
  } catch (error) {
    clearTimeout(studioTimeoutId);
    if (!studio || studio.abort !== controller) return;
    studio.generating = false;
    studio.abort = null;
    if (studioTimedOut) {
      studio.error = `${timeoutMessage()} Provo përsëri.`;
      studio.result = null;
      updateStudioResult();
      showToast(studio.error, "error");
      return;
    }
    if (error?.name === "AbortError" || controller.signal.aborted) return;
    studio.error = friendlyError(error);
    studio.result = null;
    updateStudioResult();
  } finally {
    clearTimeout(studioTimeoutId);
  }
}

function openImageStudio(promptPreset = "") {
  if (window.innerWidth <= 780) closeSidebar();
  const preset = typeof promptPreset === "string" ? promptPreset : "";

  const wrapper = document.createElement("div");
  wrapper.className = "studio";
  wrapper.innerHTML = `
    <div class="studio-form">
      <label class="studio-label" for="studio-prompt">Përshkruaj imazhin</label>
      <textarea id="studio-prompt" class="studio-prompt" rows="3" maxlength="4000" placeholder="P.sh. Një qytet futuristik me drita neon..."></textarea>
      <div class="studio-controls">
        <label class="studio-size-wrap" for="studio-size">
          <span>Madhësia</span>
          <select id="studio-size">
            <option value="1024x1024">1:1 — Katror (1024×1024)</option>
            <option value="1024x1536">2:3 — Portret (1024×1536)</option>
            <option value="1536x1024">3:2 — Panoramik (1536×1024)</option>
            <option value="auto">Auto</option>
          </select>
        </label>
        <button type="button" class="studio-generate" id="studio-generate">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18"/></svg>
          <span>Gjenero imazhin</span>
        </button>
      </div>
      <p class="studio-hint">Imazhi krijohet nga API i konfiguruar në server (IMAGE_MODEL). Nuk ka imazhe të simuluara.</p>
      <p class="studio-error" id="studio-error" role="alert" hidden></p>
    </div>
    <div class="studio-result" id="studio-result"></div>
    <div class="studio-history-wrap">
      <div class="studio-history-head">
        <span>Historiku i imazheve</span>
        <button type="button" class="studio-clear" id="studio-clear-history">Pastro</button>
      </div>
      <div class="studio-history" id="studio-history"></div>
    </div>
  `;

  const instance = {
    generating: false,
    result: null,
    error: "",
    prompt: preset,
    size: "1024x1024",
    abort: null
  };
  studio = instance;

  if (imageHistory.length) {
    const latest = imageHistory[0];
    instance.result = {
      prompt: latest.prompt || "",
      url: latest.url,
      revisedPrompt: latest.revisedPrompt || "",
      size: latest.size || "1024x1024"
    };
  }

  openModal({
    title: "Image Studio",
    content: wrapper,
    size: "wide",
    actions: [{ label: "Mbyll", onClick: closeModal }],
    onClose: () => {
      if (instance.abort) {
        try { instance.abort.abort(); } catch {}
      }
      if (studio === instance) studio = null;
    }
  });

  const promptEl = document.getElementById("studio-prompt");
  const sizeEl = document.getElementById("studio-size");
  if (promptEl) promptEl.value = preset || instance.result?.prompt || "";
  if (sizeEl && instance.result && Array.from(sizeEl.options).some((option) => option.value === instance.result.size)) {
    sizeEl.value = instance.result.size;
  }

  const generateButton = document.getElementById("studio-generate");
  if (generateButton) generateButton.addEventListener("click", () => studioGenerate());
  if (promptEl) {
    promptEl.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        studioGenerate();
      }
    });
    if (!preset) setTimeout(() => promptEl.focus(), 30);
  }

  const clearButton = document.getElementById("studio-clear-history");
  if (clearButton) {
    clearButton.addEventListener("click", () => {
      imageHistory = [];
      saveImageHistory();
      renderStudioHistory();
      showToast("Historiku i imazheve u pastrua.", "info");
    });
  }

  updateStudioResult();
  renderStudioHistory();
}

/* ---------- SHARE / EXPORT ---------- */

function chatToMarkdown(chat) {
  const lines = [`# ${chat.title || "Bisedë Bio Chat"}`, ""];
  chat.messages.forEach((message) => {
    if (!message || typeof message.content !== "string") return;
    lines.push(message.role === "user" ? "## Ti" : "## Bio Chat");
    if (message.documentAttached) lines.push(`> Dokument i bashkangjitur: ${message.documentName || "dokument"}`);
    if (message.imageAttached && !message.imageUrl) lines.push(`> Imazh i bashkangjitur: ${message.imageName || "imazh"}`);
    if (message.imageUrl) lines.push(`![${String(message.imagePrompt || "Imazh").replace(/[\[\]]/g, "")}](${message.imageUrl})`);
    if (message.content) lines.push(message.content);
    if (Array.isArray(message.sources) && message.sources.length) {
      lines.push("", "**Burimet:**");
      message.sources.forEach((source, index) => {
        lines.push(`${index + 1}. [${source.title || source.url}](${source.url})`);
      });
    }
    lines.push("");
  });
  return lines.join("\n");
}

async function shareChat() {
  const chat = getCurrentChat();
  if (!chat || !chat.messages.length) {
    showToast("Nuk ka bisedë për të ndarë.", "info");
    return;
  }

  const text = chatToMarkdown(chat);
  const wrapper = document.createElement("div");
  wrapper.className = "share-preview-wrap";

  const info = document.createElement("p");
  info.className = "share-info";
  info.textContent = `Biseda "${chat.title || "Bisedë"}" ka ${chat.messages.length} mesazhe. Mund ta kopjosh ose ta shkarkosh si skedar Markdown.`;

  const preview = document.createElement("pre");
  preview.className = "share-preview";
  preview.textContent = text.slice(0, 1600) + (text.length > 1600 ? "\n…" : "");

  wrapper.append(info, preview);

  openModal({
    title: "Ndaj bisedën",
    content: wrapper,
    actions: [
      {
        label: "Kopjo tekstin",
        onClick: async () => {
          const ok = await copyText(text);
          showToast(ok ? "Biseda u kopjua!" : "Nuk mund të kopjohet biseda.", ok ? "success" : "error");
        }
      },
      {
        label: "Shkarko .md",
        className: "primary",
        onClick: () => {
          downloadTextFile(`${sanitizeFilename(chat.title, "biseda")}.md`, text, "text/markdown");
          showToast("Skedari Markdown u shkarkua.", "success");
        }
      },
      { label: "Mbyll", onClick: closeModal }
    ]
  });
}


/* ---------- PROJECTS ---------- */

function syncProjectBanner() {
  if (!projectBanner) return;
  const active = projects.find((project) => project.id === activeProjectId);
  projectBanner.hidden = !active;
  if (projectBannerName) projectBannerName.textContent = active ? active.name : "";
}

function renderProjects() {
  if (!projectsList) return;
  if (activeProjectId && !projects.some((project) => project.id === activeProjectId)) {
    activeProjectId = null;
  }
  projectsList.innerHTML = "";

  if (!projects.length) {
    const empty = document.createElement("div");
    empty.className = "projects-empty";
    empty.textContent = "Nuk ka projekte.";
    projectsList.appendChild(empty);
  } else {
    projects.forEach((project) => {
      const count = conversations.filter((chat) => (chat.projectId || null) === project.id).length;
      const button = document.createElement("button");
      button.type = "button";
      button.className = `project-item${project.id === activeProjectId ? " active" : ""}`;
      button.title = `${project.name} • ${count} biseda${project.id === activeProjectId ? " (kliko për të dalë)" : ""}`;
      button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg><span class="project-item-name"></span><span class="project-item-count"></span>';
      button.querySelector(".project-item-name").textContent = project.name;
      button.querySelector(".project-item-count").textContent = String(count);
      button.onclick = () => setActiveProject(project.id === activeProjectId ? null : project.id);
      projectsList.appendChild(button);
    });
  }
  syncProjectBanner();
}

function setActiveProject(id) {
  const next = id && projects.some((project) => project.id === id) ? id : null;
  activeProjectId = next;
  renderProjects();
  renderHistory();
  if (activeProjectId) {
    showToast(`Projekt aktiv: ${projectName(activeProjectId)}`, "info", 2000);
  } else {
    showToast("Filtri i projektit u hoq.", "info", 1800);
  }
}

function createProject(name) {
  const clean = String(name || "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (!clean) {
    showToast("Shkruaj një emër projekti.", "error");
    return null;
  }
  if (projects.some((project) => project.name.toLowerCase() === clean.toLowerCase())) {
    showToast("Ky projekt ekziston tashmë.", "error");
    return null;
  }
  const project = {
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: clean,
    createdAt: Date.now()
  };
  projects.push(project);
  saveProjects();
  renderProjects();
  showToast(`Projekti "${clean}" u krijua.`, "success");
  return project;
}

function renameProject(id, name) {
  const project = projects.find((item) => item.id === id);
  if (!project) return false;
  const clean = String(name || "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (!clean) {
    showToast("Emri i projektit nuk mund të jetë bosh.", "error");
    return false;
  }
  if (projects.some((item) => item.id !== id && item.name.toLowerCase() === clean.toLowerCase())) {
    showToast("Ky projekt ekziston tashmë.", "error");
    return false;
  }
  project.name = clean;
  saveProjects();
  renderProjects();
  renderHistory();
  showToast("Emri i projektit u ndryshua.", "success");
  return true;
}

function deleteProject(id) {
  if (!projects.some((project) => project.id === id)) return;
  projects = projects.filter((project) => project.id !== id);
  conversations.forEach((chat) => {
    if (chat.projectId === id) chat.projectId = null;
  });
  if (activeProjectId === id) activeProjectId = null;
  projectModalState = { editingId: null, confirmDeleteId: null };
  saveProjects();
  saveChats();
  renderProjects();
  renderHistory();
  showToast("Projekti u fshi. Bisedat mbetën në historik pa projekt.", "info", 3400);
}

function renderProjectsManagerList() {
  const list = document.getElementById("project-manager-list");
  if (!list) return;
  list.innerHTML = "";

  if (!projects.length) {
    const empty = document.createElement("div");
    empty.className = "project-manager-empty";
    empty.textContent = "Nuk ka projekte ende. Krijo një projekt të ri më sipër.";
    list.appendChild(empty);
    return;
  }

  projects.forEach((project) => {
    const count = conversations.filter((chat) => (chat.projectId || null) === project.id).length;
    const row = document.createElement("div");
    row.className = "project-manager-row";

    if (projectModalState.editingId === project.id) {
      const renameInput = document.createElement("input");
      renameInput.type = "text";
      renameInput.className = "project-rename-input";
      renameInput.value = project.name;
      renameInput.maxLength = 60;
      renameInput.setAttribute("aria-label", "Emri i projektit");

      const actions = document.createElement("div");
      actions.className = "project-row-actions";
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "project-row-btn primary";
      saveButton.textContent = "Ruaj";
      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.className = "project-row-btn";
      cancelButton.textContent = "Anulo";

      const commit = () => {
        if (renameProject(project.id, renameInput.value)) {
          projectModalState.editingId = null;
          renderProjectsManagerList();
        }
      };
      saveButton.onclick = commit;
      cancelButton.onclick = () => {
        projectModalState.editingId = null;
        renderProjectsManagerList();
      };
      renameInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        } else if (event.key === "Escape") {
          event.preventDefault();
          projectModalState.editingId = null;
          renderProjectsManagerList();
        }
      });

      actions.append(saveButton, cancelButton);
      row.append(renameInput, actions);
      list.appendChild(row);
      setTimeout(() => { renameInput.focus(); renameInput.select(); }, 0);
      return;
    }

    const info = document.createElement("div");
    info.className = "project-manager-info";
    const name = document.createElement("strong");
    name.textContent = project.name;
    const meta = document.createElement("small");
    meta.textContent = `${count} biseda${project.id === activeProjectId ? " • projekt aktiv" : ""}`;
    info.append(name, meta);

    const actions = document.createElement("div");
    actions.className = "project-row-actions";

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "project-row-btn primary";
    openButton.textContent = project.id === activeProjectId ? "Dil" : "Hap";
    openButton.onclick = () => {
      const nextId = project.id === activeProjectId ? null : project.id;
      closeModal();
      setActiveProject(nextId);
    };

    const renameButton = document.createElement("button");
    renameButton.type = "button";
    renameButton.className = "project-row-btn";
    renameButton.textContent = "Riemërto";
    renameButton.onclick = () => {
      projectModalState.editingId = project.id;
      projectModalState.confirmDeleteId = null;
      renderProjectsManagerList();
    };

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = `project-row-btn${projectModalState.confirmDeleteId === project.id ? " danger" : ""}`;
    deleteButton.textContent = projectModalState.confirmDeleteId === project.id ? "Konfirmo" : "Fshij";
    deleteButton.title = "Bisedat e projektit nuk fshihen, vetëm hiqen nga projekti.";
    deleteButton.onclick = () => {
      if (projectModalState.confirmDeleteId === project.id) {
        deleteProject(project.id);
        renderProjectsManagerList();
      } else {
        projectModalState.confirmDeleteId = project.id;
        projectModalState.editingId = null;
        renderProjectsManagerList();
      }
    };

    actions.append(openButton, renameButton, deleteButton);
    row.append(info, actions);
    list.appendChild(row);
  });
}

function openProjectsModal() {
  if (window.innerWidth <= 780) closeSidebar();
  projectModalState = { editingId: null, confirmDeleteId: null };

  const wrapper = document.createElement("div");
  wrapper.className = "project-manager";

  const createForm = document.createElement("form");
  createForm.className = "project-create-form";
  createForm.innerHTML =
    '<input type="text" id="project-create-input" maxlength="60" placeholder="Emri i projektit të ri..." aria-label="Emri i projektit të ri" autocomplete="off"><button type="submit" class="project-create-btn">Krijo</button>';
  const createInput = createForm.querySelector("#project-create-input");
  createForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const project = createProject(createInput.value);
    if (project) {
      createInput.value = "";
      projectModalState = { editingId: null, confirmDeleteId: null };
      renderProjectsManagerList();
      createInput.focus();
    }
  });

  const hint = document.createElement("p");
  hint.className = "project-manager-hint";
  hint.textContent = "Projektet grupojnë bisedat. Fshirja e një projekti nuk fshin bisedat.";

  const list = document.createElement("div");
  list.className = "project-manager-list";
  list.id = "project-manager-list";

  wrapper.append(createForm, hint, list);

  openModal({
    title: "Projektet",
    content: wrapper,
    actions: [{ label: "Mbyll", onClick: closeModal }]
  });

  renderProjectsManagerList();
}

function openMoveToProject(chatId) {
  const chat = conversations.find((item) => item.id === chatId);
  if (!chat) return;

  const wrapper = document.createElement("div");
  wrapper.className = "move-project-list";

  const options = [{ id: null, name: "Pa projekt" }, ...projects];
  options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `move-project-option${(chat.projectId || null) === option.id ? " selected" : ""}`;
    button.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg><span></span>';
    button.querySelector("span").textContent = option.id
      ? `${option.name} (${conversations.filter((item) => item.projectId === option.id).length})`
      : option.name;
    button.onclick = () => {
      chat.projectId = option.id;
      saveChats();
      renderHistory();
      renderProjects();
      closeModal();
      showToast(option.id ? `Biseda u zhvendos në "${option.name}".` : "Biseda u hoq nga projekti.", "success");
    };
    wrapper.appendChild(button);
  });

  if (!projects.length) {
    const note = document.createElement("p");
    note.className = "share-info";
    note.textContent = "Nuk ka projekte ende. Krijo një projekt nga butoni + te seksioni i projekteve.";
    wrapper.appendChild(note);
  }

  openModal({
    title: "Zhvendos në projekt",
    content: wrapper,
    actions: [{ label: "Mbyll", onClick: closeModal }]
  });
}

/* ---------- SMART MEMORY ---------- */

function syncMemoryUI() {
  if (memoryCount) {
    memoryCount.textContent = String(memories.length);
    memoryCount.hidden = memories.length === 0;
  }
  if (memoryNavButton) {
    memoryNavButton.classList.toggle("has-active", memoryEnabled && memories.length > 0);
    memoryNavButton.title = memoryEnabled
      ? `Memoria është aktive (${memories.length} elemente)`
      : "Memoria është fikur";
  }
}

function openMemoryModal(focusInput = false) {
  if (window.innerWidth <= 780) closeSidebar();
  const wrapper = document.createElement("div");
  wrapper.className = "memory-manager";

  const toggleRow = document.createElement("label");
  toggleRow.className = "memory-toggle";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = memoryEnabled;
  checkbox.setAttribute("aria-label", "Aktivizo memorien");
  checkbox.addEventListener("change", () => {
    memoryEnabled = checkbox.checked;
    saveMemories();
    syncMemoryUI();
    showToast(memoryEnabled ? "Memoria u aktivizua. Faktet do të dërgohen me bisedat." : "Memoria u fikur.", "info", 2400);
  });
  const toggleText = document.createElement("span");
  toggleText.className = "memory-toggle-text";
  const toggleTitle = document.createElement("strong");
  toggleTitle.textContent = "Përdor memorien në biseda";
  const toggleHint = document.createElement("small");
  toggleHint.textContent = "Faktet ruhen vetëm në këtë pajisje dhe dërgohen te AI vetëm kur memoria është aktive.";
  toggleText.append(toggleTitle, toggleHint);
  toggleRow.append(checkbox, toggleText);

  const addForm = document.createElement("form");
  addForm.className = "memory-add-form";
  const addInput = document.createElement("input");
  addInput.type = "text";
  addInput.id = "memory-add-input";
  addInput.maxLength = 500;
  addInput.placeholder = "P.sh. Preferoj përgjigje të shkurtra në shqip.";
  addInput.setAttribute("aria-label", "Informacion i ri për memorien");
  addInput.autocomplete = "off";
  const addButton = document.createElement("button");
  addButton.type = "submit";
  addButton.className = "memory-add-btn";
  addButton.textContent = "Shto";
  addForm.append(addInput, addButton);
  addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = addInput.value.replace(/\s+/g, " ").trim().slice(0, 500);
    if (!value) {
      addInput.focus();
      return;
    }
    if (memories.some((item) => item.toLowerCase() === value.toLowerCase())) {
      showToast("Ky informacion është tashmë në memorie.", "info");
      return;
    }
    if (memories.length >= 20) {
      showToast("Memoria ka maksimumi 20 elemente. Fshi një element të vjetër.", "error");
      return;
    }
    memories.push(value);
    saveMemories();
    syncMemoryUI();
    openMemoryModal(true);
    showToast("U ruajt në memorie.", "success", 2000);
  });

  const list = document.createElement("div");
  list.className = "memory-list";
  if (!memories.length) {
    const empty = document.createElement("div");
    empty.className = "memory-empty";
    empty.textContent = "Nuk ka informacione të ruajtura. Shto fakte që dëshiron t'i kujtohen AI-së në bisedat e ardhshme.";
    list.appendChild(empty);
  } else {
    memories.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "memory-item";
      const text = document.createElement("span");
      text.textContent = item;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "memory-remove";
      remove.title = "Fshi nga memoria";
      remove.setAttribute("aria-label", "Fshi nga memoria");
      remove.textContent = "×";
      remove.onclick = () => {
        memories.splice(index, 1);
        saveMemories();
        syncMemoryUI();
        openMemoryModal(false);
        showToast("Elementi u fshi nga memoria.", "info", 2000);
      };
      row.append(text, remove);
      list.appendChild(row);
    });
  }

  wrapper.append(toggleRow, addForm, list);

  if (memories.length) {
    const clearWrap = document.createElement("div");
    clearWrap.className = "memory-clear-wrap";
    const clearButton = document.createElement("button");
    clearButton.type = "button";
    clearButton.className = "memory-clear-btn";
    clearButton.textContent = "Fshi të gjithë memorien";
    clearButton.onclick = () => {
      memories = [];
      saveMemories();
      syncMemoryUI();
      openMemoryModal(false);
      showToast("Memoria u pastrua.", "info", 2000);
    };
    clearWrap.appendChild(clearButton);
    wrapper.appendChild(clearWrap);
  }

  openModal({
    title: "Memoria inteligjente",
    content: wrapper,
    actions: [{ label: "Mbyll", onClick: closeModal }]
  });

  if (focusInput) setTimeout(() => document.getElementById("memory-add-input")?.focus(), 20);
}

/* ---------- MODELS + WEB SEARCH ---------- */

function syncModeSwitch() {
  const current = modelSelector.value;
  if (modeChatButton) {
    const active = current === "fast";
    modeChatButton.classList.toggle("active", active);
    modeChatButton.setAttribute("aria-pressed", String(active));
  }
  if (modeThinkButton) {
    const active = current === "thinking";
    modeThinkButton.classList.toggle("active", active);
    modeThinkButton.setAttribute("aria-pressed", String(active));
  }
}

function syncComposerMode() {
  syncModeSwitch();
}

function rebuildModelSelector() {
  const saved = localStorage.getItem("minechat_model");
  const configured = availableModels.filter((model) => model.configured);
  modelSelector.innerHTML = "";

  if (!configured.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Pa model të konfiguruar";
    option.disabled = true;
    option.selected = true;
    modelSelector.appendChild(option);
    modelSelector.value = "";
    modelSelector.classList.add("empty");
    const reason = availableModels.find((model) => model.reason)?.reason || (modelConfig ? "Asnjë model nuk është konfiguruar." : "Serveri i modeleve nuk u lexua.");
    modelSelector.title = reason;
    modelSelector.setAttribute("aria-label", `Asnjë model i konfiguruar. ${reason}`);
    syncComposerMode();
    return;
  }

  modelSelector.classList.remove("empty");
  configured.forEach((model) => {
    const option = document.createElement("option");
    option.value = model.id;
    option.textContent = model.label;
    option.title = `Vision: ${model.vision ? tr("po") : tr("jo")} • Web: ${model.webSearch ? tr("po") : tr("jo")}`;
    modelSelector.appendChild(option);
  });

  const preferred = prefs.defaultModel !== "auto" && configured.some((model) => model.id === prefs.defaultModel)
    ? prefs.defaultModel
    : "";
  const chosen = preferred || (configured.some((model) => model.id === saved) ? saved : configured[0].id);
  modelSelector.value = chosen;
  localStorage.setItem("minechat_model", chosen);
  const info = availableModels.find((model) => model.id === chosen);
  modelSelector.title = info?.model ? `Model: ${info.model}` : "";
  modelSelector.setAttribute("aria-label", "Zgjidh modelin");
  syncComposerMode();
}

function syncWebSearchButton() {
  if (!webSearchButton) return;
  const configured = availableModels.some((model) => model.configured);
  const selected = selectedModelInfo();
  const supported = configured && (modelConfig ? selected?.webSearch === true : true);
  const effective = supported && webSearchEnabled;
  webSearchButton.disabled = busy || documentLoading || !supported;
  webSearchButton.classList.toggle("active", effective && !busy);
  webSearchButton.setAttribute("aria-pressed", String(webSearchEnabled));
  webSearchButton.title = !configured
    ? "Kërkim në web: modeli nuk është i konfiguruar"
    : !supported
      ? "Kërkim në web nuk mbështetet për modelin e zgjedhur"
      : webSearchEnabled
        ? "Kërkim në web: aktiv (kliko për ta fikur)"
        : "Kërkim në web: fikur (kliko për ta aktivizuar)";
}

function toggleWebSearch() {
  if (busy) return;
  const configured = availableModels.some((model) => model.configured);
  if (modelConfig && !configured) {
    showToast("Kërkimi në web kërkon një model të konfiguruar në server.", "error");
    return;
  }
  const selected = selectedModelInfo();
  if (modelConfig && selected && selected.webSearch !== true) {
    showToast("Modeli i zgjedhur nuk e mbështet kërkimin në web.", "error");
    return;
  }
  webSearchEnabled = !webSearchEnabled;
  localStorage.setItem("minechat_web_search", webSearchEnabled ? "on" : "off");
  syncWebSearchButton();
  showToast(webSearchEnabled ? "Kërkimi në web u aktivizua." : "Kërkimi në web u fikur.", "info", 2000);
}

async function loadModels() {
  try {
    const response = await apiFetch("/api/models", { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Serveri i modeleve ktheu HTTP ${response.status}. Kontrollo që /api/models ekziston në backend-in e saktë.`);
    }
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error("Përgjigjja e /api/models nuk është JSON. Hape faqen nga serveri i Bio Chat (Express), jo nga një host statik ose skedar lokal.");
    }
    modelConfig = data;
    availableModels = Array.isArray(modelConfig.models) ? modelConfig.models : [];
    modelsLoadError = "";
  } catch (error) {
    modelConfig = null;
    availableModels = [];
    modelsLoadError = error?.message || backendUnreachableMessage();
    console.error("[Bio Chat] /api/models dështoi:", error);
  }

  rebuildModelSelector();
  syncWebSearchButton();
  syncSendState();
}

async function exploreModels() {
  if (window.innerWidth <= 780) closeSidebar();
  if (!modelConfig) await loadModels();

  const current = modelSelector.value;
  const wrapper = document.createElement("div");
  const list = document.createElement("div");
  list.className = "model-options";

  if (!availableModels.length) {
    const empty = document.createElement("p");
    empty.className = "model-empty";
    empty.textContent = "Konfigurimi i modeleve nuk u lexua nga serveri. Kontrollo që serveri është duke punuar.";
    wrapper.appendChild(empty);
  }

  availableModels.forEach((model) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `model-option${current === model.id && model.configured ? " selected" : ""}${model.configured ? "" : " disabled"}`;
    button.disabled = !model.configured;

    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = model.label;
    const description = document.createElement("small");
    description.textContent = model.description;
    const caps = document.createElement("small");
    caps.className = "model-caps";
    const modelId = model.model ? `Model: ${model.model}` : "Model: i pakonfiguruar";
    if (model.configured) {
      caps.textContent = `${tr(modelId)} • Vision: ${model.vision ? tr("po") : tr("jo")} • Web: ${model.webSearch ? tr("po") : tr("jo")}`;
    } else {
      caps.textContent = model.reason || "I pakonfiguruar";
    }
    info.append(name, description, caps);

    const badge = document.createElement("span");
    badge.textContent = !model.configured ? "Pa konfigurim" : current === model.id ? "Aktiv" : "Zgjidh";
    if (!model.configured) badge.className = "off";

    button.append(info, badge);
    if (model.configured) button.onclick = () => setModel(model.id);
    list.appendChild(button);
  });

  const note = document.createElement("p");
  note.className = "share-info model-note";
  note.textContent = "Modelet lexohen nga /api/models sipas skedarit .env. Vetëm modelet e konfiguruara mund të zgjidhen; nuk shfaqen modele të simuluara.";

  wrapper.append(list, note);
  openModal({
    title: "Eksploro modelet",
    content: wrapper,
    actions: [{ label: "Mbyll", onClick: closeModal }]
  });
}

function setModel(mode, options = {}) {
  const model = availableModels.find((item) => item.id === mode);
  if (!model || !model.configured) {
    if (!options.silent) showToast("Ky model nuk është i konfiguruar në server.", "error");
    return false;
  }
  modelSelector.value = mode;
  localStorage.setItem("minechat_model", mode);
  syncComposerMode();
  syncWebSearchButton();
  if (!options.keepModal) closeModal();
  if (!options.silent) showToast(`Modeli u ndryshua: ${model.label}`, "success", 2000);
  return true;
}

async function selectChatMode(mode) {
  if (busy) return;
  if (!modelConfig) await loadModels();
  const model = availableModels.find((item) => item.id === mode);
  const modeName = mode === "thinking" ? "Think" : "Chat";
  if (!model || !model.configured) {
    const envName = mode === "thinking" ? "THINKING_MODEL" : "FAST_MODEL";
    const reason = !modelConfig
      ? (modelsLoadError || "Konfigurimi i modeleve nuk u lexua nga serveri. Kontrollo që serveri është duke punuar.")
      : `Modaliteti ${modeName} nuk është i konfiguruar. Vendos OPENAI_API_KEY dhe ${envName} në .env (lokalisht) ose te Variables në Railway.`;
    showToast(reason, "error", 5200);
    return;
  }
  if (modelSelector.value === mode) return;
  setModel(mode, { silent: true, keepModal: true });
  showToast(`Modaliteti u zgjidh: ${modeName}`, "success", 1900);
}

function notifyIfHidden(title, body) {
  if (!prefs.notifications || !document.hidden) return;
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  try {
    const notification = new Notification(title, { body });
    setTimeout(() => {
      try { notification.close(); } catch {}
    }, 5000);
  } catch {}
}


/* ---------- IMAGE ATTACHMENTS (GALLERY + CAMERA) ---------- */

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

function estimateDataUrlBytes(dataUrl) {
  const base64 = String(dataUrl || "").split(",")[1] || "";
  return Math.floor((base64.length * 3) / 4);
}

function setPendingImage(image) {
  pendingImage = image;
  if (!image) {
    pendingImageWrap.hidden = true;
    pendingImagePreview.removeAttribute("src");
    pendingImageName.textContent = "";
    syncSendState();
    return;
  }
  pendingImagePreview.src = image.dataUrl;
  pendingImageName.textContent = image.name || "image";
  pendingImageWrap.hidden = false;
  syncSendState();
}

function clearPendingImage() {
  setPendingImage(null);
}

function resolveImageMime(file) {
  let type = String(file.type || "").toLowerCase();
  if (type === "image/jpg" || type === "image/pjpeg") type = "image/jpeg";
  const ext = (String(file.name || "").toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || "";
  const extMime = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }[ext] || "";
  if (ALLOWED_IMAGE_TYPES.includes(type)) return { mime: type };
  if (!type && extMime) return { mime: extMime };
  return { mime: "", error: "Përdor vetëm imazhe JPG, JPEG, PNG ose WEBP." };
}

async function readImageFile(file) {
  if (!file) return false;
  const resolved = resolveImageMime(file);
  if (!resolved.mime) {
    openModal({
      title: "Format i pasuportuar",
      content: resolved.error || "Përdor vetëm imazhe JPG, JPEG, PNG ose WEBP.",
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
    return false;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    openModal({
      title: "Imazhi është shumë i madh",
      content: "Madhësia maksimale është 5MB. Zgjidh një imazh më të vogël.",
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
    return false;
  }

  const rawDataUrl = await readFileAsDataURL(file);
  const base64 = String(rawDataUrl).split(",")[1] || "";
  if (!base64) throw new Error("Skedari i imazhit është bosh ose i pavlefshëm.");
  const dataUrl = `data:${resolved.mime};base64,${base64}`;
  if (estimateDataUrlBytes(dataUrl) > MAX_IMAGE_BYTES) {
    openModal({
      title: "Imazhi është shumë i madh",
      content: "Madhësia maksimale është 5MB. Zgjidh një imazh më të vogël.",
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
    return false;
  }

  setPendingImage({ dataUrl, mime: resolved.mime, name: file.name || "image" });
  return true;
}

function stopCameraStream() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => {
      try { track.stop(); } catch {}
    });
    cameraStream = null;
  }
  if (cameraVideo) cameraVideo.srcObject = null;
}

function closeCameraModal() {
  stopCameraStream();
  cameraModal.hidden = true;
  if (cameraCapture) cameraCapture.disabled = true;
}

async function openCamera() {
  if (busy) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    openModal({
      title: "Kamera nuk është e disponueshme",
      content: window.isSecureContext
        ? "Shfletuesi ose pajisja nuk e mbështet kamerën (getUserMedia)."
        : "Kamera kërkon lidhje të sigurt (HTTPS ose localhost). Hape faqen në HTTPS ose localhost dhe provo përsëri.",
      actions: [{ label: "OK", className: "primary", onClick: () => { closeModal(); } }]
    });
    return;
  }

  stopCameraStream();
  cameraModal.hidden = false;
  cameraStatus.textContent = "Duke kërkuar leje për kamerën...";
  cameraCapture.disabled = true;

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: "environment" } },
      audio: false
    });
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play().catch(() => {});
    cameraStatus.textContent = "Kamera gati. Bëj foton kur të jesh gati.";
    cameraCapture.disabled = false;
  } catch (error) {
    stopCameraStream();
    cameraModal.hidden = true;
    const name = error?.name || "";
    const denied = name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError";
    const notFound = name === "NotFoundError" || name === "DevicesNotFoundError" || name === "OverconstrainedError";
    const busyDevice = name === "NotReadableError" || name === "TrackStartError" || name === "AbortError";
    const message = denied
      ? "Leja për kamerën u refuzua. Lejo aksesin e kamerës në shfletues dhe provo përsëri."
      : notFound
        ? "Nuk u gjet kamerë në këtë pajisje."
        : busyDevice
          ? "Kamera është e zënë nga një aplikacion tjetër ose nuk mund të hapet."
          : "Kamera nuk është e disponueshme ose ndodhi një gabim gjatë hapjes.";
    openModal({
      title: "Kamera nuk u hap",
      content: message,
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
  }
}

function captureCameraPhoto() {
  if (!cameraStream) return;
  try {
    const video = cameraVideo;
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    cameraCanvas.width = width;
    cameraCanvas.height = height;
    const ctx = cameraCanvas.getContext("2d");
    ctx.drawImage(video, 0, 0, width, height);

    let dataUrl = cameraCanvas.toDataURL("image/jpeg", 0.92);
    if (estimateDataUrlBytes(dataUrl) > MAX_IMAGE_BYTES) dataUrl = cameraCanvas.toDataURL("image/jpeg", 0.78);
    if (estimateDataUrlBytes(dataUrl) > MAX_IMAGE_BYTES) dataUrl = cameraCanvas.toDataURL("image/jpeg", 0.6);
    if (estimateDataUrlBytes(dataUrl) > MAX_IMAGE_BYTES) {
      cameraStatus.textContent = "Fotoja është shumë e madhe (max 5MB). Provo përsëri.";
      return;
    }

    setPendingImage({ dataUrl, mime: "image/jpeg", name: `camera-${Date.now()}.jpg` });
    closeCameraModal();
    showToast("Fotoja u kap dhe u shtua në mesazh.", "success", 2200);
  } catch {
    cameraStatus.textContent = "Fotoja nuk mund të kapej. Provo përsëri.";
  }
}

/* ---------- DOCUMENT ANALYZER ---------- */

function renderPendingDocument() {
  if (!pendingDocumentWrap) return;
  pendingDocumentWrap.hidden = !pendingDocumentLabel;
  if (!pendingDocumentLabel) return;
  pendingDocumentName.textContent = pendingDocumentLabel;
  pendingDocumentStatus.textContent = documentStatusText || (documentLoading ? "Duke lexuar dokumentin..." : "Gati");
  pendingDocumentStatus.classList.toggle("error-text", !!documentError);
  documentProgress.hidden = !documentLoading;
}

function clearPendingDocument() {
  documentRequestId += 1;
  pendingDocument = null;
  documentLoading = false;
  pendingDocumentLabel = "";
  documentStatusText = "";
  documentError = false;
  renderPendingDocument();
  syncSendState();
}

function resolveDocumentMeta(file) {
  const name = String(file.name || "dokument");
  const lower = name.toLowerCase();
  const ext = lower.endsWith(".pdf") ? "pdf" : lower.endsWith(".docx") ? "docx" : lower.endsWith(".txt") ? "txt" : "";
  if (!ext) return { error: "Lejohen vetëm skedarë PDF, DOCX ose TXT." };
  const mime =
    ext === "pdf"
      ? "application/pdf"
      : ext === "docx"
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : "text/plain";
  return { ext, mime, name };
}

async function handleDocumentFile(file) {
  if (!file || busy) {
    if (busy) showToast("Prit të përfundojë përgjigjja aktuale.", "info");
    return;
  }
  const meta = resolveDocumentMeta(file);
  if (meta.error) {
    openModal({
      title: "Format i pasuportuar",
      content: meta.error,
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
    return;
  }
  if (file.size > MAX_DOCUMENT_BYTES) {
    openModal({
      title: "Dokumenti është shumë i madh",
      content: "Madhësia maksimale është 10MB. Zgjidh një skedar më të vogël.",
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
    return;
  }

  const requestId = ++documentRequestId;
  pendingDocument = null;
  documentLoading = true;
  documentError = false;
  pendingDocumentLabel = meta.name;
  documentStatusText = "Duke lexuar dokumentin...";
  renderPendingDocument();
  syncSendState();

  try {
    const dataUrl = await readFileAsDataURL(file);
    const base64 = String(dataUrl).split(",")[1] || "";
    if (!base64) throw new Error("Skedari është bosh ose i pavlefshëm.");
    if (requestId !== documentRequestId) return;

    const response = await apiFetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: meta.name, mime: meta.mime, dataBase64: base64 })
    });
    let data = {};
    try {
      data = await response.json();
    } catch {
      throw new Error("Serveri nuk ktheu përgjigje të vlefshme.");
    }
    if (requestId !== documentRequestId) return;
    if (!response.ok) throw new Error(data.error || `Gabim serveri (${response.status}).`);

    const text = String(data.text || "").trim();
    if (!text) throw new Error("Nuk u gjet tekst i lexueshëm në dokument.");

    pendingDocument = {
      name: String(data.name || meta.name),
      text,
      chars: Number(data.chars) || text.length,
      truncated: !!data.truncated
    };
    documentLoading = false;
    documentError = false;
    pendingDocumentLabel = pendingDocument.name;
    documentStatusText = `${pendingDocument.chars.toLocaleString("sq-AL")} karaktere${pendingDocument.truncated ? " (i shkurtuar)" : ""} • gati për dërgesë`;
    renderPendingDocument();
    syncSendState();
    showToast("Dokumenti u lexua me sukses.", "success", 2200);
  } catch (error) {
    if (requestId !== documentRequestId) return;
    pendingDocument = null;
    documentLoading = false;
    documentError = true;
    documentStatusText = friendlyError(error);
    renderPendingDocument();
    syncSendState();
    showToast(`Dokumenti nuk u lexua: ${documentStatusText}`, "error", 4500);
  }
}

/* ---------- VOICE (STT + TTS) ---------- */

function resetMicButton() {
  listening = false;
  if (micButton) {
    micButton.classList.remove("listening");
    micButton.setAttribute("aria-pressed", "false");
    micButton.setAttribute("aria-label", "Dikto mesazhin");
    micButton.title = recognition ? "Dikto mesazhin" : "Diktimi i zërit nuk mbështetet në këtë shfletues";
  }
  if (voiceStatus) {
    voiceStatus.hidden = true;
    voiceStatus.textContent = "Duke dëgjuar...";
  }
}

function stopListening() {
  if (listening && recognition) {
    try { recognition.stop(); } catch {}
  }
  resetMicButton();
}

function startListening() {
  if (busy || listening) return;
  if (!recognition) {
    openModal({
      title: "Diktimi i zërit nuk mbështetet",
      content: "Ky shfletues nuk ofron SpeechRecognition për diktim. Provo Chrome ose Edge.",
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
    return;
  }
  stopSpeaking();
  try {
    listening = true;
    recognition.start();
    micButton.classList.add("listening");
    micButton.setAttribute("aria-pressed", "true");
    micButton.setAttribute("aria-label", "Ndalo diktimin");
    micButton.title = "Ndalo diktimin";
    if (voiceStatus) {
      voiceStatus.hidden = false;
      voiceStatus.textContent = "Duke dëgjuar...";
    }
  } catch {
    resetMicButton();
  }
}

function setupSpeechRecognition() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    recognition = null;
    micButton.hidden = false;
    micButton.classList.add("unsupported");
    micButton.title = "Diktimi i zërit nuk mbështetet në këtë shfletues";
    return;
  }

  try {
    recognition = new Recognition();
    micButton.hidden = false;
    micButton.classList.remove("unsupported");
    recognition.lang = navigator.language || "sq-AL";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) transcript += result[0]?.transcript || "";
      }
      transcript = transcript.trim();
      if (transcript) insertIntoInput(transcript);
    };

    recognition.onerror = (event) => {
      const code = String(event?.error || "");
      resetMicButton();
      if (code === "not-allowed" || code === "service-not-allowed") {
        openModal({
          title: "Mikrofoni nuk u lejua",
          content: "Leja për mikrofonin u refuzua ose u bllokua nga shfletuesi. Lejo mikrofonin në cilësimet e faqes dhe provo përsëri.",
          actions: [{ label: "OK", className: "primary", onClick: closeModal }]
        });
      } else if (code === "audio-capture") {
        openModal({
          title: "Mikrofoni nuk u gjet",
          content: "Nuk u gjet asnjë mikrofon i disponueshëm në këtë pajisje.",
          actions: [{ label: "OK", className: "primary", onClick: closeModal }]
        });
      } else if (code === "no-speech") {
        showToast("Nuk u dëgjua asnjë zë. Provo përsëri.", "info");
      } else if (code === "network") {
        showToast("Diktimi i zërit kërkon internet ose shërbimi nuk përgjigjet.", "error", 3600);
      } else if (code !== "aborted") {
        showToast("Diktimi i zërit dështoi. Provo përsëri.", "error");
      }
    };

    recognition.onend = () => {
      resetMicButton();
    };
  } catch {
    recognition = null;
    micButton.hidden = false;
    micButton.classList.add("unsupported");
    micButton.title = "Diktimi i zërit nuk mbështetet në këtë shfletues";
  }
}

function speechSupported() {
  return typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
}

function resetSpeakButton(button) {
  if (!button) return;
  button.classList.remove("playing");
  const label = button.querySelector("span");
  if (label) label.textContent = "Dëgjo";
  button.setAttribute("aria-label", "Lexo me zë");
  button.title = "Lexo me zë";
}

function stopSpeaking() {
  speechToken += 1;
  if (speechSupported()) {
    try { window.speechSynthesis.cancel(); } catch {}
  }
  if (speakingButton) {
    resetSpeakButton(speakingButton);
    speakingButton = null;
  }
}

function stripMarkdownForSpeech(text) {
  return String(text || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/[*_~]{1,3}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function speakText(text, button) {
  if (!speechSupported()) {
    openModal({
      title: "Leximi me zë nuk mbështetet",
      content: "Ky shfletues nuk ofron SpeechSynthesis për lexim me zë.",
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
    return;
  }

  const synth = window.speechSynthesis;
  if (speakingButton === button && (synth.speaking || synth.pending)) {
    stopSpeaking();
    return;
  }

  stopSpeaking();
  const spoken = stripMarkdownForSpeech(text).slice(0, 6000);
  if (!spoken) {
    showToast("Nuk ka tekst për të lexuar.", "info");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(spoken);
  utterance.lang = navigator.language || "sq-AL";
  utterance.rate = 1;
  utterance.pitch = 1;

  try {
    const voices = synth.getVoices ? synth.getVoices() : [];
    const full = utterance.lang.toLowerCase();
    const base = full.split("-")[0];
    const voice =
      voices.find((item) => String(item.lang || "").toLowerCase() === full) ||
      voices.find((item) => String(item.lang || "").toLowerCase().startsWith(`${base}-`)) ||
      voices.find((item) => String(item.lang || "").toLowerCase().split("-")[0] === base);
    if (voice) utterance.voice = voice;
  } catch {}

  const token = ++speechToken;
  speakingButton = button;
  button.classList.add("playing");
  const label = button.querySelector("span");
  if (label) label.textContent = "Ndalo";
  button.setAttribute("aria-label", "Ndalo leximin");
  button.title = "Ndalo leximin";

  const finish = () => {
    if (token !== speechToken) return;
    if (speakingButton) {
      resetSpeakButton(speakingButton);
      speakingButton = null;
    }
  };
  utterance.onend = finish;
  utterance.onerror = (event) => {
    finish();
    if (event?.error && !["canceled", "interrupted"].includes(event.error)) {
      showToast("Leximi me zë dështoi.", "error");
    }
  };

  try {
    synth.speak(utterance);
  } catch {
    finish();
    showToast("Leximi me zë nuk mund të fillojë.", "error");
  }
}


/* ---------- MODALS ---------- */

function runModalCleanup() {
  const cleanup = modalCleanup;
  modalCleanup = null;
  if (typeof cleanup === "function") {
    try { cleanup(); } catch {}
  }
}

function openModal({ title = "", content = "", actions = [], size = "", onClose = null } = {}) {
  closeChatMenus();
  runModalCleanup();
  modalCard.classList.toggle("wide", size === "wide");
  modalCard.classList.toggle("settings-card", size === "settings");
  modalCard.classList.toggle("auth-card", size === "auth");
  modalTitle.textContent = title;
  modalBody.innerHTML = "";
  modalBody.scrollTop = 0;

  if (content instanceof Node) {
    modalBody.appendChild(content);
  } else if (content) {
    const paragraph = document.createElement("p");
    paragraph.textContent = content;
    paragraph.style.margin = "0";
    modalBody.appendChild(paragraph);
  }

  modalActions.innerHTML = "";
  actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `modal-action${action.className ? ` ${action.className}` : ""}`;
    button.textContent = action.label || "OK";
    button.onclick = action.onClick || closeModal;
    modalActions.appendChild(button);
  });

  modalCleanup = typeof onClose === "function" ? onClose : null;
  modalBackdrop.hidden = false;
}

function closeModal() {
  if (modalBackdrop.hidden) return;
  modalBackdrop.hidden = true;
  runModalCleanup();
}

/* ---------- PREFERENCES (GENERAL) ---------- */

function savePref(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function applyPreferencesToUI() {
  document.body.classList.toggle("font-sm", prefs.fontSize === "sm");
  document.body.classList.toggle("font-lg", prefs.fontSize === "lg");
  document.body.classList.toggle("no-anim-bg", !prefs.animatedBg);
}

function applyTheme(mode) {
  const light = mode === "light";
  document.body.classList.toggle("light", light);
  savePref("minechat_theme", light ? "light" : "dark");
  syncThemeLabel();
}

/* ---------- DOM BUILDERS ---------- */

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(props || {}).forEach(([key, value]) => {
    if (value === undefined || value === null || value === false) return;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "html") node.innerHTML = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key in node && !["list", "form"].includes(key)) {
      try { node[key] = value; } catch { node.setAttribute(key, value === true ? "" : String(value)); }
    } else node.setAttribute(key, value === true ? "" : String(value));
  });
  children.flat().forEach((child) => {
    if (child === null || child === undefined || child === false) return;
    node.appendChild(typeof child === "string" || typeof child === "number" ? document.createTextNode(String(child)) : child);
  });
  return node;
}

function settingHeading(title, subtitle) {
  return el(
    "header",
    { class: "settings-heading" },
    el("h2", { text: title }),
    subtitle ? el("p", { text: subtitle }) : null
  );
}

function settingGroup(title, ...children) {
  return el("section", { class: "setting-group" }, title ? el("h3", { class: "setting-group-title", text: title }) : null, ...children);
}

function settingRow(title, description, control) {
  return el(
    "div",
    { class: "setting-row" },
    el("div", { class: "setting-copy" }, el("strong", { text: title }), description ? el("small", { text: description }) : null),
    el("div", { class: "setting-control" }, control)
  );
}

function makeSelect(options, value, onChange, ariaLabel) {
  const select = el("select", { class: "setting-select", "aria-label": ariaLabel || "Zgjidh" });
  options.forEach((option) => {
    const opt = el("option", { value: option.value, text: option.label });
    if (option.disabled) opt.disabled = true;
    select.appendChild(opt);
  });
  const hasValue = options.some((option) => option.value === value);
  select.value = hasValue ? value : options[0]?.value || "";
  select.addEventListener("change", () => onChange(select.value));
  return select;
}

function makeButton(label, className, onClick, extra = {}) {
  return el("button", { type: "button", class: `settings-btn ${className || ""}`.trim(), text: label, onClick, ...extra });
}

function makeToggle(checked, onChange, ariaLabel) {
  const inputEl = el("input", { type: "checkbox", class: "switch-input", "aria-label": ariaLabel || "Toggle" });
  inputEl.checked = !!checked;
  inputEl.addEventListener("change", () => onChange(inputEl.checked, inputEl));
  return el("label", { class: "switch" }, inputEl, el("span", { class: "switch-track" }));
}

function refreshSettingsPanel() {
  if (typeof settingsPanelRefresh === "function") settingsPanelRefresh();
}

function openConfirmDialog({ title, message, confirmLabel = "Konfirmo", cancelLabel = "Anulo", danger = false, onConfirm }) {
  openModal({
    title,
    content: message,
    actions: [
      { label: cancelLabel, onClick: closeModal },
      {
        label: confirmLabel,
        className: danger ? "danger" : "primary",
        onClick: () => {
          closeModal();
          if (typeof onConfirm === "function") onConfirm();
        }
      }
    ]
  });
}

/* ---------- AUTH ---------- */

const AUTH_ERROR_TEXT = {
  google_denied: "Identifikimi me Google u anulua.",
  apple_denied: "Identifikimi me Apple u anulua.",
  google_state_mismatch: "Sesioni i identifikimit me Google skadoi ose nuk përputhet (state i pavlefshëm). Provo përsëri.",
  apple_state_mismatch: "Sesioni i identifikimit me Apple skadoi ose nuk përputhet (state i pavlefshëm). Provo përsëri.",
  google_secret_missing: "Google OAuth kërkon GOOGLE_CLIENT_SECRET në server për flow-in me redirect. Vendos GOOGLE_CLIENT_ID dhe GOOGLE_CLIENT_SECRET në .env (lokalisht) ose te Variables në Railway dhe provo përsëri.",
  google_client_invalid: "Google OAuth client është i fshirë ose i pavlefshëm (deleted_client / invalid_client). Krijo një Google OAuth 2.0 Web Client të ri në Google Cloud Console dhe përditëso GOOGLE_CLIENT_ID dhe GOOGLE_CLIENT_SECRET në server.",
  google_redirect_mismatch: "Redirect URI nuk përputhet me Google Cloud Console. Shto https://biochat-production-f6e0c7ce.up.railway.app/auth/google/callback te Authorized redirect URIs.",
  apple_client_invalid: "Apple OAuth client është i pavlefshëm (invalid_client). Kontrollo APPLE_CLIENT_ID (Service ID), APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY dhe Return URL https://biochat-production-f6e0c7ce.up.railway.app/auth/apple/callback."
};

function authErrorMessage(code) {
  const origin = apiOrigin();
  if (AUTH_ERROR_TEXT[code]) return AUTH_ERROR_TEXT[code];
  if (code === "google_not_configured") {
    return `Google Sign-In nuk është konfiguruar në server. Vendos GOOGLE_CLIENT_ID dhe GOOGLE_CLIENT_SECRET në .env (lokalisht) ose te Variables në Railway dhe shto origjinën ${window.location.origin} te Authorized JavaScript origins / Authorized redirect URIs në Google Cloud Console.`;
  }
  if (code === "apple_not_configured") {
    return `Apple OAuth nuk është konfiguruar në server. Vendos APPLE_CLIENT_ID (Service ID), APPLE_TEAM_ID, APPLE_KEY_ID dhe APPLE_PRIVATE_KEY në .env (lokalisht) ose te Variables në Railway, dhe regjistro Return URL: ${origin}/auth/apple/callback`;
  }
  if (code === "apple_https_required") {
    return "Apple Sign-In kërkon një Redirect URI HTTPS publik (p.sh. https://biochat-production-f6e0c7ce.up.railway.app/auth/apple/callback). Hape aplikacionin përmes URL-së HTTPS publike, jo http://localhost (vetëm zhvillim lokal).";
  }
  if (code === "apple_key_invalid") {
    return "APPLE_PRIVATE_KEY nuk mund të lexohet si çelës privat .p8. Kontrollo që çelësi të jetë i plotë në .env / Railway Variables.";
  }
  if (code === "google_failed") {
    return `Identifikimi me Google dështoi në server. Kontrollo GOOGLE_CLIENT_ID dhe që origjina ${window.location.origin} është te Authorized JavaScript origins në Google Cloud Console, pastaj provo përsëri.`;
  }
  if (code === "apple_failed") {
    return "Identifikimi me Apple dështoi në server. Kontrollo Service ID, Team ID, Key ID, çelësin .p8 dhe Return URL në Apple Developer, pastaj provo përsëri.";
  }
  return "Identifikimi nuk u përfundua. Provo përsëri.";
}

function providerSetupInfo(provider) {
  const info = (authSession.providers && authSession.providers[provider]) || { configured: false, missing: [] };
  const callback = info.redirectUri || `${apiOrigin()}/auth/${provider}/callback`;
  let callbackHost = "";
  try { callbackHost = new URL(callback).host; } catch {}
  if (provider === "google") {
    const googleMissing = Array.from(new Set([
      ...(info.missing || []),
      ...(info.redirectMissing || []),
      ...(info.configured && !info.redirectConfigured ? ["GOOGLE_CLIENT_SECRET"] : [])
    ]));
    return {
      title: "Konfigurimi i Google Sign-In mungon",
      intro: "Identifikimi me Google përdor Google Identity Services (popup) ose OAuth 2.0 Web Client me redirect në server. Nuk shfaqet asnjë hyrje e simuluar.",
      missing: googleMissing.length ? googleMissing : ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      callback: info.redirectUri || `${apiOrigin()}/auth/google/callback`,
      callbackLabel: "Authorized redirect URI",
      steps: [
        "Hap Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client IDs (Web application). Krijo një Web Client të ri (mos përdor një client të fshirë/deleted_client).",
        `Te Authorized JavaScript origins shto https://biochat-production-f6e0c7ce.up.railway.app dhe origjinën aktuale për testim (${window.location.origin}); te Authorized redirect URIs shto ${info.redirectUri || `${apiOrigin()}/auth/google/callback`}.`,
        "Vendos GOOGLE_CLIENT_ID dhe GOOGLE_CLIENT_SECRET në .env lokalisht ose te Variables në Railway (mos vendos asnjë sekret në frontend).",
        "Rinis serverin lokalisht ose ribëj deploy në Railway, pastaj kliko \"Continue with Google\"."
      ],
      note: "Me GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET përdoret flow-i standard me redirect (/auth/google → /auth/google/callback). Pa GOOGLE_CLIENT_SECRET aktivizohet vetëm popup-i Google Identity Services (kërkon Authorized JavaScript origin)."
    };
  }
  if (provider === "apple" && info.configured && info.httpsRequired) {
    return {
      title: "Apple Sign-In kërkon HTTPS",
      intro: "Kredencialet e Apple janë të pranishme, por redirect URI aktual nuk është HTTPS. Apple nuk pranon Return URL pa HTTPS dhe domain të verifikuar.",
      missing: [],
      callback: `${apiOrigin().replace(/^http:/, "https:")}/auth/apple/callback (shembull)`,
      callbackLabel: "Return URL që duhet të jetë HTTPS",
      steps: [
        "Hap aplikacionin përmes URL-së HTTPS publike (p.sh. https://biochat-production-f6e0c7ce.up.railway.app), jo përmes http://localhost.",
        "Regjistro të njëjtin URL te Apple Developer → Certificates, Identifiers & Profiles → Services ID → Sign in with Apple → Return URLs.",
        "Verifiko domain-in te Apple Developer → Services ID → Domains and Subdomains.",
        "Rinis serverin ose ribëj deploy në Railway dhe provo përsëri."
      ],
      note: "Apple nuk lejon identifikim me http://localhost. Përdor URL-në HTTPS publike https://biochat-production-f6e0c7ce.up.railway.app ose domain-in e lidhur me shërbimin."
    };
  }
  return {
    title: "Konfigurimi i Apple Sign-In mungon",
    intro: "Identifikimi me Apple është OAuth 2.0 i vërtetë dhe kërkon kredenciale në server. Nuk shfaqet asnjë hyrje e simuluar.",
    missing: info.missing && info.missing.length ? info.missing : ["APPLE_CLIENT_ID", "APPLE_TEAM_ID", "APPLE_KEY_ID", "APPLE_PRIVATE_KEY"],
    callback,
    callbackLabel: "Return URL",
    steps: [
      `Në Apple Developer → Identifiers → Services ID: aktivizo "Sign in with Apple", shto domain-in (${callbackHost || "domain-in publik të aplikacionit"}) dhe regjistro Return URL të saktë si më poshtë.`,
      "Verifiko domain-in te Apple Developer → Services ID → Domains and Subdomains. Shkarko file-in apple-developer-domain-association.txt dhe vendose te public/apple-developer-domain-association.txt në projekt (ose vendos përmbajtjen te APPLE_DOMAIN_ASSOCIATION në Railway).",
      "Krijo një Key (.p8) me \"Sign in with Apple\" dhe shëno Key ID; shkarko çelësin një herë.",
      "Vendos APPLE_CLIENT_ID (Service ID), APPLE_TEAM_ID, APPLE_KEY_ID dhe APPLE_PRIVATE_KEY (përmbajtja e .p8) në .env lokalisht ose te Variables në Railway.",
      "Në production Return URL ndjek hostin që hap aplikacionin (në prodhim: https://biochat-production-f6e0c7ce.up.railway.app/auth/apple/callback). Mos vendos APPLE_REDIRECT_URI me host tjetër; nëse e vendos, duhet të përputhet me hostin aktual."
    ],
    note: "APPLE_PRIVATE_KEY duhet të jetë çelësi .p8 i plotë (me -----BEGIN PRIVATE KEY----- dhe -----END PRIVATE KEY-----). Në Railway mund të ruhet me rreshta të shpëtuar \\n. Apple nuk lejon http://localhost për Return URL."
  };
}

function showProviderSetupModal(provider) {
  const setup = providerSetupInfo(provider);
  const wrapper = el("div", { class: "setup-panel" });
  wrapper.appendChild(el("p", { class: "setup-intro", text: setup.intro }));

  if (setup.missing.length) {
    wrapper.appendChild(el("div", { class: "setup-label", text: "Mungon në server (.env lokalisht ose Variables në Railway):" }));
    const chips = el("div", { class: "setup-chips" });
    setup.missing.forEach((name) => chips.appendChild(el("code", { class: "setup-chip", text: name })));
    wrapper.appendChild(chips);
  }

  const urlRow = el("div", { class: "setup-url-row" });
  urlRow.appendChild(el("span", { class: "setup-label", text: setup.callbackLabel }));
  const urlCode = el("code", { class: "setup-url", text: setup.callback });
  const copyButton = makeButton("Kopjo URL-në", "ghost", async () => {
    const ok = await copyText(setup.callback);
    copyButton.textContent = ok ? "U kopjua" : "Dështoi";
    setTimeout(() => { copyButton.textContent = "Kopjo URL-në"; }, 1500);
  });
  urlRow.append(el("div", { class: "setup-url-line" }, urlCode, copyButton));
  wrapper.appendChild(urlRow);

  const list = el("ol", { class: "setup-steps" });
  setup.steps.forEach((step) => list.appendChild(el("li", { text: step })));
  wrapper.appendChild(list);
  if (setup.note) wrapper.appendChild(el("p", { class: "setup-note", text: setup.note }));

  openModal({
    title: setup.title,
    content: wrapper,
    size: "wide",
    actions: [{ label: "Mbyll", className: "primary", onClick: closeModal }]
  });
}

const GOOGLE_GIS_SCRIPT_URL = "https://accounts.google.com/gsi/client?hl=en";
let googleGisLoadPromise = null;
let googleGisClientId = "";
let googleCredentialPending = false;

function loadGoogleIdentityScript() {
  if (window.google?.accounts?.id) return Promise.resolve(true);
  if (googleGisLoadPromise) return googleGisLoadPromise;
  googleGisLoadPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      if (!ok) googleGisLoadPromise = null;
      resolve(ok);
    };
    const script = document.createElement("script");
    // hl=en keeps Google's button in English ("Sign in with Google") even
    // when the browser is set to another language.
    script.src = GOOGLE_GIS_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => finish(!!window.google?.accounts?.id);
    script.onerror = () => finish(false);
    setTimeout(() => finish(false), 10000);
    document.head.appendChild(script);
  });
  return googleGisLoadPromise;
}

function ensureGoogleIdentity(clientId) {
  if (!clientId || !window.google?.accounts?.id) return false;
  if (googleGisClientId !== clientId) {
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => handleGoogleCredential(response),
      ux_mode: "popup",
      itp_support: true
    });
    googleGisClientId = clientId;
  }
  return true;
}

async function handleGoogleCredential(response) {
  const credential = response && response.credential;
  if (!credential) {
    showToast("Google nuk ktheu një kredencial të vlefshëm. Provo përsëri.", "error", 3600);
    return;
  }
  if (googleCredentialPending) return;
  googleCredentialPending = true;
  try {
    const res = await apiFetch("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "include",
      body: JSON.stringify({ credential })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 503 || data.error === "google_not_configured") {
        closeModal();
        showProviderSetupModal("google");
      } else {
        showToast("Identifikimi me Google dështoi. Provo përsëri.", "error", 3800);
      }
      return;
    }
    closeModal();
    await loadAuthSession();
    if (authSession.user) {
      showToast(`U identifikove si ${displayNameFor(authSession.user)}.`, "success", 3200);
    } else {
      showToast("Identifikimi u kthye nga Google, por sesioni nuk u ruajt në këtë shfletues. Kontrollo cookies dhe provo përsëri.", "error", 4200);
    }
  } catch (error) {
    console.error("[Bio Chat] Google sign-in failed", error);
    showToast(error?.isNetworkError ? error.message : "Identifikimi me Google dështoi. Provo përsëri.", "error", 3800);
  } finally {
    googleCredentialPending = false;
  }
}

async function setupGoogleGisButton(slot, fallbackButton, info) {
  if (!slot || !info || !info.configured || !info.clientId) return;
  const loaded = await loadGoogleIdentityScript();
  if (!slot.isConnected) return;
  if (!loaded || !ensureGoogleIdentity(info.clientId)) {
    // Keep the styled fallback button usable; its click retries GIS and only
    // falls back to /auth/google when GOOGLE_CLIENT_SECRET is configured.
    slot.hidden = true;
    fallbackButton.hidden = false;
    return;
  }
  fallbackButton.hidden = true;
  const render = () => {
    if (!slot.isConnected || !window.google?.accounts?.id) return;
    const panel = slot.parentElement;
    const available = Math.floor(slot.clientWidth || panel?.clientWidth || 300);
    const width = Math.max(200, Math.min(320, available));
    if (slot.dataset.gwidth === String(width) && slot.childElementCount) return;
    slot.replaceChildren();
    slot.dataset.gwidth = String(width);
    window.google.accounts.id.renderButton(slot, {
      theme: "outline",
      size: "large",
      shape: "rectangular",
      text: "signin_with",
      locale: "en",
      width
    });
  };
  slot._renderGoogleGis = render;
  render();
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(() => {
      if (!slot.isConnected) {
        observer.disconnect();
        return;
      }
      render();
    });
    observer.observe(slot.parentElement || slot);
  }
}

function openAuthModal() {
  if (window.innerWidth <= 780) closeSidebar();
  const wrapper = el("div", { class: "auth-panel" });

  const logo = el("div", { class: "auth-logo", "aria-hidden": "true" });
  logo.innerHTML = `<span class="brand-mark">${BIO_LOGO_SVG}</span><span class="auth-logo-name">Bio Chat</span>`;
  wrapper.appendChild(logo);
  wrapper.appendChild(el("p", { class: "auth-sub", text: "Identifikohu për t'i lidhur bisedat me llogarinë tënde. Bisedat e vizitorit mbeten të ndara dhe nuk kalojnë automatikisht në llogari." }));

  const googleInfo = authSession.providers && authSession.providers.google;
  const appleInfo = authSession.providers && authSession.providers.apple;
  // Apple Sign-In is shown only when real Apple credentials are configured.
  const appleReady = !!(appleInfo && appleInfo.configured);
  // Prefer the standard OAuth 2.0 Web Client redirect flow when both
  // GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are configured on the server.
  const googleRedirectReady = !!(googleInfo && googleInfo.configured && googleInfo.redirectConfigured);
  const googleGisReady = !!(googleInfo && googleInfo.configured && googleInfo.clientId && !googleRedirectReady);
  const googleSlot = el("div", { class: "provider-gis-slot", id: "auth-google-slot" });
  const googleButton = el("button", { type: "button", class: "provider-btn google", id: "auth-google" });
  googleButton.innerHTML =
    '<svg class="provider-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>' +
    '<span>Continue with Google</span>';
  googleButton.addEventListener("click", () => startOAuth("google"));
  if (googleGisReady) googleButton.hidden = true;

  if (googleGisReady) wrapper.appendChild(googleSlot);
  wrapper.appendChild(googleButton);

  if (appleReady) {
    const appleButton = el("button", { type: "button", class: "provider-btn apple", id: "auth-apple" });
    appleButton.innerHTML =
      '<svg class="provider-logo" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M16.37 12.65c-.02-2.2 1.8-3.26 1.88-3.31-1.02-1.5-2.62-1.7-3.19-1.72-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.62 1.11 8.79.73 1.06 1.61 2.25 2.76 2.21 1.11-.04 1.53-.72 2.87-.72s1.72.72 2.89.7c1.19-.02 1.95-1.08 2.68-2.15.84-1.23 1.19-2.42 1.21-2.48-.03-.01-2.32-.89-2.34-3.55zM14.14 5.94c.61-.74 1.02-1.77.91-2.79-.88.04-1.94.59-2.57 1.33-.56.65-1.06 1.7-.93 2.7.98.08 1.98-.5 2.59-1.24z"/></svg>' +
      '<span>Continue with Apple</span>';
    appleButton.addEventListener("click", () => startOAuth("apple"));
    wrapper.appendChild(appleButton);
  }

  const signInProviders = appleReady ? "Google ose Apple" : "Google";
  wrapper.appendChild(el("p", { class: "auth-note", text: `Mund të vazhdosh edhe si vizitor pa u identifikuar. Identifikimi bëhet vetëm me ${signInProviders} OAuth; Bio Chat nuk ruan fjalëkalime.` }));

  const links = el("div", { class: "auth-links" });
  const privacy = el("button", { type: "button", class: "link-btn", text: "Privacy Policy", onClick: () => openPolicyModal("privacy") });
  const terms = el("button", { type: "button", class: "link-btn", text: "Terms of Service", onClick: () => openPolicyModal("terms") });
  links.append(privacy, el("span", { class: "auth-links-sep", text: "·" }), terms);
  wrapper.appendChild(links);

  openModal({
    title: "Welcome to Bio Chat",
    content: wrapper,
    size: "auth",
    actions: [{ label: "Close", onClick: closeModal }]
  });
  if (googleGisReady) void setupGoogleGisButton(googleSlot, googleButton, googleInfo);
}

async function startOAuth(provider) {
  if (!authSession.loaded) await loadAuthSession();
  const info = authSession.providers && authSession.providers[provider];
  if (!authSession.loaded || !info) {
    showToast("Konfigurimi i identifikimit nuk u lexua nga serveri. Provo përsëri pas pak.", "error", 3600);
    return;
  }
  if (!info.configured) {
    showProviderSetupModal(provider);
    return;
  }
  const returnToPath = `${window.location.pathname || "/"}`;
  const returnTo = API_IS_CROSS_ORIGIN
    ? `${window.location.origin}${returnToPath}${window.location.search || ""}`
    : returnToPath;

  if (provider === "google") {
    // Standard OAuth 2.0 Web Client flow: server uses GOOGLE_CLIENT_ID and
    // GOOGLE_CLIENT_SECRET, callback is https://biochat-production-f6e0c7ce.up.railway.app/auth/google/callback.
    if (info.redirectConfigured) {
      window.location.href = apiUrl(`/auth/google?returnTo=${encodeURIComponent(returnTo)}`);
      return;
    }
    // Google Identity Services popup fallback (Client ID only): returns a
    // signed ID token to POST /api/auth/google.
    const loaded = await loadGoogleIdentityScript();
    if (loaded && ensureGoogleIdentity(info.clientId)) {
      window.google.accounts.id.prompt();
      return;
    }
    showToast("Google Sign-In nuk u ngarkua. Kontrollo lidhjen dhe provo përsëri.", "error", 3800);
    return;
  }

  if (provider === "apple" && info.httpsRequired) {
    showProviderSetupModal("apple");
    return;
  }
  window.location.href = apiUrl(`/auth/${provider}?returnTo=${encodeURIComponent(returnTo)}`);
}

function providerLabel(provider) {
  if (provider === "google") return "Google";
  if (provider === "apple") return "Apple";
  return "Lokale";
}

function displayNameFor(user) {
  if (profile.name && profile.name.trim()) return profile.name.trim();
  if (user && user.name) return user.name;
  return "Bio Chat";
}

function avatarUrlFor(user) {
  if (profile.avatar) return profile.avatar;
  if (user && user.picture && /^https:\/\//i.test(user.picture)) return user.picture;
  return "";
}

function makeAvatarNode(user, className) {
  const avatar = el("span", { class: className || "account-avatar" });
  const url = avatarUrlFor(user);
  if (url) {
    const img = el("img", { src: url, alt: "", referrerpolicy: "no-referrer" });
    img.addEventListener("error", () => {
      img.remove();
      avatar.textContent = displayNameFor(user).slice(0, 1).toUpperCase() || "M";
    });
    avatar.appendChild(img);
  } else {
    avatar.textContent = displayNameFor(user).slice(0, 1).toUpperCase() || "M";
  }
  return avatar;
}

function renderAccountUI() {
  if (!accountPanel) return;
  accountPanel.innerHTML = "";
  const user = authSession.user;

  if (!user) {
    const btn = el("button", { type: "button", class: "account-card guest-card", id: "sidebar-signin", title: "Sign in", "aria-label": "Sign in" });
    const avatar = el("span", { class: "account-avatar guest-avatar" });
    avatar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
    const info = el("span", { class: "profile-info" }, el("strong", { text: "Sign in" }), el("small", { text: "Vizitor — bisedat në këtë pajisje" }));
    btn.append(avatar, info);
    btn.addEventListener("click", () => openAuthModal());
    accountPanel.appendChild(btn);
    if (accountActionLabel) accountActionLabel.textContent = "Sign in";
    return;
  }

  const card = el("div", { class: "account-card signed-in" });
  const avatar = makeAvatarNode(user, "account-avatar");
  const info = el(
    "button",
    { type: "button", class: "profile-info account-open", title: "Hap cilësimet e llogarisë", "aria-label": "Hap cilësimet e llogarisë" },
    el("strong", { text: displayNameFor(user) }),
    el("small", { text: user.email || `${providerLabel(user.provider)} · pa email` })
  );
  info.addEventListener("click", () => openSettingsModal("account"));
  const out = el("button", { type: "button", class: "account-signout-icon", title: "Sign out", "aria-label": "Sign out" });
  out.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>';
  out.addEventListener("click", () => signOut());
  card.append(avatar, info, out);
  accountPanel.appendChild(card);
  if (accountActionLabel) accountActionLabel.textContent = "Llogaria";
}

async function signOut() {
  if (busy) {
    showToast("Ndalo përgjigjen aktuale para se të shkëputesh.", "info", 2800);
    return;
  }
  try {
    const response = await apiFetch("/auth/logout", {
      method: "POST",
      headers: { Accept: "application/json" },
      credentials: "include"
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch {
    showToast("Sign out dështoi. Kontrollo lidhjen dhe provo përsëri.", "error", 3600);
    return;
  }
  // Re-read the session from the server; applyAuthScopeFromSession() swaps
  // back to guest scope and reloads only this browser's local data.
  await loadAuthSession();
  if (authSession.user) {
    showToast("Sign out nuk u konfirmua nga serveri. Provo përsëri.", "error", 3600);
    return;
  }
  showToast("U shkëputët nga llogaria. Tani je në modalitetin vizitor.", "info", 3200);
}

function reloadAccountData() {
  if (busy) stopGeneration();
  stopSpeaking();
  stopListening();
  if (!modalBackdrop.hidden) closeModal();
  currentChat = null;
  messagesBox.innerHTML = "";
  welcome.style.display = "block";
  clearInput();
  clearPendingImage();
  clearPendingDocument();
  loadScopedData();
  renderHistory();
  renderProjects();
  syncMemoryUI();
  renderAccountUI();
  syncComposerMode();
  syncWebSearchButton();
  syncSendState();
  applyPreferencesToUI();
}

function applyAuthScopeFromSession() {
  const nextScope = (authSession.user && authSession.user.id) || "";
  if (nextScope !== dataScope) {
    dataScope = nextScope;
    reloadAccountData();
  } else {
    renderAccountUI();
    if (typeof settingsPanelRefresh === "function" && settingsSection === "account") refreshSettingsPanel();
  }
}

async function loadAuthSession() {
  try {
    const response = await apiFetch("/api/auth/session", { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    authSession = {
      user: data.user || null,
      providers: data.providers || null,
      version: data.version || "2.0.0",
      loaded: true
    };
  } catch {
    authSession = { user: null, providers: null, version: "2.0.0", loaded: false };
  }
  applyAuthScopeFromSession();
  return authSession;
}

async function initAuth() {
  await loadAuthSession();
  const params = new URLSearchParams(window.location.search);
  const errorCode = params.get("auth_error");
  const success = params.get("auth") === "success";
  if (errorCode || success) {
    params.delete("auth_error");
    params.delete("auth");
    const query = params.toString();
    try {
      history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash || ""}`);
    } catch {}
  }
  if (errorCode) {
    openModal({
      title: "Identifikimi nuk u përfundua",
      content: authErrorMessage(errorCode),
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
  } else if (success && authSession.user) {
    showToast(`U identifikove si ${displayNameFor(authSession.user)}.`, "success", 3200);
  } else if (success) {
    openModal({
      title: "Identifikimi nuk u ruajt",
      content: "Serveri u kthye nga identifikimi, por sesioni nuk u gjet në këtë shfletues. Kontrollo që cookies janë të lejuara dhe që SESSION_SECRET është vendosur në server, pastaj provo përsëri.",
      actions: [{ label: "OK", className: "primary", onClick: closeModal }]
    });
  }
}

/* ---------- SETTINGS ---------- */

let settingsSection = "general";
const SETTINGS_SECTIONS = [
  { id: "general", label: "GENERAL" },
  { id: "language", label: "LANGUAGE" },
  { id: "account", label: "ACCOUNT" },
  { id: "personalization", label: "PERSONALIZATION" },
  { id: "data", label: "DATA CONTROLS" },
  { id: "security", label: "SECURITY" },
  { id: "about", label: "ABOUT" }
];
const SCOPED_DATA_KEYS = [
  "minechat_chats",
  "minechat_projects",
  "minechat_memory",
  "minechat_memory_enabled",
  "minechat_image_history",
  "minechat_profile",
  "minechat_custom_instructions",
  "minechat_response_style"
];

function openSettingsModal(section = "general") {
  if (window.innerWidth <= 780) closeSidebar();
  settingsSection = section || "general";
  const wrapper = el("div", { class: "settings-layout" });
  const nav = el("nav", { class: "settings-nav", "aria-label": "Seksionet e cilësimeve" });
  const panel = el("div", { class: "settings-panel", id: "settings-panel" });
  const navButtons = {};
  SETTINGS_SECTIONS.forEach((item) => {
    const button = el("button", { type: "button", class: "settings-nav-item", text: item.label, dataset: { section: item.id } });
    button.addEventListener("click", () => showSettingsSection(item.id, ctx));
    nav.appendChild(button);
    navButtons[item.id] = button;
  });
  const ctx = { nav, panel, navButtons };
  wrapper.append(nav, panel);
  openModal({
    title: "Settings",
    content: wrapper,
    size: "settings",
    actions: [{ label: "Mbyll", onClick: closeModal }]
  });
  showSettingsSection(settingsSection, ctx);
}

function showSettingsSection(id, ctx) {
  const allowed = SETTINGS_SECTIONS.map((item) => item.id);
  settingsSection = allowed.includes(id) ? id : "general";
  Object.entries(ctx.navButtons).forEach(([key, button]) => {
    const active = key === settingsSection;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  ctx.panel.innerHTML = "";
  ctx.panel.scrollTop = 0;
  settingsPanelRefresh = () => {
    if (!modalBackdrop.hidden && document.body.contains(ctx.panel)) showSettingsSection(settingsSection, ctx);
  };
  const builders = {
    general: buildGeneralSection,
    language: buildLanguageSection,
    account: buildAccountSection,
    personalization: buildPersonalizationSection,
    data: buildDataSection,
    security: buildSecuritySection,
    about: buildAboutSection
  };
  (builders[settingsSection] || buildGeneralSection)(ctx.panel);
}

function buildGeneralSection(panel) {
  panel.appendChild(settingHeading("Të përgjithshme", "Preferencat e ndërfaqes dhe të përgjigjeve ruhen në këtë pajisje."));

  const themeSelect = makeSelect(
    [
      { value: "dark", label: "Dark mode" },
      { value: "light", label: "Light mode" }
    ],
    document.body.classList.contains("light") ? "light" : "dark",
    (value) => {
      applyTheme(value);
      showToast(value === "light" ? "Tema: Light mode" : "Tema: Dark mode", "success", 1600);
    },
    "Tema"
  );

  const fontSizeSelect = makeSelect(
    [
      { value: "sm", label: "E vogël" },
      { value: "md", label: "Normale" },
      { value: "lg", label: "E madhe" }
    ],
    prefs.fontSize,
    (value) => {
      prefs.fontSize = value;
      savePref("minechat_font_size", value);
      applyPreferencesToUI();
      showToast("Madhësia e tekstit u ruajt.", "success", 1600);
    },
    "Madhësia e tekstit"
  );

  const animatedToggle = makeToggle(
    prefs.animatedBg,
    (checked) => {
      prefs.animatedBg = checked;
      savePref("minechat_animated_bg", checked ? "on" : "off");
      applyPreferencesToUI();
      showToast(checked ? "Sfondi i animuar u aktivizua." : "Sfondi i animuar u fikur.", "info", 1800);
    },
    "Sfond i animuar"
  );

  const notificationsToggle = makeToggle(
    prefs.notifications,
    async (checked, inputEl) => {
      if (!checked) {
        prefs.notifications = false;
        savePref("minechat_notifications", "off");
        showToast("Njoftimet u fikën.", "info", 1800);
        return;
      }
      if (typeof Notification === "undefined") {
        inputEl.checked = false;
        showToast("Ky shfletues nuk i mbështet njoftimet.", "error", 3200);
        return;
      }
      let permission = Notification.permission;
      if (permission === "default") {
        try {
          permission = await Notification.requestPermission();
        } catch {
          permission = "denied";
        }
      }
      if (permission !== "granted") {
        inputEl.checked = false;
        prefs.notifications = false;
        savePref("minechat_notifications", "off");
        showToast("Leja për njoftime nuk u dha. Lejoji nga cilësimet e shfletuesit.", "error", 4200);
        return;
      }
      prefs.notifications = true;
      savePref("minechat_notifications", "on");
      showToast("Njoftimet u aktivizuan kur tab-i është në sfond.", "success", 2600);
    },
    "Njoftime"
  );

  const hasConfiguredModel = availableModels.some((model) => model.configured);
  const modelOptions = [{ value: "auto", label: "Automatik" }];
  ["fast", "thinking", "pro"].forEach((mode) => {
    const info = availableModels.find((model) => model.id === mode);
    modelOptions.push({
      value: mode,
      label: `${info?.label || mode}${info && info.configured ? "" : " (i pakonfiguruar)"}`,
      disabled: !(info && info.configured)
    });
  });
  const currentDefault = prefs.defaultModel !== "auto" && availableModels.some((model) => model.id === prefs.defaultModel && model.configured)
    ? prefs.defaultModel
    : "auto";
  const defaultModelSelect = makeSelect(
    modelOptions,
    currentDefault,
    (value) => {
      prefs.defaultModel = value;
      savePref("minechat_default_model", value);
      if (value === "auto") {
        showToast("Modeli i paracaktuar: Automatik", "info", 1800);
        return;
      }
      const ok = setModel(value, { silent: true, keepModal: true });
      const label = value === "fast" ? "Bio Fast" : value === "thinking" ? "Bio Thinking" : "Bio Pro";
      showToast(ok ? `Modeli i paracaktuar: ${label}` : "Modeli i zgjedhur nuk është i konfiguruar.", ok ? "success" : "error", 2200);
    },
    "Modeli i paracaktuar"
  );

  panel.appendChild(
    settingGroup(
      "Tema",
      settingRow("Tema", "Dark mode ose Light mode për të gjithë ndërfaqen.", themeSelect)
    )
  );

  panel.appendChild(
    settingGroup(
      "Pamja",
      settingRow("Madhësia e tekstit", "Përshtat madhësinë e mesazheve dhe tekstareve.", fontSizeSelect),
      settingRow("Sfond i animuar", "Fike për të ndaluar lëvizjen e orbeve në sfond (më pak konsum).", animatedToggle)
    )
  );

  panel.appendChild(
    settingGroup(
      "Njoftime",
      settingRow(
        "Njoftime në shfletues",
        "Kur tab-i është në sfond dhe përgjigjja ose imazhi përfundon, shfaqet një njoftim i shfletuesit. Kërkon lejen e shfletuesit.",
        notificationsToggle
      )
    )
  );

  panel.appendChild(
    settingGroup(
      "Modeli i paracaktuar",
      settingRow(
        "Modeli i paracaktuar",
        hasConfiguredModel
          ? "Automatik përdor modelin e fundit të përdorur. Modeli i zgjedhur zbatohet në hapjen e faqes dhe kur nis një bisedë të re. Modelet e pakonfiguruara nuk mund të zgjidhen."
          : "Asnjë model nuk është i konfiguruar në server. Vendos OPENAI_API_KEY dhe modelet në .env lokalisht ose te Variables në Railway.",
        defaultModelSelect
      )
    )
  );
}

function buildLanguageSection(panel) {
  const i18n = window.BioI18n;
  panel.appendChild(
    settingHeading(
      "Gjuha",
      "Zgjidh gjuhën e ndërfaqes së BioChat. Gjuha e përgjigjeve të AI zbulon automatikisht gjuhën e mesazhit tënd të fundit."
    )
  );
  const languages = i18n && typeof i18n.getLanguages === "function"
    ? i18n.getLanguages()
    : [{ code: "sq", nativeName: "Shqip", englishName: "Albanian" }];
  const options = languages.map((lang) => ({
    value: lang.code,
    label: lang.nativeName && lang.englishName && lang.nativeName !== lang.englishName
      ? `${lang.nativeName} — ${lang.englishName}`
      : lang.nativeName || lang.englishName || lang.code
  }));
  const languageSelect = makeSelect(
    options,
    prefs.uiLanguage,
    (value) => {
      prefs.uiLanguage = value;
      savePref("minechat_ui_language", value);
      if (i18n) i18n.setLanguage(value);
      showToast(
        "Gjuha e ndërfaqes u ndryshua. Gjuha e përgjigjeve të AI zbulon automatikisht gjuhën e mesazhit tënd.",
        "success",
        2400
      );
    },
    "Gjuha e ndërfaqes"
  );
  panel.appendChild(
    settingGroup(
      "Gjuha e ndërfaqes",
      settingRow(
        "Gjuha e ndërfaqes",
        "Ndryshon menjëherë të gjithë ndërfaqen: Settings, butonat, menutë, mesazhet, njoftimet dhe gabimet. Ruhet në këtë pajisje edhe pas rifreskimit ose hyrjes përsëri në llogari.",
        languageSelect
      )
    )
  );
  panel.appendChild(
    settingGroup(
      "Gjuha e përgjigjeve të AI",
      settingRow(
        "Zbulim automatik i gjuhës",
        "AI përgjigjet gjithmonë në gjuhën e mesazhit tënd të fundit. Nëse kalon nga shqip në anglisht brenda së njëjtës bisedë, AI kalon automatikisht në anglisht. Nëse kërkon përkthim ose një gjuhë tjetër, zbatohet kërkesa jote. Gjuha e ndërfaqes nuk e detyron AI-në.",
        el("span", { class: "status-pill ok", text: "Automatike" })
      )
    )
  );
}

function saveProfile(next) {
  profile = normalizeProfile(next);
  try {
    scopedSet("minechat_profile", JSON.stringify(profile));
  } catch {
    showToast("Profili nuk mund të ruhet në këtë pajisje.", "error");
  }
  renderAccountUI();
  refreshSettingsPanel();
}

function handleAvatarFile(file) {
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/i.test(String(file.type || ""))) {
    showToast("Zgjidh një foto PNG, JPG ose WEBP.", "error");
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    showToast("Fotoja është shumë e madhe (max 8MB).", "error");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = 128;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const side = Math.min(img.naturalWidth || size, img.naturalHeight || size);
        const sx = ((img.naturalWidth || size) - side) / 2;
        const sy = ((img.naturalHeight || size) - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        saveProfile({ ...profile, avatar: dataUrl });
        showToast("Foto e profilit u ruajt lokalisht.", "success", 2200);
      } catch {
        showToast("Fotoja nuk mund të përpunohej.", "error");
      }
    };
    img.onerror = () => showToast("Skedari nuk është foto e vlefshme.", "error");
    img.src = String(reader.result || "");
  };
  reader.onerror = () => showToast("Fotoja nuk mund të lexohej.", "error");
  reader.readAsDataURL(file);
}

function buildAccountSection(panel) {
  const user = authSession.user;
  panel.appendChild(settingHeading("Llogaria", "Informacioni i llogarisë dhe profili i shfaqur në këtë pajisje."));

  const statusCard = el("div", { class: "account-status-card" });
  statusCard.appendChild(makeAvatarNode(user, "account-avatar large"));
  const statusCopy = el("div", { class: "account-status-copy" });
  statusCopy.appendChild(el("strong", { text: displayNameFor(user) }));
  statusCopy.appendChild(el("small", { text: user ? (user.email || "Pa email nga ofruesi") : "Llogari vizitori (guest) — pa identifikim" }));
  const badge = el("span", { class: `provider-badge${user ? ` ${user.provider}` : " guest"}`, text: user ? `Identifikuar me ${providerLabel(user.provider)}` : "Guest" });
  statusCopy.appendChild(badge);
  statusCard.appendChild(statusCopy);
  panel.appendChild(statusCard);

  const nameInput = el("input", {
    type: "text",
    class: "setting-input",
    id: "account-display-name",
    maxlength: 60,
    placeholder: user ? user.name || "Emri i shfaqur" : "Emri i shfaqur (opsional)",
    value: profile.name || (user ? user.name : ""),
    "aria-label": "Emri i shfaqur"
  });
  const saveNameButton = makeButton("Ruaj", "primary small", () => {
    const nextName = nameInput.value.replace(/\s+/g, " ").trim().slice(0, 60);
    saveProfile({ ...profile, name: nextName });
    showToast(nextName ? "Emri i shfaqur u ruajt." : "Emri i shfaqur u rivendos.", "success", 2000);
  });
  const nameRow = el(
    "div",
    { class: "setting-row" },
    el(
      "div",
      { class: "setting-copy" },
      el("strong", { text: "Emri i shfaqur" }),
      el("small", { text: user ? "Ruhet lokalisht; zbrazja e fushës e kthen te emri i ofruesit." : "Ruhet lokalisht në këtë pajisje për llogarinë e vizitorit." })
    ),
    el("div", { class: "setting-control inline-control" }, nameInput, saveNameButton)
  );

  const emailInput = el("input", {
    type: "email",
    class: "setting-input",
    id: "account-email",
    value: user ? user.email || "" : "",
    placeholder: "Nuk ka email",
    disabled: true,
    readonly: true,
    "aria-label": "Email"
  });
  const emailRow = settingRow(
    "Email",
    user ? "Vjen nga ofruesi i identitetit (Google/Apple) dhe nuk ndryshohet në Bio Chat." : "Email nuk ruhet për vizitorët; jepet vetëm pas identifikimit me Google/Apple.",
    emailInput
  );

  const avatarInput = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp", hidden: true });
  avatarInput.addEventListener("change", () => {
    const file = avatarInput.files && avatarInput.files[0];
    avatarInput.value = "";
    if (file) handleAvatarFile(file);
  });
  const chooseAvatarButton = makeButton("Zgjidh foton", "ghost small", () => avatarInput.click());
  const removeAvatarButton = makeButton("Hiq foton", "ghost small", () => {
    if (!profile.avatar) {
      showToast(user && user.picture ? "Tashmë po përdoret foto e ofruesit." : "Nuk ka foto të personalizuar.", "info", 2000);
      return;
    }
    saveProfile({ ...profile, avatar: "" });
    showToast("Fotoja e personalizuar u hoq.", "info", 2000);
  });
  const avatarPreview = makeAvatarNode(user, "account-avatar large");
  const avatarRow = el(
    "div",
    { class: "setting-row" },
    el(
      "div",
      { class: "setting-copy" },
      el("strong", { text: "Foto e profilit" }),
      el("small", { text: "Fotoja e zgjedhur përmasohet në 128×128 dhe ruhet vetëm lokalisht. Pa foto të personalizuar përdoret fotoja e Google ose iniciali." })
    ),
    el("div", { class: "setting-control inline-control avatar-control" }, avatarPreview, avatarInput, chooseAvatarButton, removeAvatarButton)
  );

  panel.appendChild(settingGroup("Profili", nameRow, emailRow, avatarRow));

  const statusDescription = user
    ? `E identifikuar me ${providerLabel(user.provider)}${user.email ? ` (${user.email})` : ""}. Sesioni ruhet në cookie httpOnly të nënshkruar dhe skadon pas 7 ditësh ose pas Sign out.`
    : "Vizitor (Guest). Bisedat, projektet, memoria dhe udhëzimet ruhen në këtë shfletues nën hapësirën e vizitorit dhe nuk shfaqen si llogari e identifikuar. Për t'i lidhur me një llogari, identifikohu me Google ose Apple.";
  const statusActions = el("div", { class: "inline-control" });
  if (user) statusActions.appendChild(makeButton("Sign out", "danger small", () => signOut()));
  else statusActions.appendChild(makeButton("Sign in", "primary small", () => openAuthModal()));
  panel.appendChild(
    settingGroup(
      "Statusi i llogarisë",
      settingRow(user ? "E identifikuar" : "Vizitor (lokale)", statusDescription, statusActions),
      el("p", {
        class: "setting-note",
        text: "Bisedat e vizitorit dhe të një llogarie të identifikuar ruhen në hapësira të veçanta në këtë shfletues dhe nuk përzihen. Bisedat e vizitorit nuk kalojnë automatikisht në llogari."
      })
    )
  );
}

function buildPersonalizationSection(panel) {
  panel.appendChild(settingHeading("Personalizimi", "Udhëzimet, stili i përgjigjeve dhe memoria dërgohen vetëm me kërkesat e tua të chat-it."));

  const textarea = el("textarea", {
    class: "setting-textarea",
    id: "setting-custom-instructions",
    rows: 5,
    maxlength: 2000,
    placeholder: "P.sh.: Përgjigju gjithmonë në shqip të thjeshtë. Kur shkruaj kod, jep shembull të plotë. Mos përdor shumë emoji."
  });
  textarea.value = customInstructions;
  const counter = el("span", { class: "char-count", text: `${textarea.value.length}/2000` });
  textarea.addEventListener("input", () => { counter.textContent = `${textarea.value.length}/2000`; });
  const saveInstructions = makeButton("Ruaj udhëzimet", "primary small", () => {
    customInstructions = textarea.value.trim().slice(0, 2000);
    try {
      scopedSet("minechat_custom_instructions", customInstructions);
      showToast(customInstructions ? "Udhëzimet e personalizuara u ruajtën." : "Udhëzimet e personalizuara u fshinë.", "success", 2200);
    } catch {
      showToast("Udhëzimet nuk mund të ruhen në këtë pajisje.", "error");
    }
  });

  const instructionsBlock = el(
    "div",
    { class: "setting-block" },
    el("label", { class: "setting-block-label", for: "setting-custom-instructions", text: "Udhëzime të personalizuara (Custom instructions)" }),
    textarea,
    el("div", { class: "setting-block-foot" }, counter, saveInstructions),
    el("small", { class: "setting-note", text: "Ruhen veçmas për llogarinë ose vizitorin aktual. Dërgohen te serveri dhe shtohen te udhëzimet e modelit në çdo kërkesë chat." })
  );
  panel.appendChild(settingGroup("Udhëzimet e personalizuara", instructionsBlock));

  const styleSelect = makeSelect(
    [
      { value: "balanced", label: "Të balancuara (paracaktuar)" },
      { value: "concise", label: "Të shkurtra dhe direkte" },
      { value: "detailed", label: "Të detajuara dhe të strukturuara" }
    ],
    responseStyle,
    (value) => {
      responseStyle = value;
      try {
        scopedSet("minechat_response_style", value);
      } catch {}
      showToast("Stili i përgjigjeve u ruajt.", "success", 1800);
    },
    "Stili i përgjigjeve"
  );
  panel.appendChild(
    settingGroup(
      "Preferencat e përgjigjeve",
      settingRow("Stili i përgjigjeve", "Udhëzon gjatësinë dhe strukturën e përgjigjeve të AI.", styleSelect)
    )
  );

  const memoryToggle = makeToggle(
    memoryEnabled,
    (checked) => {
      memoryEnabled = checked;
      saveMemories();
      syncMemoryUI();
      showToast(checked ? "Memoria u aktivizua." : "Memoria u fikur.", "info", 1800);
    },
    "Memoria"
  );
  const memoryButtons = el("div", { class: "inline-control" });
  memoryButtons.appendChild(makeButton("Menaxho memorien", "ghost small", () => openMemoryModal()));
  memoryButtons.appendChild(
    makeButton(
      "Fshi memorien",
      "danger small",
      () => {
        if (!memories.length) {
          showToast("Memoria është bosh.", "info", 1600);
          return;
        }
        openConfirmDialog({
          title: "Fshi të gjithë memorien?",
          message: `Do të fshihen ${memories.length} elemente të ruajtura në këtë shfletues për llogarinë/vizitorin aktual.`,
          confirmLabel: "Fshi",
          danger: true,
          onConfirm: () => {
            memories = [];
            saveMemories();
            syncMemoryUI();
            showToast("Memoria u pastrua.", "info", 2000);
          }
        });
      },
      { disabled: memories.length === 0 }
    )
  );
  panel.appendChild(
    settingGroup(
      "Memoria",
      settingRow(
        "Memoria inteligjente",
        memoryEnabled
          ? `Aktive — ${memories.length} elemente ruhen në këtë shfletues për këtë llogari/vizitor dhe dërgohen me kërkesat e chat-it.`
          : "Fikur — asnjë informacion nga memoria nuk dërgohet me kërkesat.",
        memoryToggle
      ),
      settingRow("Menaxhimi i memories", "Shto, shiko ose fshi elemente individuale të memories.", memoryButtons)
    )
  );
}

function scopedStorageBytes() {
  let total = 0;
  SCOPED_DATA_KEYS.forEach((key) => {
    try {
      const value = localStorage.getItem(scopedKey(key));
      if (value) total += (value.length + key.length) * 2;
    } catch {}
  });
  return total;
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function exportConversations() {
  if (!conversations.length) {
    showToast("Nuk ka biseda për të eksportuar.", "info", 2000);
    return;
  }
  const payload = {
    app: "Bio Chat",
    version: authSession.version || "2.0.0",
    exportedAt: new Date().toISOString(),
    account: authSession.user
      ? { provider: authSession.user.provider, name: displayNameFor(authSession.user), email: authSession.user.email }
      : { provider: "guest" },
    conversations,
    projects,
    memories,
    imageHistory: imageHistory.map((item) => ({
      prompt: item.prompt,
      size: item.size,
      revisedPrompt: item.revisedPrompt || "",
      url: String(item.url || "").startsWith("data:") ? "[data URL e hequr nga eksporti]" : item.url
    }))
  };
  const date = new Date().toISOString().slice(0, 10);
  downloadTextFile(`biochat-export-${date}.json`, JSON.stringify(payload, null, 2), "application/json");
  showToast(`U eksportuan ${conversations.length} biseda (JSON).`, "success", 2600);
}

function deleteAllConversations() {
  if (busy) {
    showToast("Ndalo përgjigjen aktuale para se të fshish bisedat.", "info", 2600);
    return;
  }
  stopSpeaking();
  conversations = [];
  currentChat = null;
  messagesBox.innerHTML = "";
  welcome.style.display = "block";
  clearPendingImage();
  clearPendingDocument();
  closeChatMenus();
  saveChats();
  renderHistory();
  renderProjects();
  refreshSettingsPanel();
  showToast("Të gjitha bisedat u fshinë.", "info", 2400);
}

async function deleteLocalAccountData() {
  if (busy) {
    showToast("Ndalo përgjigjen aktuale para se të fshish të dhënat.", "info", 2600);
    return;
  }
  const wasSignedIn = !!authSession.user;
  SCOPED_DATA_KEYS.forEach((key) => scopedRemove(key));

  if (wasSignedIn) {
    try {
      await apiFetch("/auth/logout", { method: "POST", headers: { Accept: "application/json" } });
    } catch {}
    authSession.user = null;
    dataScope = "";
    reloadAccountData();
    showToast("Të dhënat lokale të llogarisë u fshinë dhe u shkëputët.", "info", 3600);
    return;
  }

  stopSpeaking();
  conversations = [];
  projects = [];
  memories = [];
  imageHistory = [];
  currentChat = null;
  activeProjectId = null;
  customInstructions = "";
  responseStyle = "balanced";
  memoryEnabled = false;
  profile = { name: "", avatar: "" };
  messagesBox.innerHTML = "";
  welcome.style.display = "block";
  clearPendingImage();
  clearPendingDocument();
  closeChatMenus();
  renderHistory();
  renderProjects();
  syncMemoryUI();
  renderAccountUI();
  refreshSettingsPanel();
  showToast("Të dhënat lokale të vizitorit u fshinë.", "info", 3000);
}

function buildDataSection(panel) {
  panel.appendChild(settingHeading("Kontrolli i të dhënave", "Të dhënat e tua ruhen vetëm në këtë shfletues (localStorage). Serveri nuk ruan biseda në bazë të dhënash."));

  const messageCount = conversations.reduce((total, chat) => total + (Array.isArray(chat.messages) ? chat.messages.length : 0), 0);
  const stats = [
    { label: "Biseda", value: String(conversations.length) },
    { label: "Mesazhe", value: String(messageCount) },
    { label: "Projekte", value: String(projects.length) },
    { label: "Imazhe në historik", value: String(imageHistory.length) },
    { label: "Hapësira lokale", value: formatBytes(scopedStorageBytes()) }
  ];
  const statsGrid = el("div", { class: "stats-grid" });
  stats.forEach((stat) => {
    statsGrid.appendChild(el("div", { class: "stat-card" }, el("strong", { text: stat.value }), el("small", { text: stat.label })));
  });
  panel.appendChild(settingGroup("Përmbledhje", statsGrid));

  panel.appendChild(
    settingGroup(
      "Eksportimi",
      settingRow(
        "Eksporto bisedat",
        "Shkarko një skedar JSON me bisedat, projektet, memorien dhe historikun e imazheve të llogarisë/vizitorit aktual.",
        makeButton("Eksporto JSON", "ghost", () => exportConversations(), { disabled: conversations.length === 0 })
      )
    )
  );

  panel.appendChild(
    settingGroup(
      "Fshirja",
      settingRow(
        "Fshi të gjitha bisedat",
        `Fshin përgjithmonë ${conversations.length} biseda nga ky shfletues për llogarinë/vizitorin aktual. Projektet dhe memoria mbeten.`,
        makeButton(
          "Fshi bisedat",
          "danger",
          () => {
            if (!conversations.length) {
              showToast("Nuk ka biseda për të fshirë.", "info", 1800);
              return;
            }
            openConfirmDialog({
              title: "Fshi të gjitha bisedat?",
              message: `Do të fshihen përgjithmonë ${conversations.length} biseda nga ky shfletues. Ky veprim nuk mund të kthehet.`,
              confirmLabel: "Fshi të gjitha",
              danger: true,
              onConfirm: deleteAllConversations
            });
          },
          { disabled: conversations.length === 0 }
        )
      ),
      settingRow(
        authSession.user ? "Fshi llogarinë lokale dhe të dhënat" : "Fshi llogarinë lokale (vizitor) dhe të dhënat",
        authSession.user
          ? "Fshin të gjitha të dhënat e ruajtura lokalisht për këtë llogari në këtë shfletues dhe të shkëput nga sesioni. Llogaria te Google/Apple/OpenAI nuk fshihet."
          : "Fshin të gjitha bisedat, projektet, memorien, imazhet, profilin dhe udhëzimet e vizitorit nga ky shfletues. Preferencat e pajisjes (tema, gjuha) mbeten.",
        makeButton("Fshi të dhënat", "danger", () => {
          openConfirmDialog({
            title: authSession.user ? "Fshi llogarinë lokale?" : "Fshi të dhënat e vizitorit?",
            message: authSession.user
              ? "Të gjitha bisedat, projektet, memoria, imazhet, profili dhe udhëzimet e kësaj llogarie në këtë shfletues do të fshihen përgjithmonë dhe do të shkëputesh. Ky veprim nuk mund të kthehet."
              : "Të gjitha bisedat, projektet, memoria, imazhet, profili dhe udhëzimet e vizitorit në këtë shfletues do të fshihen përgjithmonë. Ky veprim nuk mund të kthehet.",
            confirmLabel: "Fshi përgjithmonë",
            danger: true,
            onConfirm: () => { deleteLocalAccountData(); }
          });
        })
      )
    )
  );
}

function buildSecuritySection(panel) {
  const user = authSession.user;
  panel.appendChild(settingHeading("Siguria", "Identifikimi, sesioni dhe fjalëkalimet."));

  const providers = authSession.providers || {};
  const googleStatus = providers.google?.configured ? "I konfiguruar në server" : "I pakonfiguruar në server";
  const appleStatus = providers.apple?.configured ? "I konfiguruar në server" : "I pakonfiguruar në server";

  const signOutWrap = el("div", { class: "inline-control" });
  if (user) signOutWrap.appendChild(makeButton("Sign out", "danger small", () => signOut()));
  else signOutWrap.appendChild(makeButton("Sign in", "primary small", () => openAuthModal()));

  panel.appendChild(
    settingGroup(
      "Identifikimi",
      settingRow(
        "Statusi",
        user
          ? `E identifikuar me ${providerLabel(user.provider)}${user.email ? ` si ${user.email}` : ""}.`
          : "Vizitor — asnjë llogari e identifikuar në këtë shfletues.",
        signOutWrap
      ),
      settingRow(
        "Fjalëkalimi",
        user
          ? "Bio Chat nuk ruan asnjë fjalëkalim. Fjalëkalimi menaxhohet nga ofruesi i identitetit (Google ose Apple)."
          : "Llogaria lokale e vizitorit nuk ka fjalëkalim. Për identifikim të sigurt përdor Google ose Apple OAuth.",
        el("span", { class: "status-pill", text: user ? "OAuth" : "Pa fjalëkalim" })
      ),
      settingRow("Google OAuth", "Identifikim me Google (Google Identity Services popup; verifikim ID token në server).", el("span", { class: `status-pill${providers.google?.configured ? " ok" : ""}`, text: googleStatus })),
      settingRow("Apple OAuth", "Identifikim me Apple (Service ID + çelës .p8 në server; kërkon HTTPS).", el("span", { class: `status-pill${providers.apple?.configured ? " ok" : ""}`, text: appleStatus }))
    )
  );

  panel.appendChild(
    settingGroup(
      "Sesionet aktive",
      settingRow(
        "Sesioni aktual",
        user
          ? "Ky shfletues · cookie httpOnly, SameSite=Lax dhe Secure në HTTPS · i nënshkruar nga serveri · skadon pas 7 ditësh."
          : "Vizitor · asnjë sesion i identifikuar nuk është aktiv në këtë shfletues.",
        el("span", { class: "status-pill ok", text: "Ky shfletues" })
      ),
      el("p", {
        class: "setting-note",
        text: "Serveri nuk ruan një bazë të dhënash me sesione, prandaj nuk shfaqet një listë e pajisjeve të tjera të identifikuara. Sign out fshin cookie-n e sesionit në këtë shfletues; për të shkëputur pajisje të tjera, dil nga llogaria atje."
      }),
      user ? el("p", { class: "setting-note", text: "Për siguri më të lartë në prodhim, vendos SESSION_SECRET në Railway Variables që cookie-t e nënshkruara të mos pavlefshmëzohen pas çdo rinisjeje." }) : null
    )
  );
}

function buildAboutSection(panel) {
  panel.appendChild(settingHeading("Rreth Bio Chat", "Informacion mbi aplikacionin, versionin dhe politikat."));

  const brand = el("div", { class: "about-brand" });
  const mark = el("span", { class: "brand-mark large", "aria-hidden": "true" });
  mark.innerHTML = BIO_LOGO_SVG;
  const brandCopy = el(
    "div",
    {},
    el("strong", { text: "Bio Chat" }),
    el("small", { text: `Version ${authSession.version || "2.0.0"} · Node.js + Express · OpenAI Responses API & Images API` })
  );
  brand.append(mark, brandCopy);
  panel.appendChild(brand);

  const buttons = el(
    "div",
    { class: "about-actions" },
    makeButton("Privacy Policy", "ghost", () => openPolicyModal("privacy")),
    makeButton("Terms of Service", "ghost", () => openPolicyModal("terms")),
    makeButton("Help & Support", "primary", () => openPolicyModal("help"))
  );
  panel.appendChild(settingGroup("Dokumentet dhe ndihma", buttons));

  const configured = availableModels.filter((model) => model.configured).map((model) => model.label);
  panel.appendChild(
    settingGroup(
      "Statusi i konfigurimit",
      settingRow(
        "Ofruesi AI",
        configured.length
          ? `OpenAI — modelet e konfiguruara: ${configured.join(", ")}.`
          : "OpenAI — asnjë model nuk është i konfiguruar në server (.env lokalisht ose Railway Variables).",
        el("span", { class: `status-pill${configured.length ? " ok" : ""}`, text: configured.length ? "Aktiv" : "I pakonfiguruar" })
      ),
      settingRow(
        "Të dhënat e bisedave",
        "Ruhen në localStorage të këtij shfletuesi, të ndara sipas llogarisë/vizitorit.",
        el("span", { class: "status-pill ok", text: "Lokale" })
      )
    )
  );
}

const POLICY_DOCS = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        heading: "1. Të dhënat që ruhen në pajisjen tënde",
        paragraphs: [
          "Bio Chat ruan në localStorage të këtij shfletuesi: bisedat, projektet, memorien, historikun e imazheve, preferencat, profilin lokal (emri i shfaqur dhe foto e përmasuar) dhe udhëzimet e personalizuara.",
          "Për përdoruesit e identifikuar, këto të dhëna ruhen nën një hapësirë të veçantë të lidhur me llogarinë; vizitorët kanë hapësirën e tyre. Bisedat e vizitorit nuk kalojnë automatikisht në llogari."
        ]
      },
      {
        heading: "2. Të dhënat e dërguara serverit dhe OpenAI",
        paragraphs: [
          "Kur dërgoni një mesazh, serveri Bio Chat i përcjell API-t të OpenAI mesazhet e bisedës, imazhet ose dokumentet e bashkangjitura, elementet e memories (nëse memoria është aktive), gjuhën e zgjedhur, stilin e përgjigjeve dhe udhëzimet e personalizuara, vetëm për të gjeneruar përgjigjen ose imazhin e kërkuar.",
          "Serveri nuk ruan bisedat, imazhet e gjeneruara apo dokumentet në një bazë të dhënash. Përpunimi nga OpenAI mbulohet nga politikat e OpenAI."
        ]
      },
      {
        heading: "3. Identifikimi (Google / Apple OAuth)",
        paragraphs: [
          "Kur identifikoheni me Google ose Apple, serveri merr nga ofruesi emrin, emailin dhe (për Google) foton e profilit, dhe krijon një cookie sesioni httpOnly të nënshkruar nga serveri. Cookie përmban identifikuesin e llogarisë, ofruesin, emrin, emailin dhe foton.",
          "Bio Chat nuk ruan fjalëkalime dhe nuk merr fjalëkalimin tuaj të Google ose Apple. Serveri përdor çelësat OAuth vetëm për shkëmbimin e kodit të autorizimit."
        ]
      },
      {
        heading: "4. Palët e treta dhe kërkesat e rrjetit",
        paragraphs: [
          "OpenAI: përpunon kërkesat e chat-it dhe të gjenerimit të imazheve. Google Fonts: faqja ngarkon fontin Manrope nga fonts.googleapis.com. Google Identity / Apple: vetëm kur zgjidhni identifikimin përkatës.",
          "Nuk ka reklama, rrjet sociale të integruara ose gjurmues të palëve të treta në kodin e Bio Chat."
        ],
        links: [
          { label: "Politika e privatësisë e OpenAI", href: "https://openai.com/policies/privacy-policy/" },
          { label: "Privatësia e Google", href: "https://policies.google.com/privacy" },
          { label: "Privatësia e Apple", href: "https://www.apple.com/legal/privacy/" }
        ]
      },
      {
        heading: "5. Kontrolli dhe fshirja e të dhënave",
        paragraphs: [
          "Në Settings → DATA CONTROLS mund të shikoni përmbledhjen, të eksportoni bisedat në JSON, të fshini të gjitha bisedat ose të fshini llogarinë/të dhënat lokale. Fshirja e llogarisë lokale nuk fshin llogarinë tuaj te Google, Apple ose OpenAI.",
          "Mund të dilni nga llogaria në çdo moment (Sign out); kjo fshin cookie-n e sesionit në këtë shfletues. Pastrimi i të dhënave të sajtit në shfletues fshin të gjitha të dhënat lokale."
        ]
      }
    ]
  },
  terms: {
    title: "Terms of Service",
    sections: [
      {
        heading: "1. Pranimi i kushteve",
        paragraphs: ["Duke përdorur Bio Chat pranoni këto kushte. Nëse nuk jeni dakord, mos e përdorni shërbimin."]
      },
      {
        heading: "2. Përshkrimi i shërbimit",
        paragraphs: [
          "Bio Chat është një ndërfaqe chat dhe gjenerimi imazhesh me AI që përdor API-n e OpenAI. Përgjigjet gjenerohen automatikisht dhe mund të përmbajnë gabime, informacion të vjetruar ose të paplotë.",
          "Përgjigjet nuk përbëjnë këshillë mjekësore, ligjore, financiare ose profesionale. Verifikoni informacionin e rëndësishëm."
        ]
      },
      {
        heading: "3. Përdorimi i lejuar",
        paragraphs: [
          "Nuk lejohet përdorimi i Bio Chat për aktivitete të paligjshme, dëmtuese ose mashtruese, për të shkelur të drejtat e të tjerëve, për të krijuar përmbajtje të ndaluar nga politikat e OpenAI, ose për të tentuar të anashkaloni kufizimet e sigurisë ose të serverit.",
          "Përdorimi duhet të respektojë gjithashtu kushtet dhe politikat e përdorimit të OpenAI."
        ]
      },
      {
        heading: "4. Llogaria dhe të dhënat lokale",
        paragraphs: [
          "Mund të përdorni Bio Chat si vizitor ose të identifikoheni me Google/Apple OAuth. Ju jeni përgjegjës për pajisjen dhe shfletuesin ku ruhen të dhënat lokale.",
          "Llogaria lokale është ruajtja e të dhënave në këtë shfletues; fshirja e saj nuk fshin llogarinë tuaj te ofruesit e identifikimit ose te OpenAI."
        ]
      },
      {
        heading: "5. Përmbajtja dhe disponueshmëria",
        paragraphs: [
          "Ju mbani të drejtat mbi përmbajtjen që dërgoni. Shërbimi ofrohet \"si është\" dhe \"sipas disponueshmërisë\", pa garanci; mund të kufizohet ose ndërpritet për shkak të kuotave, konfigurimit ose mirëmbajtjes.",
          "Bio Chat dhe ofruesit e tij nuk përgjegjësohen për dëme që rrjedhin nga përdorimi i përgjigjeve të gjeneruara ose nga ndërprerja e shërbimit, në masën e lejuar nga ligji."
        ]
      },
      {
        heading: "6. Ndryshimet",
        paragraphs: ["Këto kushte mund të përditësohen. Vazhdimi i përdorimit pas ndryshimeve përbën pranim të kushteve të reja."]
      }
    ]
  },
  help: {
    title: "Help & Support",
    sections: [
      {
        heading: "Pyetje të shpeshta",
        paragraphs: [
          "Pse nuk marr përgjigje nga AI? — Kontrolloni që OPENAI_API_KEY dhe modelet (FAST_MODEL, THINKING_MODEL, PRO_MODEL) janë konfiguruar në server (.env lokalisht ose Variables në Railway) dhe që llogaria OpenAI ka akses/billing.",
          "Ku ruhen bisedat e mia? — Vetëm në këtë shfletues (localStorage), të ndara sipas llogarisë ose vizitorit. Serveri nuk ruan biseda.",
          "Si t'i fshij të dhënat? — Settings → DATA CONTROLS → Fshi bisedat ose Fshi të dhënat. Për të shkëputur llogarinë: Sign out.",
          "Si të ndryshoj gjuhën ose stilin e përgjigjeve? — Settings → GENERAL (gjuha) dhe Settings → PERSONALIZATION (stili, udhëzimet e personalizuara, memoria).",
          "Pse butoni Google/Apple nuk identifikohet? — Kredencialet OAuth duhet të vendosen në server; shihni konfigurimin më poshtë. Pa to, Bio Chat shfaq një mesazh konfigurimi dhe nuk simulon hyrje."
        ]
      },
      {
        heading: "Lidhje të dobishme",
        paragraphs: ["Për çështje llogarie OpenAI, faturimi ose ndërprerje shërbimi, përdorni faqet zyrtare të OpenAI."],
        links: [
          { label: "OpenAI Help Center", href: "https://help.openai.com" },
          { label: "OpenAI Status", href: "https://status.openai.com" },
          { label: "OpenAI API Keys", href: "https://platform.openai.com/api-keys" },
          { label: "Google Cloud Credentials", href: "https://console.cloud.google.com/apis/credentials" },
          { label: "Apple Developer Identifiers", href: "https://developer.apple.com/account/resources/identifiers/list" }
        ]
      }
    ]
  }
};

function buildHelpActions() {
  const box = el("div", { class: "help-actions" });
  box.appendChild(el("h3", { text: "Konfigurimi aktual" }));

  const configured = availableModels.filter((model) => model.configured);
  box.appendChild(
    el("p", {
      text: configured.length
        ? `Modelet e konfiguruara: ${configured.map((model) => model.label).join(", ")}.`
        : "Asnjë model AI nuk është i konfiguruar. Vendos OPENAI_API_KEY dhe FAST_MODEL / THINKING_MODEL / PRO_MODEL në .env lokalisht ose te Variables në Railway, pastaj rinis serverin."
    })
  );

  const providers = authSession.providers || {};
  box.appendChild(
    el("p", {
      text: `Identifikimi: Google — ${providers.google?.configured ? "i konfiguruar" : "i pakonfiguruar"}; Apple — ${providers.apple?.configured ? "i konfiguruar" : "i pakonfiguruar"}.`
    })
  );

  const actions = el("div", { class: "inline-control" });
  actions.appendChild(makeButton("Konfigurimi i Google", "ghost small", () => showProviderSetupModal("google")));
  actions.appendChild(makeButton("Konfigurimi i Apple", "ghost small", () => showProviderSetupModal("apple")));
  actions.appendChild(makeButton("Hap cilësimet", "primary small", () => openSettingsModal("general")));
  box.appendChild(actions);
  return box;
}

function openPolicyModal(kind) {
  const doc = POLICY_DOCS[kind] || POLICY_DOCS.help;
  const wrapper = el("div", { class: "policy-doc" });
  doc.sections.forEach((section) => {
    wrapper.appendChild(el("h3", { text: section.heading }));
    (section.paragraphs || []).forEach((paragraph) => wrapper.appendChild(el("p", { text: paragraph })));
    if (Array.isArray(section.links) && section.links.length) {
      const linkRow = el("div", { class: "policy-links" });
      section.links.forEach((link) => {
        linkRow.appendChild(el("a", { href: link.href, target: "_blank", rel: "noopener noreferrer", text: link.label }));
      });
      wrapper.appendChild(linkRow);
    }
  });
  if (kind === "help") wrapper.appendChild(buildHelpActions());
  openModal({
    title: doc.title,
    content: wrapper,
    size: "wide",
    actions: [{ label: "Mbyll", className: "primary", onClick: closeModal }]
  });
}

function openAccountModal() {
  if (authSession.user) openSettingsModal("account");
  else openAuthModal();
}

/* ---------- UI CONTROLS ---------- */

function setSidebar(closed, persist = true) {
  const sidebar = document.getElementById("sidebar");
  sidebar.classList.toggle("closed", closed);
  document.body.classList.toggle("sidebar-open", !closed && window.innerWidth <= 780);
  if (persist) {
    localStorage.setItem("minechat_sidebar", closed ? "closed" : "open");
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  setSidebar(!sidebar.classList.contains("closed"));
}

function openSidebar() {
  setSidebar(false);
}

function closeSidebar() {
  setSidebar(true);
}

function toggleTheme() {
  applyTheme(document.body.classList.contains("light") ? "dark" : "light");
}

function searchChats() {
  if (window.innerWidth <= 780) openSidebar();
  if (historySearchWrap.hidden) {
    historySearchWrap.hidden = false;
    historySearchInput.value = historyFilter;
    setTimeout(() => historySearchInput.focus(), 0);
  } else {
    historySearchWrap.hidden = true;
    historySearchInput.value = "";
    historyFilter = "";
    renderHistory();
  }
}

/* ---------- ATTACHMENT MENU + COMPOSER ---------- */

function closeAttachmentMenu() {
  if (!attachmentMenu || attachmentMenu.hidden) return;
  attachmentMenu.hidden = true;
  attachmentButton.setAttribute("aria-expanded", "false");
}

function openAttachmentMenu() {
  if (!attachmentMenu || busy) return;
  attachmentMenu.hidden = false;
  attachmentButton.setAttribute("aria-expanded", "true");
  attachmentMenu.querySelector("button")?.focus();
}

function toggleAttachmentMenu() {
  if (!attachmentMenu || busy) return;
  if (attachmentMenu.hidden) openAttachmentMenu();
  else closeAttachmentMenu();
}

async function pasteFromClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    if (text && text.trim()) insertIntoInput(text.trim());
    else showToast("Clipboard-i është bosh.", "info");
  } catch {
    input.focus();
    showToast("Nuk mund të lexohet clipboard-i. Ngjit me Ctrl+V.", "info", 2800);
  }
}

function suggest(text) {
  if (busy) return;
  input.value = text;
  resizeInput();
  syncSendState();
  submitComposer();
}

function submitComposer() {
  if (busy) {
    stopGeneration();
    return false;
  }
  if (documentLoading) {
    showToast("Dokumenti po lexohet ende. Prit pak.", "info");
    return false;
  }

  const raw = input.value.trim();
  const attachedImage = pendingImage;
  const attachedDocument = pendingDocument;
  if (!raw && !attachedImage && !attachedDocument) return false;

  stopListening();
  closeAttachmentMenu();

  const imagePrefix = /^\/image\s+/i;
  const wantsImageGeneration = !attachedImage && !attachedDocument && (imageMode || imagePrefix.test(raw));
  const text = wantsImageGeneration ? raw.replace(imagePrefix, "").trim() : raw;

  if (wantsImageGeneration && !text) {
    showToast("Shkruaj një përshkrim për imazhin.", "info");
    return false;
  }

  clearInput();
  clearPendingImage();
  if (attachedDocument) clearPendingDocument();

  if (wantsImageGeneration) sendImageRequest(text);
  else sendMessage(text, attachedImage, attachedDocument);
  return true;
}


/* ---------- EVENT WIRING + INIT ---------- */

function init() {
  if (window.BioI18n) window.BioI18n.setLanguage(prefs.uiLanguage, { silent: true });
  applyTheme(localStorage.getItem("minechat_theme") === "light" ? "light" : "dark");
  applyPreferencesToUI();
  const storedSidebar = localStorage.getItem("minechat_sidebar");
  const mobileAtInit = window.innerWidth <= 780;
  setSidebar(mobileAtInit ? true : storedSidebar === "closed", false);

  let lastViewportHeight = syncViewportHeight();
  let wasMobileViewport = mobileAtInit;

  function handleViewportChange() {
    const isMobile = window.innerWidth <= 780;
    const sidebar = document.getElementById("sidebar");
    if (isMobile !== wasMobileViewport) {
      if (isMobile) {
        sidebar.classList.add("closed");
        document.body.classList.remove("sidebar-open");
      } else {
        sidebar.classList.toggle("closed", localStorage.getItem("minechat_sidebar") === "closed");
        document.body.classList.remove("sidebar-open");
      }
      wasMobileViewport = isMobile;
    }
    document.body.classList.toggle("sidebar-open", !sidebar.classList.contains("closed") && isMobile);
    updateViewportHeight();
    resizeInput();
  }

  function updateViewportHeight() {
    const nextHeight = syncViewportHeight();
    const shrunk = nextHeight < lastViewportHeight - 80;
    lastViewportHeight = nextHeight;
    return shrunk;
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => {
      const shrunk = updateViewportHeight();
      if (shrunk && document.activeElement === input) {
        requestAnimationFrame(() => scrollToBottom(true));
      }
    });
    window.visualViewport.addEventListener("scroll", () => {
      if (window.visualViewport && window.visualViewport.offsetTop) window.scrollTo(0, 0);
    });
  }

  const savedModel = localStorage.getItem("minechat_model");
  if (savedModel) {
    const hasOption = Array.from(modelSelector.options).some((option) => option.value === savedModel);
    if (hasOption) modelSelector.value = savedModel;
  }

  modelSelector.addEventListener("change", () => {
    if (modelSelector.value) localStorage.setItem("minechat_model", modelSelector.value);
    syncComposerMode();
    syncWebSearchButton();
  });

  if (modeChatButton) modeChatButton.addEventListener("click", () => selectChatMode("fast"));
  if (modeThinkButton) modeThinkButton.addEventListener("click", () => selectChatMode("thinking"));

  historySearchInput.addEventListener("input", () => {
    historyFilter = historySearchInput.value;
    renderHistory();
  });

  historySearchClear.addEventListener("click", () => {
    historySearchInput.value = "";
    historyFilter = "";
    renderHistory();
    historySearchInput.focus();
  });

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeModal();
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".history-more") && !event.target.closest(".history-menu")) {
      closeChatMenus();
    }
    if (!event.target.closest("#attachment-menu") && !event.target.closest("#attach-button")) {
      closeAttachmentMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      if (!modalBackdrop.hidden || !cameraModal.hidden) return;
      event.preventDefault();
      searchChats();
      return;
    }
    if (event.key !== "Escape") return;

    if (!cameraModal.hidden) {
      closeCameraModal();
      return;
    }
    if (!modalBackdrop.hidden) {
      closeModal();
      return;
    }
    if (speakingButton) {
      stopSpeaking();
      return;
    }

    closeChatMenus();
    closeAttachmentMenu();
    stopListening();
    if (window.innerWidth <= 780 && document.body.classList.contains("sidebar-open")) {
      closeSidebar();
    }
  });

  window.addEventListener("beforeunload", () => {
    stopCameraStream();
    stopSpeaking();
    runModalCleanup();
  });

  window.addEventListener("resize", handleViewportChange);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitComposer();
  });

  input.addEventListener("input", () => {
    resizeInput();
    syncSendState();
  });

  input.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitComposer();
    }
  });

  input.addEventListener("paste", async (event) => {
    const items = Array.from(event.clipboardData?.items || []);
    for (const item of items) {
      if (item.kind === "file" && String(item.type || "").startsWith("image/")) {
        const file = item.getAsFile();
        if (!file) continue;
        event.preventDefault();
        try {
          const ok = await readImageFile(file);
          if (ok) showToast("Imazhi nga clipboard-i u shtua.", "success", 2200);
        } catch (error) {
          showToast(friendlyError(error), "error");
        }
        return;
      }
    }
  });

  attachmentButton.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleAttachmentMenu();
  });

  attachmentMenu.addEventListener("click", (event) => {
    const button = event.target.closest("[data-attachment]");
    if (!button) return;
    event.stopPropagation();
    closeAttachmentMenu();
    const kind = button.dataset.attachment;
    if (kind === "paste") pasteFromClipboard();
    else if (kind === "image") {
      setImageMode(true);
      input.focus();
    } else if (kind === "camera") openCamera();
    else if (kind === "gallery") galleryInput.click();
    else if (kind === "document" || kind === "file") documentInput.click();
  });

  imageModeButton.addEventListener("click", () => {
    setImageMode(!imageMode);
    input.focus();
  });
  webSearchButton.addEventListener("click", toggleWebSearch);

  cameraButton.addEventListener("click", openCamera);
  galleryButton.addEventListener("click", () => galleryInput.click());

  galleryInput.addEventListener("change", async () => {
    const file = galleryInput.files && galleryInput.files[0];
    galleryInput.value = "";
    if (!file) return;
    try {
      const ok = await readImageFile(file);
      if (ok) showToast("Imazhi u shtua. Shkruaj një pyetje ose dërgo direkt.", "success", 2400);
    } catch (error) {
      openModal({
        title: "Gabim",
        content: friendlyError(error),
        actions: [{ label: "OK", className: "primary", onClick: closeModal }]
      });
    }
  });

  pendingImageRemove.addEventListener("click", clearPendingImage);

  documentInput.addEventListener("change", () => {
    const file = documentInput.files && documentInput.files[0];
    documentInput.value = "";
    if (file) handleDocumentFile(file);
  });

  pendingDocumentRemove.addEventListener("click", clearPendingDocument);

  cameraClose.addEventListener("click", closeCameraModal);
  cameraCancel.addEventListener("click", closeCameraModal);
  cameraCapture.addEventListener("click", captureCameraPhoto);
  cameraModal.addEventListener("click", (event) => {
    if (event.target === cameraModal) closeCameraModal();
  });

  micButton.addEventListener("click", () => {
    if (listening) stopListening();
    else startListening();
  });

  projectBannerClear.addEventListener("click", () => setActiveProject(null));

  messagesBox.addEventListener("click", async (event) => {
    const button = event.target.closest(".code-copy");
    if (!button) return;
    const code = button.closest(".code-block")?.querySelector("pre code")?.textContent || "";
    const ok = await copyText(code);
    button.textContent = ok ? "Kopjuar" : "Dështoi";
    button.classList.toggle("copied", ok);
    setTimeout(() => {
      button.textContent = "Kopjo";
      button.classList.remove("copied");
    }, 1400);
  });

  setupSpeechRecognition();
  syncComposerMode();
  setImageMode(false);
  resizeInput();
  renderPendingDocument();
  renderProjects();
  syncMemoryUI();
  syncWebSearchButton();
  syncSendState();
  renderHistory();
  loadModels();
  renderAccountUI();
  syncModeSwitch();
  initAuth();
}

init();
