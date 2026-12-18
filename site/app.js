"use strict";

const COMPONENTS = [
  { type: 1, label: "Action Row", group: "Layout", icon: "rows" },
  { type: 9, label: "Section", group: "Layout", icon: "section" },
  { type: 10, label: "Text Display", group: "Content", icon: "text" },
  { type: 14, label: "Separator", group: "Layout", icon: "separator" },
  { type: 17, label: "Container", group: "Layout", icon: "container" },
  { type: 24, label: "Collapsible", group: "Layout", icon: "collapse" },
  { type: 2, label: "Button", group: "Interactive", icon: "button" },
  { type: 3, label: "String Select", group: "Interactive", icon: "select" },
  { type: 5, label: "User Select", group: "Interactive", icon: "user" },
  { type: 6, label: "Role Select", group: "Interactive", icon: "role" },
  { type: 7, label: "Mentionable Select", group: "Interactive", icon: "mention" },
  { type: 8, label: "Channel Select", group: "Interactive", icon: "channel" },
  { type: 25, label: "Overflow Menu", group: "Interactive", icon: "menu" },
  { type: 26, label: "Menu Action Item", group: "Interactive", icon: "button" },
  { type: 4, label: "Text Input", group: "Modal fields", icon: "input" },
  { type: 18, label: "Label", group: "Modal fields", icon: "label" },
  { type: 19, label: "File Upload", group: "Modal fields", icon: "upload" },
  { type: 21, label: "Radio Group", group: "Modal fields", icon: "radio" },
  { type: 22, label: "Checkbox Group", group: "Modal fields", icon: "checklist" },
  { type: 23, label: "Checkbox", group: "Modal fields", icon: "checkbox" },
  { type: 28, label: "Color Picker", group: "Modal fields", icon: "color" },
  { type: 11, label: "Thumbnail", group: "Media", icon: "image" },
  { type: 12, label: "Media Gallery", group: "Media", icon: "gallery" },
  { type: 13, label: "File", group: "Media", icon: "file" },
];

const MODAL_TYPES = new Set([3, 4, 5, 6, 7, 8, 10, 18, 19, 21, 22, 23, 28]);
const MODAL_ONLY_TYPES = new Set([4, 18, 19, 21, 22, 23, 28]);
const ICONS = {
  rows: '<rect x="3" y="4" width="14" height="4" rx="1"/><rect x="3" y="12" width="6" height="4" rx="1"/><rect x="11" y="12" width="6" height="4" rx="1"/>',
  section: '<path d="M3 4h8v6H3zM3 13h8M3 16h6"/><path d="M14 4h3v7h-3z"/>',
  text: '<path d="M3 5h14M10 5v11m-4 0h8M6 9h8"/>',
  separator: '<path d="M3 6h14M3 14h14"/>',
  container: '<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M6 7h8M6 10h8M6 13h5"/>',
  button: '<rect x="2.5" y="5" width="15" height="10" rx="3"/><path d="M7 10h6"/>',
  select: '<rect x="3" y="4" width="14" height="12" rx="2"/><path d="m7 9 3 3 3-3"/>',
  user: '<circle cx="8" cy="7" r="3"/><path d="M3 16c.5-3 2-4 5-4s4.5 1 5 4m1-8 2 2 2-2"/>',
  role: '<path d="M10 2.5 17 6v5c0 3-3 5-7 6.5C6 16 3 14 3 11V6l7-3.5Z"/><path d="m7 10 2 2 4-4"/>',
  mention: '<circle cx="8" cy="10" r="6"/><path d="M8 7v4l2 1m3-4v3a2 2 0 0 0 4 0V10a7 7 0 1 0-2 5"/>',
  channel: '<path d="M3 5h14M3 10h14M3 15h14"/><path d="m7 3-2 14m9-14-2 14"/>',
  input: '<rect x="2.5" y="5" width="15" height="10" rx="2"/><path d="M6 8v4m-2-2h4m2-2v.1m3 0v.1"/>',
  label: '<path d="M3 5h14M3 9h9M3 13h7"/>',
  upload: '<path d="M10 12V3m-3 3 3-3 3 3"/><path d="M4 11v5a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-5"/>',
  radio: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="14" r="2"/><path d="M11 6h6m-6 8h6"/>',
  checklist: '<path d="m3 6 1.5 1.5L7 5m-4 7 1.5 1.5L7 11m4-5h6m-6 7h6"/>',
  checkbox: '<rect x="3" y="3" width="14" height="14" rx="3"/><path d="m6 10 2.5 2.5L14 7"/>',
  image: '<rect x="2.5" y="3" width="15" height="14" rx="2"/><circle cx="7" cy="8" r="1.5"/><path d="m4 15 4-4 3 3 2-2 3 3"/>',
  gallery: '<rect x="2.5" y="3" width="15" height="14" rx="2"/><path d="m4 14 3-3 3 3 3-5 3 5"/>',
  file: '<path d="M5 2.5h7l4 4V17H5z"/><path d="M12 2.5V7h4M8 11h5m-5 3h5"/>',
  collapse: '<path d="M3 5h14M3 10h14M3 15h14"/><path d="m8 8 2 2 2-2"/>',
  menu: '<circle cx="10" cy="4" r="1"/><circle cx="10" cy="10" r="1"/><circle cx="10" cy="16" r="1"/>',
  color: '<path d="M10 3a7 7 0 1 0 0 14h1.2a1.8 1.8 0 0 0 1.2-3.1 1.4 1.4 0 0 1 .9-2.4h1.2A3.5 3.5 0 0 0 18 8C17 5 14 3 10 3Z"/><circle cx="6.5" cy="9" r=".7"/><circle cx="9" cy="6.5" r=".7"/><circle cx="13" cy="7" r=".7"/>',
};

const STORAGE_KEY = "discord-components-v2-studio";
const SAMPLE_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Crect width='128' height='128' rx='22' fill='%235865f2'/%3E%3Ccircle cx='64' cy='48' r='24' fill='%23c9cdfc'/%3E%3Cpath d='M18 120c4-26 20-40 46-40s42 14 46 40' fill='%23c9cdfc'/%3E%3C/svg%3E";
const STARTER = [
  {
    type: 17,
    accent_color: 5793266,
    components: [
      { type: 10, content: "## Welcome to the playground" },
      { type: 14, divider: true, spacing: 1 },
      { type: 10, content: "Design a message with **Discord Components V2**. Select any component to edit it, or drag components in from the sidebar." },
      { type: 1, components: [{ type: 2, style: 1, label: "Explore components", custom_id: "explore" }, { type: 2, style: 2, label: "View docs", custom_id: "docs" }] },
    ],
  },
];
const STARTER_MODAL = [
  { type: 18, label: "What should we improve?", description: "Share a specific detail.", component: { type: 4, custom_id: "feedback", style: 2, placeholder: "Your feedback", required: true, min_length: 10 } },
  { type: 18, label: "Choose a category", component: { type: 3, custom_id: "category", placeholder: "Select one", options: [{ label: "Components", value: "components" }, { label: "Documentation", value: "docs" }] } },
];
let nextId = 1;
let currentLanguage = "json";
let currentMode = "message";
let zoom = 100;
let toastTimer;
let draggingId = null;
let dragHandled = false;
let selectedId = null;
let model = loadModel();
let modalModel = loadModalModel();
let modalMeta = loadModalMeta();

function uid() { return `component-${nextId++}`; }

function hydrate(list) {
  const hydrated = (Array.isArray(list) ? list : []).map((item) => {
    const node = { ...item, id: uid() };
    if (Array.isArray(item.components)) node.components = hydrate(item.components);
    if (Array.isArray(item.items)) {
      node.items = item.items.map((entry) => {
        const hydrated = { ...entry, id: entry.id || uid() };
        if (item.type === 24) hydrated.components = hydrate(entry.components);
        else delete hydrated.components;
        return hydrated;
      });
    }
    if (Array.isArray(item.groups)) node.groups = item.groups.map((group) => ({ ...group, components: hydrate(group.components) }));
    if (item.accessory && typeof item.accessory === "object") node.accessory = hydrate([item.accessory])[0];
    if (item.component && typeof item.component === "object") node.component = hydrate([item.component])[0];
    return node;
  });
  ensureUniqueCustomIds(hydrated);
  return hydrated;
}

function loadModel() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(saved)) return saved.length ? hydrate(saved) : [];
    if (Array.isArray(saved?.message)) return hydrate(saved.message);
  } catch (error) {
    console.warn("Could not restore the saved message.", error);
  }
  return hydrate(STARTER);
}

function loadModalModel() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(saved?.modal)) return hydrate(saved.modal);
  } catch (error) {
    console.warn("Could not restore the saved modal.", error);
  }
  return hydrate(STARTER_MODAL);
}

function loadModalMeta() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved?.modalMeta && typeof saved.modalMeta === "object") return { ...saved.modalMeta };
  } catch {
    return { title: "Feedback", custom_id: "feedback_modal" };
  }
  return { title: "Feedback", custom_id: "feedback_modal" };
}

