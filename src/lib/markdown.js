export function escapeHtml(text) {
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
  value = value.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (match, label, href) => {
    const safeHref = safeMarkdownUrl(href);
    return safeHref
      ? protect(`<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${renderInlineMarkdown(label)}</a>`)
      : escapeHtml(match);
  });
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

export function markdownText(text) {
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
