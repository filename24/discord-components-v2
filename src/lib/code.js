import { escapeHtml } from "./markdown.js";

export function serializePayload(data, mode, language) {
  const json = JSON.stringify(data, null, 2);
  if (language === "javascript") {
    if (mode === "modal") {
      return `const modal = ${JSON.stringify(data.data, null, 2)};\n\n// Pass the Discord API component data directly to discord.js.\nasync function showModal(interaction) {\n  await interaction.showModal(modal);\n}`;
    }
    return `const { Routes } = require("discord.js");\n\nconst payload = ${json};\n\n// Send raw component data through discord.js REST to avoid local builder serialization.\nasync function sendMessage(channel) {\n  return channel.client.rest.post(Routes.channelMessages(channel.id), { body: payload });\n}`;
  }
  if (language === "python") {
    if (mode === "modal") {
      return `payload = ${toPython(data)}\n\n# Interaction callback type 9. Adapt this payload to your Discord library's modal response API.`;
    }
    return `payload = ${toPython(data)}\n\n# discord.py 2.6+\nasync def send_message(channel):\n    await channel.send(**payload)`;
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

export function highlightCode(source) {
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
  return output + escapeHtml(source.slice(lastIndex));
}