function activeComponents() {
  return currentMode === "modal" ? modalModel : model;
}

function typeLabel(type) {
  return COMPONENTS.find((item) => item.type === type)?.label || `Component ${type}`;
}

function findNode(id, list = activeComponents(), parent = null) {
  for (const node of list) {
    if (node.id === id) return { node, list, parent };
    if (Array.isArray(node.components)) {
      const found = findNode(id, node.components, node);
      if (found) return found;
    }
    if (node.accessory?.id === id) return { node: node.accessory, list: [node.accessory], parent: node };
    if (node.component?.id === id) return { node: node.component, list: [node.component], parent: node };
    for (const item of node.items || []) {
      const found = findNode(id, item.components || [], node);
      if (found) return found;
    }
    for (const group of node.groups || []) {
      const found = findNode(id, group.components || [], node);
      if (found) return found;
    }
  }
  return null;
}

function ensureUniqueCustomIds(list) {
  const seen = new Set();
  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    if (typeof node.custom_id === "string" && node.custom_id) {
      let customId = node.custom_id;
      if (seen.has(customId)) {
        let suffix = 2;
        while (seen.has(`${customId}-${suffix}`)) suffix += 1;
        customId = `${customId}-${suffix}`;
      }
      seen.add(customId);
      node.custom_id = customId;
    }
    for (const key of ["components", "accessory", "component"]) {
      if (Array.isArray(node[key])) node[key].forEach(visit);
      else if (node[key] && typeof node[key] === "object") visit(node[key]);
    }
    for (const item of node.items || []) (item.components || []).forEach(visit);
    for (const group of node.groups || []) (group.components || []).forEach(visit);
  };
  list.forEach(visit);
}

function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    const result = {};
    for (const [key, item] of Object.entries(value)) {
      if (key !== "id" && item !== undefined && item !== "") result[key] = clean(item);
    }
    if (result.type === 2 || result.type === 26) {
      if (result.style === 5 || result.style === 3) delete result.custom_id;
      else delete result.url;
    }
    if (result.type === 23) {
      delete result.label;
      delete result.required;
    }
    if (result.type === 13) {
      if (typeof result.file?.url === "string") {
        const name = result.name || fileNameFromUrl(result.file.url) || "file";
        result.file.url = `attachment://${name}`;
      }
    }
    if (result.type === 9 && !((result.components || []).some((item) => item.type === 10))) delete result.components;
    return result;
  }
  return value;
}

function payload() {
  const normalizeRootList = (list, maxRoots) => {
    let remaining = 40;
    const limit = (nodes) => nodes.slice(0, remaining).map((node) => {
      remaining -= 1;
      if (node.components) node.components = limit(node.components);
      if (node.items) for (const item of node.items) if (item.components) item.components = limit(item.components);
      if (node.groups) for (const group of node.groups) if (group.components) group.components = limit(group.components);
      if (node.accessory) {
        remaining -= 1;
        node.accessory = limit([node.accessory])[0];
        if (remaining < 0) delete node.accessory;
      }
      if (node.component) {
        remaining -= 1;
        node.component = limit([node.component])[0];
      }
      return node;
    });
    return limit(clean(list)
      .filter((node) => node.type !== 9 || (node.components || []).some((item) => item.type === 10))
      .slice(0, maxRoots));
  };
  if (currentMode === "modal") {
    return {
      type: 9,
      data: { ...modalMeta, components: normalizeRootList(modalModel, 5) },
    };
  }
  return { flags: 32768, components: normalizeRootList(model, 5) };
}

function serialize(language = currentLanguage) {
  const json = JSON.stringify(payload(), null, 2);
  if (language === "javascript") {
    if (currentMode === "modal") {
      return `const modal = ${JSON.stringify(payload().data, null, 2)};\n\n// discord.js v14+\nasync function showModal(interaction) {\n  await interaction.showModal(modal);\n}`;
    }
    return `const payload = ${json};\n\n// discord.js v14+\nasync function sendMessage(channel) {\n  await channel.send(payload);\n}`;
  }
  if (language === "python") {
    if (currentMode === "modal") {
      return `payload = ${toPython(payload())}\n\n# Interaction callback type 9. Adapt this payload to your Discord library's modal response API.`;
    }
    return `payload = ${toPython(payload())}\n\n# Raw Discord REST payload; adapt it to your library's supported send method.`;
  }
  return json;
}

function toPython(value, depth = 0) {
  const indent = "  ".repeat(depth);
  const childIndent = "  ".repeat(depth + 1);
  if (value === null) return "None";
  if (value === true) return "True";
  if (value === false) return "False";
  if (typeof value === "string" || typeof value === "number") return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (!value.length) return "[]";
    return `[\n${value.map((item) => `${childIndent}${toPython(item, depth + 1)}`).join(",\n")}\n${indent}]`;
  }
  const entries = Object.entries(value || {});
  if (!entries.length) return "{}";
  return `{\n${entries.map(([key, item]) => `${childIndent}${JSON.stringify(key)}: ${toPython(item, depth + 1)}`).join(",\n")}\n${indent}}`;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      message: clean(model),
      modal: clean(modalModel),
      modalMeta,
    }));
  } catch (error) {
    console.warn("Could not save this message in local storage.", error);
    showToast("Could not save locally. Your browser storage may be full.");
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2200);
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function safeMarkdownUrl(value) {
  try {
    const url = new URL(value, location.href);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function renderInlineMarkdown(source) {
  const protectedHtml = [];
  const protect = (html) => {
    const token = `\u0000${protectedHtml.length}\u0000`;
    protectedHtml.push(html);
    return token;
  };
  let value = String(source ?? "").replace(/\\([\\`*_~|[\]()>#-])/g, (_, character) => protect(escapeHtml(character)));
  value = value.replace(/(`+)([\s\S]*?)\1/g, (_, ticks, code) => protect(`<code class="markdown-inline-code">${escapeHtml(code)}</code>`));
  {
    let parsed = "";
    for (let index = 0; index < value.length;) {
      if (value[index] !== "[") {
        parsed += value[index++];
        continue;
      }
      const labelEnd = value.indexOf("](", index + 1);
      if (labelEnd < 0 || value.indexOf("\n", index) !== -1 && value.indexOf("\n", index) < labelEnd) {
        parsed += value[index++];
        continue;
      }
      const hrefEnd = value.indexOf(")", labelEnd + 2);
      if (hrefEnd < 0) {
        parsed += value[index++];
        continue;
      }
      const label = value.slice(index + 1, labelEnd);
      const href = value.slice(labelEnd + 2, hrefEnd);
      if (/^\s/.test(href) || /\s/.test(href)) {
        parsed += value[index++];
        continue;
      }
      const safeHref = safeMarkdownUrl(href);
      if (safeHref) {
        parsed += protect(`<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${renderInlineMarkdown(label)}</a>`);
      } else {
        parsed += escapeHtml(value.slice(index, hrefEnd + 1));
      }
      index = hrefEnd + 1;
    }
    value = parsed;
  }
  value = value.replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/gi, (match, href) => {
    const safeHref = safeMarkdownUrl(href);
    return safeHref
      ? protect(`<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a>`)
      : escapeHtml(match);
  });
  value = value.replace(/https?:\/\/[^\s<]+/gi, (match) => {
    const trailing = match.match(/[.,!?;:]+$/)?.[0] || "";
    const href = trailing ? match.slice(0, -trailing.length) : match;
    const safeHref = safeMarkdownUrl(href);
    return safeHref
      ? protect(`<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a>`) + trailing
      : match;
  });

  let html = escapeHtml(value);
  html = html.replace(/\|\|([\s\S]+?)\|\|/g, '<span class="discord-spoiler" role="button" tabindex="0" aria-label="Spoiler" aria-expanded="false">$1</span>');
  html = html.replace(/__\*\*\*(.+?)\*\*\*__/g, "<u><strong><em>$1</em></strong></u>");
  html = html.replace(/__\*\*(.+?)\*\*__/g, "<u><strong>$1</strong></u>");
  html = html.replace(/__\*(.+?)\*__/g, "<u><em>$1</em></u>");
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__(.+?)__/g, "<u>$1</u>");
  html = html.replace(/~~(.+?)~~/g, "<s>$1</s>");
  html = html.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  html = html.replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, "$1<em>$2</em>");
  return html.replace(/\u0000(\d+)\u0000/g, (_, index) => protectedHtml[Number(index)] || "");
}

function highlightMarkdownCode(source) {
  const tokens = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b(?:async|await|break|case|catch|class|const|continue|def|else|elif|export|false|for|from|function|if|import|in|let|new|null|return|self|true|try|var|while|None|True|False)\b/g;
  let html = "";
  let lastIndex = 0;
  for (const match of source.matchAll(tokens)) {
    html += escapeHtml(source.slice(lastIndex, match.index));
    const token = match[0];
    const style = /^(\/\*|\/\/|#)/.test(token)
      ? "markdown-code-comment"
      : /^["'`]/.test(token)
        ? "markdown-code-string"
        : /^\d/.test(token)
          ? "markdown-code-number"
          : "markdown-code-keyword";
    html += `<span class="${style}">${escapeHtml(token)}</span>`;
    lastIndex = match.index + token.length;
  }
  return html + escapeHtml(source.slice(lastIndex));
}

function markdownText(text) {
  if (String(text ?? "").length > 4000) return `<p class="markdown-paragraph">${escapeHtml(String(text).slice(0, 4000))}</p>`;
  const lines = String(text ?? "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let paragraph = [];
  const flushParagraph = () => {
    if (paragraph.length) blocks.push(`<p class="markdown-paragraph">${paragraph.map(renderInlineMarkdown).join("<br>")}</p>`);
    paragraph = [];
  };
  for (let index = 0; index < lines.length;) {
    const line = lines[index];
    const fence = line.match(/^\s*```([\w.+-]*)\s*$/);
    if (fence) {
      flushParagraph();
      const codeLines = [];
      index += 1;
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) codeLines.push(lines[index++]);
      if (index < lines.length) index += 1;
      const language = fence[1].toLowerCase();
      const languageLabel = language ? `<span class="markdown-code-language">${escapeHtml(language)}</span>` : "";
      const languageClass = language ? ` language-${language}` : "";
      blocks.push(`<pre class="discord-code">${languageLabel}<code class="markdown-code${languageClass}">${highlightMarkdownCode(codeLines.join("\n"))}</code></pre>`);
      continue;
    }
    if (/^>>> ?/.test(line)) {
      flushParagraph();
      const quote = [line.replace(/^>>> ?/, ""), ...lines.slice(index + 1)];
      blocks.push(`<blockquote class="discord-quote multi-line">${quote.map(renderInlineMarkdown).join("<br>")}</blockquote>`);
      break;
    }
    if (/^ {0,3}> ?/.test(line)) {
      flushParagraph();
      const quote = [];
      while (index < lines.length && /^ {0,3}> ?/.test(lines[index])) quote.push(lines[index++].replace(/^ {0,3}> ?/, ""));
      blocks.push(`<blockquote class="discord-quote">${quote.map(renderInlineMarkdown).join("<br>")}</blockquote>`);
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      const className = heading[1].length === 1 ? "large" : heading[1].length === 2 ? "subheading" : "small-heading";
      blocks.push(`<strong class="text-display ${className}">${renderInlineMarkdown(heading[2])}</strong>`);
      index += 1;
      continue;
    }
    if (/^-#\s+/.test(line)) {
      flushParagraph();
      blocks.push(`<span class="markdown-subtext">${renderInlineMarkdown(line.replace(/^-#\s+/, ""))}</span>`);
      index += 1;
      continue;
    }
    const listItem = line.match(/^(\s*)([-*]|\d+\.)\s+(.+)$/);
    if (listItem) {
      flushParagraph();
      const ordered = /^\d/.test(listItem[2]);
      const listLines = [];
      const startNumber = ordered ? Number.parseInt(listItem[2], 10) : 1;
      while (index < lines.length) {
        const entry = lines[index].match(/^(\s*)([-*]|\d+\.)\s+(.+)$/);
        if (!entry || /^\d/.test(entry[2]) !== ordered) break;
        listLines.push(`<li${entry[1].length ? ' class="nested-list-item"' : ""}>${renderInlineMarkdown(entry[3])}</li>`);
        index += 1;
      }
      const tag = ordered ? "ol" : "ul";
      const startAttribute = ordered && startNumber > 1 ? ` start="${startNumber}"` : "";
      blocks.push(`<${tag} class="discord-list"${startAttribute}>${listLines.join("")}</${tag}>`);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      index += 1;
      continue;
    }
    paragraph.push(line);
    index += 1;
  }
  flushParagraph();
  return blocks.join("");
}

function svgIcon(name) {
  return `<svg viewBox="0 0 20 20" aria-hidden="true">${ICONS[name] || ICONS.text}</svg>`;
}

function renderPalette(filter = "") {
  const list = document.getElementById("component-list");
  list.replaceChildren();
  const query = filter.trim().toLowerCase();
  const allowed = COMPONENTS.filter((item) => currentMode === "modal" ? MODAL_TYPES.has(item.type) : !MODAL_ONLY_TYPES.has(item.type));
  document.getElementById("catalog-count").textContent = String(allowed.length);
  const components = allowed.filter((item) => `${item.label} ${item.type} ${item.group}`.toLowerCase().includes(query));
  const groups = [...new Set(allowed.map((item) => item.group))];
  for (const group of groups) {
    const items = components.filter((item) => item.group === group);
    if (!items.length) continue;
    const section = document.createElement("section");
    section.className = "component-group";
    const heading = document.createElement("h2");
    heading.className = "group-title";
    heading.textContent = group;
    section.append(heading);
    for (const item of items) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "component-card";
      button.draggable = true;
      button.dataset.componentType = String(item.type);
      button.innerHTML = `<span class="component-icon">${svgIcon(item.icon)}</span><span class="component-label">${item.label}</span><span class="component-kind">${item.type}</span>`;
      button.addEventListener("click", () => addComponent(item.type, currentMode === "modal" ? null : undefined));
      button.addEventListener("dragstart", (event) => {
        event.dataTransfer.setData("application/x-discord-component", String(item.type));
        event.dataTransfer.effectAllowed = "copy";
      });
      section.append(button);
    }
    list.append(section);
  }
  if (!components.length) {
    const empty = document.createElement("p");
    empty.className = "no-selection";
    empty.style.padding = "14px 8px";
    empty.textContent = "No components found.";
    list.append(empty);
  }
}

function defaultComponent(type) {
  const id = uid();
  switch (type) {
    case 1: return { id, type, components: [{ id: uid(), type: 2, style: 1, label: "New button", custom_id: "new_button" }] };
    case 2: return { id, type, style: 1, label: "New button", custom_id: `button_${id.split("-").pop()}` };
    case 3: return { id, type, custom_id: `select_${id.split("-").pop()}`, placeholder: "Choose an option", options: [{ label: "Option 1", value: "option_1" }, { label: "Option 2", value: "option_2" }] };
    case 4: return { id, type, custom_id: `input_${id.split("-").pop()}`, label: "Short answer", style: 1, placeholder: "Type something...", required: true };
    case 5: return { id, type, custom_id: `user_${id.split("-").pop()}`, placeholder: "Select a user" };
    case 6: return { id, type, custom_id: `role_${id.split("-").pop()}`, placeholder: "Select a role" };
    case 7: return { id, type, custom_id: `mention_${id.split("-").pop()}`, placeholder: "Select a user or role" };
    case 8: return { id, type, custom_id: `channel_${id.split("-").pop()}`, placeholder: "Select a channel" };
    case 9: return { id, type, components: [{ id: uid(), type: 10, content: "Section text goes here." }], accessory: { id: uid(), type: 11, media: { url: SAMPLE_IMAGE }, description: "Thumbnail" } };
    case 10: return { id, type, content: "Click to edit this text." };
    case 11: return { id, type, media: { url: SAMPLE_IMAGE }, description: "Image description" };
    case 12: return { id, type, items: [{ media: { url: SAMPLE_IMAGE }, description: "Gallery image" }] };
    case 13: return { id, type, file: { url: "attachment://document.pdf" }, name: "document.pdf", spoiler: false };
    case 14: return { id, type, divider: true, spacing: 1 };
    case 17: return { id, type, accent_color: 5793266, components: [{ id: uid(), type: 10, content: "Container content" }] };
    case 18: return { id, type, label: "Your answer", description: "Add a helpful description", component: { id: uid(), type: 4, custom_id: `input_${id.split("-").pop()}`, style: 1, placeholder: "Type something...", required: true } };
    case 19: return { id, type, custom_id: `upload_${id.split("-").pop()}`, min_values: 1, max_values: 1, required: true };
    case 21: return { id, type, custom_id: `radio_${id.split("-").pop()}`, options: [{ label: "Option 1", value: "option_1" }, { label: "Option 2", value: "option_2" }] };
    case 22: return { id, type, custom_id: `checkbox_group_${id.split("-").pop()}`, options: [{ label: "Option 1", value: "option_1" }, { label: "Option 2", value: "option_2" }] };
    case 23: return { id, type, custom_id: `checkbox_${id.split("-").pop()}`, default: true };
    case 24: return { id, type, items: [{ label: "More details", description: "Expand to see more.", expanded: true, components: [{ id: uid(), type: 10, content: "Expandable content." }] }] };
    case 25: return { id, type, groups: [{ label: "More actions", components: [{ id: uid(), type: 26, custom_id: `action_${id.split("-").pop()}`, label: "Edit", style: 1 }] }] };
    case 26: return { id, type, custom_id: `action_${id.split("-").pop()}`, label: "New action", style: 1 };
    case 28: return { id, type, custom_id: `color_${id.split("-").pop()}`, required: true, default: 5793266 };
    default: return { id, type };
  }
}

function prepareForRoot(component) {
  if (currentMode === "modal" && MODAL_TYPES.has(component.type) && ![10, 18].includes(component.type)) {
    return { id: uid(), type: 18, label: typeLabel(component.type), component };
  }
  if (currentMode === "message") {
    if ([2, 3, 5, 6, 7, 8, 25].includes(component.type)) {
      component = { id: uid(), type: 1, components: [component] };
    } else if (component.type === 26) {
      const menu = { id: uid(), type: 25, groups: [{ label: "More actions", components: [component] }] };
      component = { id: uid(), type: 1, components: [menu] };
    } else if (component.type === 11) {
      const section = defaultComponent(9);
      section.accessory = component;
      component = section;
    }
  }
  return component;
}

function addComponent(type, targetId = selectedId) {
  let item = defaultComponent(type);
  const selected = targetId ? findNode(targetId) : null;
  if (currentMode === "modal" && type !== 18 && type !== 10) {
    if (selected?.node.type === 18) {
      if (item.type === 4) delete item.label;
      selected.node.component = item;
      selectedId = item.id;
      refresh();
      showToast(`${typeLabel(type)} added`);
      return;
    } else {
      const wrapper = { id: uid(), type: 18, label: type === 4 ? item.label : typeLabel(type), component: item };
      if (item.type === 4) delete item.label;
      item = wrapper;
    }
  } else if (currentMode === "message" && type === 26) {
    const rowMenu = selected?.node.type === 1 ? selected.node.components?.find((child) => child.type === 25) : null;
    const menu = selected?.node.type === 25 ? selected.node : selected?.parent?.type === 25 ? selected.parent : rowMenu;
    if (menu) {
      if (!Array.isArray(menu.groups) || !menu.groups.length) menu.groups = [{ components: [] }];
      if (!Array.isArray(menu.groups[0].components)) menu.groups[0].components = [];
      const group = selected?.parent?.type === 25 && selected.node.type !== 25
        ? selected.list
        : (menu.groups[0].components ||= []);
      group.push(item);
      selectedId = item.id;
      refresh();
      showToast(`${typeLabel(type)} added`);
      return;
    } else {
      const menu = { id: uid(), type: 25, groups: [{ label: "More actions", components: [item] }] };
      item = menu;
    }
  }

  if (currentMode === "message") {
    const rowTypes = new Set([2, 3, 5, 6, 7, 8, 25]);
    const selectTypes = new Set([3, 5, 6, 7, 8]);
    const row = selected?.node.type === 1 ? selected.node : selected?.parent?.type === 1 ? selected.parent : null;
    const rowChildren = row?.components || [];
    const rowCanAccept = row && (
      (selectTypes.has(item.type) && rowChildren.length === 0)
      || ([2, 25].includes(item.type) && rowChildren.length < 5
        && rowChildren.every((child) => [2, 25].includes(child.type)))
      || (item.type === 25 && rowChildren.length === 0)
    );
    if (rowTypes.has(item.type) && rowCanAccept) {
      row.components.push(item);
      selectedId = item.id;
      refresh();
      showToast(`${typeLabel(type)} added`);
      return;
    }

    const section = selected?.node.type === 9 ? selected.node : selected?.parent?.type === 9 ? selected.parent : null;
    if (section && item.type === 10 && (section.components || []).length < 3) {
      section.components ||= [];
      section.components.push(item);
      selectedId = item.id;
      refresh();
      showToast(`${typeLabel(type)} added`);
      return;
    }
    if (section && [2, 11].includes(item.type)) {
      section.accessory = item;
      selectedId = item.id;
      refresh();
      showToast(`${typeLabel(type)} added`);
      return;
    }

    if (rowTypes.has(item.type)) {
      item = { id: uid(), type: 1, components: [item] };
    } else if (item.type === 11) {
      const thumbnail = item;
      item = defaultComponent(9);
      item.accessory = thumbnail;
    }

    const container = selected?.node.type === 17 ? selected.node : selected?.parent?.type === 17 ? selected.parent : null;
    const containerTypes = new Set([1, 9, 10, 12, 13, 14, 24]);
    if (container && containerTypes.has(item.type)) {
      container.components ||= [];
      container.components.push(item);
      selectedId = item.id;
      refresh();
      showToast(`${typeLabel(type)} added`);
      return;
    }

    const collapsible = selected?.node.type === 24 ? selected.node : selected?.parent?.type === 24 ? selected.parent : null;
    const collapsibleTypes = new Set([1, 9, 10, 12, 13, 14]);
    if (collapsible && collapsibleTypes.has(item.type)) {
      if (!Array.isArray(collapsible.items) || !collapsible.items.length) collapsible.items = [{ label: "More details", components: [] }];
      const contents = selected?.parent?.type === 24 && selected.node.type !== 24
        ? selected.list
        : collapsible.items[0].components;
      contents.push(item);
      selectedId = item.id;
      refresh();
      showToast(`${typeLabel(type)} added`);
      return;
    }
  }
  activeComponents().push(item);
  selectedId = item.id;
  refresh();
  showToast(`${typeLabel(type)} added`);
}

function renderImage(url, alt, className = "media-thumbnail") {
  const img = document.createElement("img");
  img.className = className;
  img.alt = alt || "";
  img.width = 640;
  img.height = 360;
  img.src = url || "";
  img.addEventListener("error", () => {
    const fallback = document.createElement("div");
    fallback.className = `media-error${className === "media-thumbnail" ? " media-thumbnail-error" : ""}`;
    fallback.textContent = "Image preview unavailable";
    img.replaceWith(fallback);
  }, { once: true });
  return img;
}

function renderNode(node) {
  const wrapper = document.createElement("div");
  wrapper.className = "discord-component";
  wrapper.dataset.id = node.id;
  wrapper.dataset.type = String(node.type);
  wrapper.draggable = true;
  if (selectedId === node.id) wrapper.classList.add("selected");
  wrapper.addEventListener("click", (event) => {
    if (event.target.closest("[contenteditable='true']")) {
      event.stopPropagation();
      selectedId = node.id;
      updateSelectionStyles();
      renderProperties();
      return;
    }
    event.stopPropagation();
    selectedId = node.id;
    updateSelectionStyles();
    renderProperties();
  });
  wrapper.addEventListener("dragstart", (event) => {
    event.stopPropagation();
    draggingId = node.id;
    dragHandled = false;
    event.dataTransfer.setData("application/x-discord-existing", node.id);
    event.dataTransfer.effectAllowed = "move";
    requestAnimationFrame(() => wrapper.classList.add("dragging"));
  });
  wrapper.addEventListener("dragend", (event) => {
    draggingId = null;
    dragHandled = false;
    wrapper.classList.remove("dragging");
    document.querySelectorAll(".drop-target").forEach((item) => item.classList.remove("drop-target"));
  });
  wrapper.addEventListener("dragover", (event) => {
    event.preventDefault();
    const acceptsDrop = [1, 9, 17, 24].includes(node.type) || (currentMode === "modal" && node.type === 18);
    if (draggingId !== node.id && acceptsDrop) wrapper.classList.add("drop-target");
  });
  wrapper.addEventListener("dragleave", () => wrapper.classList.remove("drop-target"));
  wrapper.addEventListener("drop", (event) => {
    event.preventDefault();
    event.stopPropagation();
    wrapper.classList.remove("drop-target");
    const paletteType = event.dataTransfer.getData("application/x-discord-component");
    if (paletteType) {
      addComponent(Number(paletteType), node.id);
      return;
    }
    const dragged = event.dataTransfer.getData("application/x-discord-existing");
    if (dragged) {
      dragHandled = true;
      if (dragged !== node.id) moveComponent(dragged, node.id);
    }
  });

  const children = (list) => {
    const group = document.createElement("div");
    group.className = "component-children";
    for (const child of list || []) group.append(renderNode(child));
    return group;
  };
  const control = (tag, className, text) => {
    const element = document.createElement(tag);
    element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  switch (node.type) {
    case 1: {
      wrapper.classList.add("discord-action-row");
      for (const child of node.components || []) wrapper.append(renderNode(child));
      break;
    }
    case 2: {
      const button = control("button", `discord-button style-${node.style || 1}${node.style === 5 ? " small" : ""}`, node.label || "Button");
      button.type = "button";
      button.disabled = Boolean(node.disabled);
      if (node.style === 5 && node.emoji?.name) button.prepend(document.createTextNode(`${node.emoji.name} `));
      wrapper.append(button);
      break;
    }
    case 3:
    case 5:
    case 6:
    case 7:
    case 8: {
      const placeholder = node.placeholder || (node.type === 3 ? "Select an option" : `Select ${typeLabel(node.type).replace(" Select", "").toLowerCase()}`);
      const select = control("div", "discord-select", placeholder);
      if (node.type === 3 && Array.isArray(node.options) && node.options.length) {
        select.title = node.options.map((option) => option.label).join(", ");
      }
      wrapper.append(select);
      break;
    }
    case 4: {
      const input = document.createElement(node.style === 2 ? "textarea" : "input");
      input.className = "discord-input";
      input.placeholder = node.placeholder || node.label || "Type something...";
      input.value = node.value ?? "";
      if (input.tagName === "INPUT") input.type = node.style === 2 ? "text" : "text";
      input.disabled = Boolean(node.disabled);
      wrapper.append(input);
      break;
    }
    case 9: {
      wrapper.classList.add("component-section");
      const body = control("div", "section-content");
      for (const child of node.components || []) body.append(renderNode(child));
      wrapper.append(body);
      if (node.accessory) {
        const accessory = control("div", "section-accessory");
        accessory.append(renderNode(node.accessory));
        wrapper.append(accessory);
      }
      break;
    }
    case 10: {
      const text = control("div", "text-display");
      text.innerHTML = markdownText(node.content || "");
      text.contentEditable = "true";
      text.spellcheck = true;
      text.setAttribute("role", "textbox");
      text.setAttribute("aria-label", "Edit text display");
      text.addEventListener("focus", () => {
        text.textContent = node.content || "";
      });
      const revealSpoiler = (spoiler) => {
        const revealed = spoiler.classList.toggle("revealed");
        spoiler.setAttribute("aria-expanded", String(revealed));
      };
      text.addEventListener("click", (event) => {
        const spoiler = event.target.closest?.(".discord-spoiler");
        if (spoiler && text.contains(spoiler)) {
          event.preventDefault();
          event.stopPropagation();
          revealSpoiler(spoiler);
        }
      });
      text.addEventListener("input", () => {
        const source = text.textContent.replace(/\n$/, "");
        node.content = source.length <= 4000 ? source : source.slice(0, 4000);
        if (source.length > 4000) text.textContent = node.content;
        renderCode();
        save();
      });
      text.addEventListener("blur", () => {
        text.innerHTML = markdownText(node.content || "");
      });
      text.addEventListener("keydown", (event) => {
        const spoiler = event.target.closest?.(".discord-spoiler");
        if (spoiler && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          event.stopPropagation();
          revealSpoiler(spoiler);
          return;
        }
        if (event.key === "Escape") text.blur();
        if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
          event.preventDefault();
          text.blur();
        }
      });
      wrapper.append(text);
      break;
    }
    case 11: {
      const image = renderImage(node.media?.url, node.description, "media-thumbnail");
      image.title = node.description || "";
      wrapper.append(image);
      if (node.description) wrapper.append(control("div", "media-caption", node.description));
      break;
    }
    case 12: {
      const gallery = control("div", "gallery-grid");
      for (const item of node.items || []) gallery.append(renderImage(item.media?.url, item.description, ""));
      wrapper.append(gallery);
      break;
    }
    case 13: {
      const file = control("div", "file-card");
      file.innerHTML = `<span class="file-icon">${svgIcon("file")}</span><span class="file-details"><strong>${escapeHtml(node.name || fileNameFromUrl(node.file?.url) || "File")}</strong><span>${node.spoiler ? "Spoiler attachment" : "Attachment"}</span></span>`;
      wrapper.append(file);
      break;
    }
    case 14: {
      if (node.divider !== false) {
        const separator = control("div", `component-separator${node.spacing === 2 ? " large" : ""}`);
        wrapper.append(separator);
      }
      break;
    }
    case 17: {
      wrapper.classList.add("discord-container");
      if (node.spoiler) wrapper.classList.add("spoiler");
      const color = typeof node.accent_color === "number" ? `#${node.accent_color.toString(16).padStart(6, "0").slice(-6)}` : "";
      if (color) wrapper.style.borderColor = color;
      wrapper.append(children(node.components));
      break;
    }
    case 18: {
      const field = control("div", "");
      if (node.label) field.append(control("div", "property-label", node.label));
      if (node.component) {
        const embedded = renderNode(node.component);
        embedded.classList.add("embedded-field");
        field.append(embedded);
      }
      if (node.description) field.append(control("div", "media-caption", node.description));
      wrapper.append(field);
      break;
    }
    case 19: {
      const upload = control("div", "discord-file-upload");
      upload.innerHTML = `<span>${svgIcon("upload")}</span><span><strong>Choose files</strong> or drop them here</span>`;
      wrapper.append(upload);
      break;
    }
    case 21:
    case 22: {
      const options = control("div", "discord-options");
      for (const [index, option] of (node.options || []).entries()) {
        const row = control("div", node.type === 21 ? "discord-radio" : "discord-checkbox");
        row.append(control("span", "discord-checkmark", node.type === 21 ? (index === 0 ? "●" : "") : (option.default ? "✓" : "")));
        row.append(document.createTextNode(option.label || `Option ${index + 1}`));
        options.append(row);
      }
      wrapper.append(options);
      break;
    }
    case 23: {
      const row = control("div", "discord-checkbox");
      row.append(control("span", "discord-checkmark", node.default ? "✓" : ""));
      row.append(document.createTextNode("Selected"));
      wrapper.append(row);
      break;
    }
    case 24: {
      wrapper.classList.add("discord-collapsible");
      for (const [index, item] of (node.items || []).entries()) {
        const details = document.createElement("details");
        details.open = Boolean(item.expanded);
        const summary = document.createElement("summary");
        summary.append(control("span", "collapse-title", item.label || `Item ${index + 1}`));
        if (item.description) summary.append(control("span", "collapse-description", item.description));
        details.append(summary, children(item.components));
        details.addEventListener("toggle", () => {
          item.expanded = details.open;
          renderCode();
          save();
        });
        wrapper.append(details);
      }
      break;
    }
    case 25: {
      wrapper.classList.add("discord-overflow");
      const trigger = control("button", "discord-button overflow-trigger", "•••");
      trigger.type = "button";
      trigger.setAttribute("aria-label", "Open overflow menu");
      const menu = control("div", "overflow-menu");
      menu.hidden = true;
      for (const group of node.groups || []) {
        const section = control("div", "overflow-group");
        if (group.label) section.append(control("div", "overflow-group-label", group.label));
        for (const child of group.components || []) section.append(renderNode(child));
        menu.append(section);
      }
      trigger.addEventListener("click", () => {
        menu.hidden = !menu.hidden;
        trigger.setAttribute("aria-expanded", String(!menu.hidden));
      });
      wrapper.append(trigger, menu);
      break;
    }
    case 26: {
      const action = control("button", `overflow-action${node.style === 2 ? " danger" : ""}`, node.label || "Action");
      action.type = "button";
      if (node.description) action.append(control("span", "overflow-action-description", node.description));
      action.disabled = Boolean(node.disabled);
      wrapper.append(action);
      break;
    }
    case 28: {
      const picker = document.createElement("input");
      picker.type = "color";
      picker.className = "discord-color-picker";
      picker.setAttribute("aria-label", "Choose a color");
      picker.value = `#${Number(node.default ?? 0).toString(16).padStart(6, "0").slice(-6)}`;
      picker.addEventListener("input", () => {
        node.default = parseInt(picker.value.slice(1), 16);
        renderCode();
        save();
      });
      wrapper.append(picker);
      break;
    }
    default:
      wrapper.append(control("div", "text-display", `Unsupported component type ${node.type}`));
  }
  return wrapper;
}

function fileNameFromUrl(url = "") {
  try { return decodeURIComponent(new URL(url).pathname.split("/").pop() || ""); } catch { return ""; }
}

function renderCanvas() {
  const canvas = document.getElementById("component-canvas");
  const empty = document.getElementById("empty-message");
  const messagePreview = document.querySelector(".discord-message");
  const modalPreview = document.getElementById("modal-preview");
  const modalCanvas = document.getElementById("modal-component-canvas");
  canvas.replaceChildren();
  modalCanvas.replaceChildren();
  const isModal = currentMode === "modal";
  messagePreview.hidden = isModal;
  modalPreview.hidden = !isModal;
  document.getElementById("preview-label").textContent = isModal ? "Modal preview" : "Message preview";
  document.getElementById("canvas-drop-hint").textContent = isModal ? "Drop to add to modal" : "Drop to add to message";
  document.getElementById("modal-heading").textContent = modalMeta.title || "Modal";
  const active = activeComponents();
  empty.hidden = active.length > 0;
  canvas.classList.toggle("hidden", active.length === 0);
  if (isModal) {
    for (const node of modalModel) modalCanvas.append(renderNode(node));
    if (!modalModel.length) {
      const emptyModal = document.createElement("p");
      emptyModal.className = "modal-empty";
      emptyModal.textContent = "Add a field from the component list.";
      modalCanvas.append(emptyModal);
    }
  } else {
    for (const node of model) canvas.append(renderNode(node));
  }
  const count = countComponents(active);
  document.getElementById("component-count").textContent = `${count} component${count === 1 ? "" : "s"}`;
  if (selectedId && !findNode(selectedId)) selectedId = null;
}

function countComponents(nodes) {
  return nodes.reduce((count, node) => {
    const itemChildren = (node.items || []).reduce((total, item) => total + countComponents(item.components || []), 0);
    const groupChildren = (node.groups || []).reduce((total, group) => total + countComponents(group.components || []), 0);
    return count + 1 + countComponents(node.components || []) + countComponents(node.accessory ? [node.accessory] : []) + countComponents(node.component ? [node.component] : []) + itemChildren + groupChildren;
  }, 0);
}

function updateSelectionStyles() {
  document.querySelectorAll(".discord-component.selected").forEach((node) => node.classList.remove("selected"));
  if (selectedId) document.querySelector(`[data-id="${CSS.escape(selectedId)}"]`)?.classList.add("selected");
}

function fieldInput(label, key, value, { type = "text", options, hint, multiline = false, node, min, max, maxlength } = {}) {
  const field = document.createElement("label");
  field.className = "property-field";
  const heading = document.createElement("span");
  heading.className = "property-label";
  const title = document.createElement("span");
  title.textContent = label;
  heading.append(title);
  if (hint) {
    const hintNode = document.createElement("span");
    hintNode.className = "field-hint";
    hintNode.textContent = hint;
    heading.append(hintNode);
  }
  field.append(heading);
  if (type === "checkbox") {
    const row = document.createElement("span");
    row.className = "property-checkbox";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(value);
    input.addEventListener("change", () => updateNodeValue(node, key, input.checked));
    const labelText = document.createElement("span");
    labelText.textContent = label;
    heading.remove();
    row.append(input, labelText);
    field.append(row);
    return field;
  }
  if (type === "select") {
    const select = document.createElement("select");
    select.className = "property-select";
    for (const [optionValue, optionLabel] of options) {
      const option = document.createElement("option");
      option.value = optionValue;
      option.textContent = optionLabel;
      select.append(option);
    }
    select.value = String(value ?? "");
    select.addEventListener("change", () => updateNodeValue(node, key, Number(select.value)));
    field.append(select);
    return field;
  }
  if (type === "color") {
    const row = document.createElement("span");
    row.className = "color-field";
    const picker = document.createElement("input");
    picker.className = "property-color";
    picker.type = "color";
    picker.value = value ? `#${Number(value).toString(16).padStart(6, "0").slice(-6)}` : "#5865f2";
    const text = document.createElement("input");
    text.className = "property-input";
    text.value = picker.value.toUpperCase();
    const set = (color) => {
      if (!/^#[0-9a-f]{6}$/i.test(color)) return;
      picker.value = color;
      text.value = color.toUpperCase();
      updateNodeValue(node, key, parseInt(color.slice(1), 16), false);
      const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
      if (preview && node.type === 17) preview.style.borderColor = color;
      if (preview && node.type === 28) preview.querySelector(".discord-color-picker").value = color;
    };
    picker.addEventListener("input", () => set(picker.value));
    text.addEventListener("change", () => set(text.value));
    row.append(picker, text);
    field.append(row);
    return field;
  }
  const input = document.createElement(multiline ? "textarea" : "input");
  input.className = multiline ? "property-textarea" : "property-input";
  if (!multiline) input.type = type;
  if (type === "number") {
    if (typeof min === "number") input.min = String(min);
    if (typeof max === "number") input.max = String(max);
  }
  if (typeof maxlength === "number") input.maxLength = maxlength;
  input.value = value ?? "";
  input.addEventListener("input", () => updateNodeValue(node, key, type === "number" ? (input.value === "" ? "" : Number(input.value)) : input.value, false));
  input.addEventListener("change", () => updateNodeValue(node, key, type === "number" ? (input.value === "" ? "" : Number(input.value)) : input.value, true));
  field.append(input);
  return field;
}

function updateNodeValue(node, key, value, fullRefresh = true) {
  if (!node) return;
  if (value === "") {
    const keys = key.split(".");
    let target = node;
    for (const part of keys.slice(0, -1)) {
      target[part] ||= {};
      target = target[part];
    }
    delete target[keys[keys.length - 1]];
  } else {
  const keys = key.split(".");
  let target = node;
  for (const part of keys.slice(0, -1)) {
    target[part] ||= {};
    target = target[part];
  }
  target[keys[keys.length - 1]] = value;
  }
  if (key === "options") {
    try { node.options = JSON.parse(value); } catch { return; }
  }
  if (fullRefresh) {
    const currentSelection = selectedId;
    refresh();
    selectedId = node.id || currentSelection;
    renderProperties();
    updateSelectionStyles();
  } else {
    renderCode();
    save();
    if (key === "content" && node.type === 10) {
      const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
      if (preview) preview.replaceWith(renderNode(node));
    }
  }
}

function fieldForOptions(node) {
  const list = (node.options || []).map((item) => `${item.label || ""} | ${item.value || ""}`).join("\n");
  return arrayTextField("Options", list, "Label | value", (textarea) => {
    const options = textarea.value.split("\n").filter(Boolean).map((line) => {
      const [label, ...rest] = line.split("|");
      return { label: label.trim(), value: (rest.join("|").trim() || label.trim().toLowerCase().replace(/\s+/g, "_")) };
    });
    node.options = options;
    renderCode();
    save();
    const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
    if (preview) {
      const replacement = renderNode(node);
      preview.replaceWith(replacement);
    }
  });
}

function arrayTextField(label, value, placeholder, onInput) {
  const field = document.createElement("label");
  field.className = "property-field";
  const heading = document.createElement("span");
  heading.className = "property-label";
  heading.textContent = label;
  const textarea = document.createElement("textarea");
  textarea.className = "property-textarea array-input";
  textarea.placeholder = placeholder;
  textarea.value = value;
  textarea.addEventListener("input", () => onInput(textarea));
  field.append(heading, textarea);
  return field;
}

function renderProperties() {
  const body = document.getElementById("properties-body");
  const actions = document.getElementById("property-actions");
  const title = document.getElementById("properties-title");
  body.replaceChildren();
  const found = selectedId ? findNode(selectedId) : null;
  if (currentMode === "modal" && !found) {
    body.append(
      fieldInput("Modal title", "title", modalMeta.title, { node: modalMeta }),
      fieldInput("Custom ID", "custom_id", modalMeta.custom_id, { node: modalMeta }),
    );
  }
  if (!found) {
    title.textContent = currentMode === "modal" ? "Modal settings" : "Properties";
    actions.hidden = true;
    const empty = document.createElement("div");
    empty.className = "no-selection";
    empty.textContent = currentMode === "modal" ? "Select a field in the modal preview to edit its properties." : "Select a component in the preview to edit its properties.";
    body.append(empty);
    return;
  }
  const node = found.node;
  actions.hidden = false;
  title.textContent = typeLabel(node.type);
  const add = (label, key = label.toLowerCase(), options = {}) => body.append(fieldInput(label, key, key.split(".").reduce((value, part) => value?.[part], node), { ...options, node }));
  switch (node.type) {
    case 1:
      body.append(note("Group buttons or selects in a single action row."));
      break;
    case 2:
      add("Label", "label");
      body.append(fieldInput("Style", "style", node.style || 1, { type: "select", options: [["1", "Primary"], ["2", "Secondary"], ["3", "Success"], ["4", "Danger"], ["5", "Link"]], node }));
      if (node.style === 5) add("URL", "url");
      else add("Custom ID", "custom_id");
      add("Disabled", "disabled", { type: "checkbox" });
      break;
    case 3:
    case 5:
    case 6:
    case 7:
    case 8:
      add("Placeholder", "placeholder");
      add("Custom ID", "custom_id");
      add("Minimum values", "min_values", { type: "number", min: 0, max: 25 });
      add("Maximum values", "max_values", { type: "number", min: 0, max: 25 });
      if (node.type === 3) body.append(fieldForOptions(node));
      break;
    case 4:
      add("Style", "style", { type: "select", options: [["1", "Short"], ["2", "Paragraph"]] });
      add("Placeholder", "placeholder");
      add("Value", "value");
      add("Custom ID", "custom_id");
      add("Required", "required", { type: "checkbox" });
      add("Minimum length", "min_length", { type: "number", min: 0, max: 4000 });
      add("Maximum length", "max_length", { type: "number", min: 0, max: 4000 });
      break;
    case 9:
      body.append(note("A section contains text and one accessory component."));
      break;
    case 10:
      add("Content", "content", { multiline: true, maxlength: 4000 });
      body.append(note("Discord Markdown renders in the preview, including formatting, links, lists, quotes, spoilers, and code blocks."));
      body.append(note("You can also edit the text inline. Press Enter to finish; Shift + Enter adds a line."));
      break;
    case 11:
      add("Image URL", "media.url");
      add("Description", "description");
      add("Spoiler", "spoiler", { type: "checkbox" });
      break;
    case 12:
      body.append(note("Add one media URL per line. Use URL | description to set alt text."));
      body.append(fieldForGallery(node));
      break;
    case 13:
      add("Attachment reference", "file.url");
      add("File name", "name");
      add("Spoiler", "spoiler", { type: "checkbox" });
      break;
    case 14:
      add("Show divider", "divider", { type: "checkbox" });
      add("Spacing", "spacing", { type: "select", options: [["1", "Small"], ["2", "Large"]] });
      break;
    case 17:
      add("Accent color", "accent_color", { type: "color" });
      add("Spoiler", "spoiler", { type: "checkbox" });
      body.append(note("Drop a component onto this container to nest it."));
      break;
    case 18:
      add("Label", "label");
      add("Description", "description");
      break;
    case 19:
      add("Custom ID", "custom_id");
      add("Minimum files", "min_values", { type: "number", min: 0, max: 10 });
      add("Maximum files", "max_values", { type: "number", min: 0, max: 10 });
      add("Required", "required", { type: "checkbox" });
      break;
    case 21:
    case 22:
      add("Custom ID", "custom_id");
      body.append(fieldForOptions(node));
      break;
    case 23:
      add("Custom ID", "custom_id");
      add("Checked by default", "default", { type: "checkbox" });
      break;
    case 24:
      body.append(note("Each collapsible item can contain message content components."));
      body.append(fieldForCollapsible(node));
      break;
    case 25:
      body.append(note("Add one menu action per line: group | label | custom ID | style | description | URL."));
      body.append(fieldForMenuActions(node));
      break;
    case 26:
      add("Label", "label");
      add("Style", "style", { type: "select", options: [["1", "Default"], ["2", "Danger"], ["3", "Link"]] });
      add("Description", "description");
      if (node.style === 3) add("URL", "url");
      else add("Custom ID", "custom_id");
      add("Disabled", "disabled", { type: "checkbox" });
      break;
    case 28:
      add("Custom ID", "custom_id");
      add("Default color", "default", { type: "color" });
      add("Required", "required", { type: "checkbox" });
      break;
    default:
      body.append(note("This component has no editable properties."));
  }
}

function fieldForCollapsible(node) {
  const current = (node.items || []).map((item) => `${item.label || ""} | ${item.description || ""}`).join("\n");
  return arrayTextField("Items", current, "Label | description", (textarea) => {
    const oldItems = node.items || [];
    node.items = textarea.value.split("\n").filter(Boolean).map((line) => {
      const [label, ...description] = line.split("|");
      const nextLabel = label.trim();
      const nextDescription = description.join("|").trim();
      const oldIndex = oldItems.findIndex((item) =>
        item.label === nextLabel
        && (item.description || "") === nextDescription
      );
      const old = oldIndex >= 0 ? oldItems.splice(oldIndex, 1)[0] : null;
      const next = {
        ...old,
        id: old?.id || uid(),
        label: nextLabel,
        components: old?.components?.length ? old.components : [{ id: uid(), type: 10, content: "Expandable content." }],
      };
      if (nextDescription) next.description = nextDescription;
      else delete next.description;
      return next;
    });
    renderCode();
    save();
    const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
    if (preview) preview.replaceWith(renderNode(node));
  });
}

function fieldForMenuActions(node) {
  const current = (node.groups || []).flatMap((group) => (group.components || []).map((item) =>
    [group.label || "", item.label || "", item.custom_id || "", item.style || 1, item.description || "", item.url || ""].join(" | "),
  )).join("\n");
  return arrayTextField("Menu actions", current, "Group | label | custom ID | style | description | URL", (textarea) => {
    const oldActions = (node.groups || []).flatMap((group) => group.components || []);
    const groups = new Map();
    for (const [index, line] of textarea.value.split("\n").filter(Boolean).entries()) {
      const [groupLabel, label, customId, styleText, description, url] = line.split("|").map((part) => part.trim());
      const groupName = groupLabel || `Group ${index + 1}`;
      if (!groups.has(groupName)) groups.set(groupName, { label: groupLabel, components: [] });
      const style = Number(styleText) || 1;
      const old = oldActions.find((item) =>
        (customId && item.custom_id === customId)
        || (style === 3 && url && item.url === url)
        || (!customId && item.label === (label || `Action ${index + 1}`))
      );
      const action = { ...(old || {}), id: old?.id || uid(), type: 26, label: label || `Action ${index + 1}`, style };
      if (style === 3) action.url = url || "https://example.com";
      else {
        delete action.url;
        action.custom_id = customId || old?.custom_id || `action_${index + 1}`;
      }
      if (description) action.description = description;
      groups.get(groupName).components.push(action);
    }
    node.groups = [...groups.values()];
    renderCode();
    save();
    const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
    if (preview) preview.replaceWith(renderNode(node));
  });
}

function note(message) {
  const element = document.createElement("p");
  element.className = "no-selection";
  element.textContent = message;
  return element;
}

function fieldForGallery(node) {
  const current = (node.items || []).map((item) => `${item.media?.url || ""}${item.description ? ` | ${item.description}` : ""}`).join("\n");
  return arrayTextField("Media items", current, "https://example.com/image.png | Description", (textarea) => {
    node.items = textarea.value.split("\n").filter(Boolean).map((line) => {
      const [url, ...description] = line.split("|");
      const item = { media: { url: url.trim() } };
      if (description.join("|").trim()) item.description = description.join("|").trim();
      return item;
    });
    renderCode();
    save();
    const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
    if (preview) preview.replaceWith(renderNode(node));
  });
}

function renderCode() {
  const output = document.getElementById("code-output");
  output.innerHTML = highlightCode(serialize());
  document.getElementById("result-title").textContent = currentMode === "modal" ? "Modal payload" : "Message payload";
  const stem = currentMode === "modal" ? "modal" : "message";
  document.getElementById("code-filename").textContent = currentLanguage === "javascript" ? `${stem}.js` : currentLanguage === "python" ? `${stem}.py` : `${stem}.json`;
  document.getElementById("code-note").innerHTML = currentMode === "modal"
    ? '<span class="note-icon">ⓘ</span><span>Modal responses use interaction callback type <code>9</code>.</span>'
    : '<span class="note-icon">ⓘ</span><span>Components V2 requires the <code>IS_COMPONENTS_V2</code> message flag (<code>32768</code>).</span>';
}

function refresh() {
  renderCanvas();
  renderCode();
  renderProperties();
  save();
}

function moveComponent(sourceId, targetId) {
  const source = findNode(sourceId);
  const target = findNode(targetId);
  if (!source || !target || source.node.id === target.node.id) return;
  if (target.node.type === 18 && source.parent?.id === target.node.id) return;
  let parent = target.parent;
  while (parent) {
    if (parent.id === source.node.id) {
      showToast("A component cannot be moved inside itself.");
      return;
    }
    parent = findNode(parent.id)?.parent;
  }
  const moved = source.node;
  const rowTypes = new Set([2, 3, 5, 6, 7, 8, 25]);
  const selectTypes = new Set([3, 5, 6, 7, 8]);
  let destination = null;
  let wrapForDestination = false;
  if (target.node.type === 1) {
    const children = target.node.components || [];
    const compatible = (selectTypes.has(moved.type) && !children.length)
      || ([2, 25].includes(moved.type) && children.length < 5
        && children.every((child) => [2, 25].includes(child.type)));
    if (compatible) destination = target.node.components ||= [];
  } else if (target.node.type === 9) {
    if (moved.type === 10 && (target.node.components || []).length < 3) destination = target.node.components ||= [];
    else if ([2, 11].includes(moved.type)) destination = target.node;
  } else if ([17, 24].includes(target.node.type)) {
    const allowed = target.node.type === 17
      ? new Set([1, 9, 10, 12, 13, 14, 24])
      : new Set([1, 9, 10, 12, 13, 14]);
    if (allowed.has(moved.type)) {
      if (target.node.type === 17) destination = target.node.components ||= [];
      else {
        if (!Array.isArray(target.node.items) || !target.node.items.length) target.node.items = [{ label: "More details", components: [] }];
        destination = target.node.items[0].components ||= [];
      }
    } else if (rowTypes.has(moved.type) || moved.type === 11 || moved.type === 26) {
      wrapForDestination = true;
      if (target.node.type === 17) destination = target.node.components ||= [];
      else {
        if (!Array.isArray(target.node.items) || !target.node.items.length) target.node.items = [{ label: "More details", components: [] }];
        destination = target.node.items[0].components ||= [];
      }
    }
  } else if (target.node.type === 25 && moved.type === 26) {
    if (!Array.isArray(target.node.groups) || !target.node.groups.length) target.node.groups = [{ components: [] }];
    const groups = target.node.groups;
    destination = groups[0].components ||= [];
  } else if (target.node.type === 18 && currentMode === "modal" && MODAL_TYPES.has(moved.type) && ![10, 18].includes(moved.type)) {
    destination = target.node;
  } else if (source.list === target.list) {
    const targetIndex = source.list.indexOf(target.node);
    if (targetIndex >= 0) {
      detachComponent(source);
      const currentIndex = source.list.indexOf(target.node);
      source.list.splice(currentIndex, 0, moved);
      selectedId = moved.id;
      refresh();
      return;
    }
  }
  if (!destination) {
    showToast("These components cannot be nested together.");
    return;
  }
  detachComponent(source);
  if (destination === target.node && target.node.type === 9 && [2, 11].includes(moved.type)) {
    target.node.accessory = moved;
  } else if (destination === target.node && target.node.type === 18) {
    target.node.component = moved;
  } else if (wrapForDestination) {
    destination.push(prepareForRoot(moved));
  } else destination.push(moved);
  selectedId = moved.id;
  refresh();
}

function detachComponent(found) {
  const id = found.node.id;
  if (found.parent?.component?.id === id && found.parent.type === 18) {
    const label = findNode(found.parent.id);
    if (label) {
      if (label.parent?.component?.id === label.node.id) delete label.parent.component;
      else if (label.parent?.accessory?.id === label.node.id) delete label.parent.accessory;
      else {
        const index = label.list.findIndex((node) => node.id === label.node.id);
        if (index >= 0) label.list.splice(index, 1);
      }
    } else delete found.parent.component;
  } else if (found.parent?.component?.id === id) delete found.parent.component;
  else if (found.parent?.accessory?.id === id) delete found.parent.accessory;
  else {
    const index = found.list.findIndex((node) => node.id === id);
    if (index >= 0) found.list.splice(index, 1);
  }
}

function removeSelected() {
  const found = selectedId ? findNode(selectedId) : null;
  if (!found) return;
  removeComponentById(found.node.id);
}

function removeComponentById(id) {
  const found = findNode(id);
  if (!found) return;
  detachComponent(found);
  if (selectedId === id) selectedId = null;
  refresh();
  showToast(`${typeLabel(found.node.type)} removed`);
}

function duplicateSelected() {
  const found = selectedId ? findNode(selectedId) : null;
  if (!found) return;
  const duplicate = found.parent?.type === 18
    ? findNode(found.parent.id) || found
    : found.parent?.accessory?.id === found.node.id
      ? findNode(found.parent.id) || found
      : found;
  const clone = hydrate([clean(duplicate.node)])[0];
  duplicate.list.splice(duplicate.list.indexOf(duplicate.node) + 1, 0, clone);
  ensureUniqueCustomIds(activeComponents());
  selectedId = clone.id;
  refresh();
  showToast(`${typeLabel(clone.type)} duplicated`);
}

function highlightCode(source) {
  const tokenRegex = /("(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|\b(?:true|false|null|True|False|None|await|const|channel|send|payload)\b|-?\b\d+\b|\/\/[^\n]*|#[^\n]*)/g;
  let output = "";
  let lastIndex = 0;
  for (const match of source.matchAll(tokenRegex)) {
    output += escapeHtml(source.slice(lastIndex, match.index));
    const token = match[0];
    let style = "code-value";
    if (/^["']/.test(token)) style = token.endsWith(":") ? "code-key" : "code-string";
    else if (/^(true|false|null|True|False|None)$/.test(token)) style = "code-bool";
    else if (/^-?\d+$/.test(token)) style = "code-number";
    else if (/^(\/\/|#)/.test(token)) style = "code-comment";
    else if (/^(await|const|channel|send|payload)$/.test(token)) style = "code-keyword";
    output += `<span class="${style}">${escapeHtml(token)}</span>`;
    lastIndex = match.index + token.length;
  }
  output += escapeHtml(source.slice(lastIndex));
  return output;
}

function init() {
  renderPalette();
  renderCanvas();
  renderProperties();
  renderCode();
  document.querySelectorAll(".mode-tab").forEach((tab) => tab.addEventListener("click", () => {
    currentMode = tab.dataset.mode;
    selectedId = null;
    document.querySelectorAll(".mode-tab").forEach((item) => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });
    document.querySelector("#reset-canvas").title = currentMode === "modal" ? "Reset modal fields" : "Reset to the starter message";
    document.querySelector("#clear-canvas").title = currentMode === "modal" ? "Remove every modal field" : "Remove every component";
    document.querySelector(".message-footer").hidden = currentMode === "modal";
    renderPalette(document.getElementById("component-search").value);
    refresh();
  }));
  document.getElementById("component-search").addEventListener("input", (event) => renderPalette(event.target.value));
  document.querySelectorAll(".code-tab").forEach((tab) => tab.addEventListener("click", () => {
    currentLanguage = tab.dataset.language;
    document.querySelectorAll(".code-tab").forEach((item) => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
    });
    renderCode();
  }));
  document.getElementById("copy-code").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(serialize());
      showToast("Code copied to clipboard");
    } catch (error) {
      console.warn("Clipboard access was denied.", error);
      showToast("Clipboard access is unavailable in this browser.");
    }
  });
  document.getElementById("delete-component").addEventListener("click", removeSelected);
  document.getElementById("duplicate-component").addEventListener("click", duplicateSelected);
  document.getElementById("reset-canvas").addEventListener("click", () => {
    if (currentMode === "modal") {
      modalModel = hydrate(STARTER_MODAL);
      modalMeta = { title: "Feedback", custom_id: "feedback_modal" };
    } else {
      model = hydrate(STARTER);
    }
    selectedId = null;
    refresh();
    showToast(currentMode === "modal" ? "Starter modal restored" : "Starter message restored");
  });
  document.getElementById("clear-canvas").addEventListener("click", () => {
    if (currentMode === "modal") modalModel = [];
    else model = [];
    selectedId = null;
    refresh();
    showToast(currentMode === "modal" ? "Modal cleared" : "Canvas cleared");
  });
  document.getElementById("add-starter").addEventListener("click", () => {
    if (currentMode === "modal") {
      modalModel = hydrate(STARTER_MODAL);
      modalMeta = { title: "Feedback", custom_id: "feedback_modal" };
    } else model = hydrate(STARTER);
    refresh();
    showToast("Starter message added");
  });
  document.getElementById("zoom-in").addEventListener("click", () => setZoom(zoom + 10));
  document.getElementById("zoom-out").addEventListener("click", () => setZoom(zoom - 10));
  const showSidebar = document.getElementById("show-sidebar") || document.getElementById("toggle-sidebar");
  const showResult = document.getElementById("show-result") || document.getElementById("toggle-result");
  showSidebar?.addEventListener("click", () => togglePanel("sidebar"));
  showResult?.addEventListener("click", () => togglePanel("result-panel"));
  document.querySelector(".modal-close").addEventListener("click", () => showToast("Modal preview stays open while you edit."));
  document.querySelector(".modal-cancel").addEventListener("click", () => showToast("Cancel button preview"));
  document.querySelector(".modal-submit").addEventListener("click", () => showToast("Submit button preview"));
  document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => togglePanel(button.dataset.close)));
  document.getElementById("canvas-content").addEventListener("dragover", (event) => {
    event.preventDefault();
    document.getElementById("canvas-content").classList.add("drag-over");
  });
  document.getElementById("canvas-content").addEventListener("dragleave", (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.classList.remove("drag-over");
  });
  document.getElementById("canvas-content").addEventListener("drop", (event) => {
    event.preventDefault();
    document.getElementById("canvas-content").classList.remove("drag-over");
    const paletteType = event.dataTransfer.getData("application/x-discord-component");
    if (paletteType) addComponent(Number(paletteType), null);
    else {
      const id = event.dataTransfer.getData("application/x-discord-existing");
      if (!id || id !== draggingId) return;
      dragHandled = true;
      const source = findNode(id);
      if (source) {
        const moved = prepareForRoot(source.node);
        detachComponent(source);
        activeComponents().push(moved);
        selectedId = moved.id;
        refresh();
      }
    }
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      focusComponentSearch();
    }
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable) {
      event.preventDefault();
      focusComponentSearch();
    }
    if ((event.key === "Delete" || event.key === "Backspace") && selectedId && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable) removeSelected();
  });
}

function focusComponentSearch() {
  document.getElementById("workspace").classList.remove("sidebar-collapsed");
  document.getElementById("component-search").focus();
}

function setZoom(value) {
  zoom = Math.max(70, Math.min(120, value));
  document.getElementById("zoom-label").textContent = `${zoom}%`;
  document.querySelector(".discord-message").style.zoom = String(zoom / 100);
  document.querySelector(".modal-dialog").style.zoom = String(zoom / 100);
}

function togglePanel(panelId) {
  const workspace = document.getElementById("workspace");
  const collapsedClass = panelId === "sidebar" ? "sidebar-collapsed" : "result-collapsed";
  workspace.classList.toggle(collapsedClass);
}

init();
