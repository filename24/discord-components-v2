import { COMPONENTS, MODAL_ONLY_TYPES, MODAL_TYPES, STARTER, STARTER_MODAL, defaultComponent, prepareForRoot, svgIcon, typeLabel, uid } from "./lib/catalog.js";
import { highlightCode, serializePayload } from "./lib/code.js";
import { clean, countComponents, findNode as findComponentNode, hydrate as hydrateComponents, validateComponents, validateModalMetadata } from "./lib/component-tree.js";
import { loadMessage, loadModal, loadModalMetadata, saveDraft } from "./lib/draft-storage.js";
import { parseImportedPayload } from "./lib/import-payload.js";
import { escapeHtml, markdownText } from "./lib/markdown.js";
import { decodeShareState, encodeShareState } from "./lib/share-state.js";

let currentLanguage = "json";
let sharedStateError = false;
const initialSharedState = (() => {
  const encoded = new URLSearchParams(window.location.search).get("state");
  if (!encoded) return null;
  try {
    return decodeShareState(encoded);
  } catch (error) {
    console.warn("Could not load the shared playground state.", error);
    sharedStateError = true;
    return null;
  }
})();
let currentMode = initialSharedState?.mode === "modal" ? "modal" : "message";
let zoom = 100;
let toastTimer;
let draggingId = null;
let dragHandled = false;
let selectedId = null;
let validationIssues = [];
let model = initialSharedState ? hydrateComponents(initialSharedState.message, uid) : loadMessage(uid);
let modalModel = initialSharedState ? hydrateComponents(initialSharedState.modal, uid) : loadModal(uid);
let modalMeta = initialSharedState?.modalMeta || loadModalMetadata();

function hydrate(list) {
  return hydrateComponents(list, uid);
}

function activeComponents() {
  return currentMode === "modal" ? modalModel : model;
}

function findNode(id, list = activeComponents()) {
  return findComponentNode(id, list);
}

function payload() {
  if (currentMode === "modal") {
    return {
      type: 9,
      data: { ...modalMeta, components: clean(modalModel) },
    };
  }
  return { flags: 32768, components: clean(model) };
}

function serialize(language = currentLanguage) {
  return serializePayload(payload(), currentMode, language);
}

function save() {
  try {
    saveDraft(model, modalModel, modalMeta);
  } catch (error) {
    console.warn("Could not save this message in local storage.", error);
    showToast("Could not save locally. Your browser storage may be full.");
  }
  updateShareUrl();
}

function updateShareUrl() {
  const url = new URL(window.location.href);
  url.searchParams.set("state", encodeShareState({
    message: clean(model),
    modal: clean(modalModel),
    modalMeta,
    mode: currentMode,
  }));
  window.history.replaceState(window.history.state, "", url);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2200);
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
      const wrapper = { id: uid(), type: 18, label: item.label || typeLabel(type), component: item };
      if (item.type === 4) delete item.label;
      item = wrapper;
    }
  } else if (currentMode === "message" && type === 26) {
    const rowMenu = selected?.node.type === 1 ? selected.node.components?.find((child) => child.type === 25) : null;
    const menu = selected?.node.type === 25 ? selected.node : selected?.parent?.type === 25 ? selected.parent : rowMenu;
    if (menu) {
      menu.groups ||= [{ components: [] }];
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
      || ([2, 25].includes(item.type) && rowChildren.length < 5 && rowChildren.every((child) => [2, 25].includes(child.type)))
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
    if (section && [2, 11, 25].includes(item.type)) {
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
      collapsible.items ||= [{ label: "More details", components: [] }];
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

function renderGalleryMedia(item) {
  const media = item.media || {};
  const url = media.url || "";
  const path = (() => {
    try { return new URL(url, window.location.href).pathname.toLowerCase(); } catch { return ""; }
  })();
  const contentType = media.content_type || "";
  let element;
  if (contentType.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(path)) {
    element = document.createElement("video");
    element.className = "gallery-media";
    element.controls = true;
    element.src = url;
  } else if (contentType.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(path)) {
    element = document.createElement("audio");
    element.className = "gallery-audio";
    element.controls = true;
    element.src = url;
  } else if (contentType.startsWith("image/") || /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(path)
    || (!contentType && !/\.[a-z0-9]+$/i.test(path))) {
    element = renderImage(url, item.description, "");
  } else {
    element = document.createElement("div");
    element.className = "gallery-file";
    element.textContent = fileNameFromUrl(url) || contentType || "Media";
  }
  if (item.spoiler) {
    element.classList.add("media-spoiler");
    makeSpoilerReveal(element);
  }
  return element;
}

function renderEmoji(parent, emoji, hasLabel = Boolean(parent.textContent)) {
  if (!emoji?.id && !emoji?.name) return;
  if (emoji.id) {
    const image = document.createElement("img");
    image.className = "discord-button-emoji";
    image.alt = emoji.name || "Emoji";
    image.src = `https://cdn.discordapp.com/emojis/${encodeURIComponent(emoji.id)}.${emoji.animated ? "gif" : "webp"}?size=32&quality=lossless`;
    image.addEventListener("error", () => {
      if (emoji.name) image.replaceWith(document.createTextNode(`${emoji.name} `));
      else image.remove();
    }, { once: true });
    parent.prepend(image);
  } else {
    parent.prepend(document.createTextNode(`${emoji.name}${hasLabel ? " " : ""}`));
  }
}

function makeSpoilerReveal(image) {
  image.title = "Spoiler (click to reveal)";
  image.addEventListener("click", (event) => {
    event.stopPropagation();
    image.classList.remove("media-spoiler");
  }, { once: true });
}

function renderNode(node) {
  const wrapper = document.createElement("div");
  wrapper.className = "discord-component";
  wrapper.dataset.id = node.id;
  wrapper.dataset.type = String(node.type);
  if (validationIssues.some((issue) => issue.componentId === node.id)) wrapper.classList.add("invalid-component");
  wrapper.draggable = true;
  if (selectedId === node.id) wrapper.classList.add("selected");
  wrapper.addEventListener("click", (event) => {
    if (event.target.closest("[contenteditable='true']")) {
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
    const id = draggingId;
    const shouldRemove = Boolean(id && !dragHandled && event.dataTransfer.dropEffect === "none");
    draggingId = null;
    dragHandled = false;
    wrapper.classList.remove("dragging");
    document.querySelectorAll(".drop-target").forEach((item) => item.classList.remove("drop-target"));
    if (shouldRemove) removeComponentById(id);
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
      const premium = node.style === 6;
      const label = node.label || (node.emoji ? "" : "Button");
      const button = control("button", `discord-button style-${node.style || 1}${node.style === 5 ? " small" : ""}`, premium ? `Purchase${node.sku_id ? ` · ${node.sku_id}` : ""}` : label);
      button.type = "button";
      button.disabled = Boolean(node.disabled);
      if (!premium) {
        renderEmoji(button, node.emoji);
        if (!label && node.emoji) button.setAttribute("aria-label", node.emoji.name || "Emoji button");
      }
      wrapper.append(button);
      break;
    }
    case 3:
    case 5:
    case 6:
    case 7:
    case 8: {
      wrapper.classList.add("select-component");
      const placeholder = node.placeholder || (node.type === 3 ? "Select an option" : `Select ${typeLabel(node.type).replace(" Select", "").toLowerCase()}`);
      const select = control("button", "discord-select", placeholder);
      select.type = "button";
      select.disabled = Boolean(node.disabled);
      select.setAttribute("aria-expanded", "false");
      const selectedOptions = node.type === 3 ? (node.options || []).filter((option) => option.default) : [];
      if (selectedOptions.length) select.textContent = selectedOptions.map((option) => option.label).join(", ");
      const optionMenu = control("div", "discord-select-options");
      optionMenu.hidden = true;
      if (node.type === 3) {
        for (const option of node.options || []) {
          const optionRow = control("div", "discord-select-option");
          optionRow.setAttribute("role", "option");
          optionRow.setAttribute("aria-selected", String(Boolean(option.default)));
          optionRow.tabIndex = 0;
          renderEmoji(optionRow, option.emoji, true);
          const optionText = control("span", "discord-select-option-text");
          optionText.append(control("strong", "", option.label || "Option"));
          if (option.description) optionText.append(control("small", "", option.description));
          optionRow.append(optionText);
          const choose = (event) => {
            event.stopPropagation();
            const multiple = Number(node.max_values ?? 1) > 1;
            if (multiple) option.default = !option.default;
            else {
              for (const item of node.options) item.default = item === option;
            }
            if ((node.options || []).filter((item) => item.default).length > Number(node.max_values ?? 1)) {
              option.default = false;
            }
            commitPreviewEdit(node);
          };
          optionRow.addEventListener("click", choose);
          optionRow.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              choose(event);
            }
          });
          optionMenu.append(optionRow);
        }
      } else {
        optionMenu.append(control("div", "discord-select-option", `Select ${typeLabel(node.type).replace(" Select", "").toLowerCase()}`));
      }
      select.addEventListener("click", (event) => {
        event.stopPropagation();
        selectedId = node.id;
        updateSelectionStyles();
        renderProperties();
        optionMenu.hidden = !optionMenu.hidden;
        select.setAttribute("aria-expanded", String(!optionMenu.hidden));
      });
      wrapper.append(select, optionMenu);
      break;
    }
    case 4: {
      const input = document.createElement(node.style === 2 ? "textarea" : "input");
      input.className = "discord-input";
      input.placeholder = node.placeholder || "Type something...";
      input.value = node.value || "";
      input.required = Boolean(node.required);
      input.disabled = Boolean(node.disabled);
      if (node.min_length !== undefined) input.minLength = Number(node.min_length);
      if (node.max_length !== undefined) input.maxLength = Number(node.max_length);
      input.addEventListener("input", () => {
        if (input.value) node.value = input.value;
        else delete node.value;
        renderCode();
        save();
      });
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
        node.content = text.innerText.replace(/\n$/, "");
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
      const sizeClass = `media-thumbnail-size-${node.size ?? 0}`;
      const image = renderImage(node.media?.url, node.description, `media-thumbnail ${sizeClass}`);
      image.title = node.description || "";
      if (node.spoiler) {
        image.classList.add("media-spoiler");
        makeSpoilerReveal(image);
      }
      wrapper.append(image);
      if (node.description) wrapper.append(control("div", "media-caption", node.description));
      break;
    }
    case 12: {
      const gallery = control("div", "gallery-grid");
      for (const item of node.items || []) gallery.append(renderGalleryMedia(item));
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
      const separator = control("div", `component-separator${node.spacing === 2 ? " large" : ""}`);
      wrapper.append(separator);
      break;
    }
    case 17: {
      wrapper.classList.add("discord-container");
      if (node.spoiler) wrapper.classList.add("spoiler");
      const color = typeof node.accent_color === "number" ? `#${node.accent_color.toString(16).padStart(6, "0").slice(-6)}` : "";
      if (color) wrapper.style.setProperty("--container-accent", color);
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
      const types = (node.file_types || []).join(", ");
      if (types) upload.title = `Accepted file types: ${types}`;
      wrapper.append(upload);
      break;
    }
    case 21:
    case 22: {
      const options = control("div", "discord-options");
      for (const [index, option] of (node.options || []).entries()) {
        const row = control("div", node.type === 21 ? "discord-radio" : "discord-checkbox");
        row.setAttribute("role", node.type === 21 ? "radio" : "checkbox");
        row.setAttribute("aria-checked", String(Boolean(option.default)));
        row.tabIndex = 0;
        row.append(control("span", "discord-checkmark", option.default ? (node.type === 21 ? "●" : "✓") : ""));
        const text = control("span", "discord-option-text");
        text.append(document.createTextNode(option.label || `Option ${index + 1}`));
        if (option.description) text.append(control("small", "discord-option-description", option.description));
        row.append(text);
        const toggle = (event) => {
          event.stopPropagation();
          if (node.type === 21) {
            for (const item of node.options) item.default = item === option;
          } else {
            option.default = !option.default;
          }
          commitPreviewEdit(node);
        };
        row.addEventListener("click", toggle);
        row.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggle(event);
          }
        });
        options.append(row);
      }
      wrapper.append(options);
      break;
    }
    case 23: {
      const row = control("div", "discord-checkbox");
      row.append(control("span", "discord-checkmark", node.default ? "✓" : ""));
      row.setAttribute("aria-label", "Checkbox input");
      row.setAttribute("role", "checkbox");
      row.setAttribute("aria-checked", String(Boolean(node.default)));
      row.tabIndex = 0;
      const toggle = (event) => {
        event.stopPropagation();
        node.default = !node.default;
        commitPreviewEdit(node);
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle(event);
        }
      });
      wrapper.append(row);
      break;
    }
    case 24: {
      wrapper.classList.add("discord-collapsible");
      for (const [index, item] of (node.items || []).entries()) {
        const details = document.createElement("details");
        details.open = Boolean(item.expanded);
        const summary = document.createElement("summary");
        const summaryContent = control("span", "collapse-summary");
        summaryContent.append(control("span", "collapse-title", item.label || `Item ${index + 1}`));
        if (item.description) summaryContent.append(control("span", "collapse-description", item.description));
        summary.append(summaryContent);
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
      renderEmoji(action, node.emoji);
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

function commitPreviewEdit(node) {
  selectedId = node.id;
  renderCode();
  save();
  const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
  if (preview) preview.replaceWith(renderNode(node));
  renderProperties();
  updateSelectionStyles();
}

function fileNameFromUrl(url = "") {
  try { return decodeURIComponent(new URL(url).pathname.split("/").pop() || ""); } catch { return ""; }
}

function renderCanvas() {
  validationIssues = validateComponents(activeComponents(), "components", currentMode);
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

function updateSelectionStyles() {
  document.querySelectorAll(".discord-component.selected").forEach((node) => node.classList.remove("selected"));
  if (selectedId) document.querySelector(`[data-id="${CSS.escape(selectedId)}"]`)?.classList.add("selected");
}

function fieldInput(label, key, value, { type = "text", options, hint, multiline = false, node } = {}) {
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
    picker.value = value !== undefined && value !== null ? `#${Number(value).toString(16).padStart(6, "0").slice(-6)}` : "#5865f2";
    const text = document.createElement("input");
    text.className = "property-input";
    text.value = picker.value.toUpperCase();
    const set = (color) => {
      if (!/^#[0-9a-f]{6}$/i.test(color)) return;
      picker.value = color;
      text.value = color.toUpperCase();
      updateNodeValue(node, key, parseInt(color.slice(1), 16), false);
      const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
      if (preview && node.type === 17) preview.style.setProperty("--container-accent", color);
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
  input.dataset.propertyKey = key;
  if (!multiline) input.type = type;
  input.value = value ?? "";
  input.addEventListener("input", () => updateNodeValue(node, key, type === "number" ? (input.value === "" ? "" : Number(input.value)) : input.value, false));
  input.addEventListener("change", () => updateNodeValue(node, key, type === "number" ? (input.value === "" ? "" : Number(input.value)) : input.value, true));
  field.append(input);
  return field;
}

function buttonEmojiField(node, key, label) {
  const field = document.createElement("label");
  field.className = "property-field";
  const heading = document.createElement("span");
  heading.className = "property-label";
  heading.textContent = label;
  const input = document.createElement("input");
  input.className = "property-input";
  input.type = "text";
  input.value = node.emoji?.[key] ?? "";
  input.addEventListener("input", () => {
    const emoji = { ...(node.emoji || {}) };
    if (input.value) emoji[key] = input.value;
    else delete emoji[key];
    if (Object.keys(emoji).length) node.emoji = emoji;
    else delete node.emoji;
    if (input.value) {
      node.label = "";
      const labelInput = document.querySelector('[data-property-key="label"]');
      if (labelInput) labelInput.value = "";
    }
    renderCode();
    save();
    const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
    if (preview) preview.replaceWith(renderNode(node));
    updateSelectionStyles();
  });
  field.append(heading, input);
  return field;
}

function updateNodeValue(node, key, value, fullRefresh = true) {
  if (!node) return;
  if (key === "style" && node.type === 2) {
    if (value === 6) {
      delete node.label;
      delete node.custom_id;
      delete node.url;
      delete node.emoji;
    } else {
      delete node.sku_id;
      if (value === 5) {
        delete node.custom_id;
        delete node.url;
      } else {
        delete node.url;
        node.custom_id ||= `button_${node.id?.split("-").pop() || "new"}`;
      }
    }
  }
  if (key === "style" && node.type === 26) {
    if (value === 3) {
      delete node.custom_id;
      delete node.url;
    } else {
      delete node.url;
      node.custom_id ||= `action_${node.id?.split("-").pop() || "new"}`;
    }
  }
  const keys = key.split(".");
  let target = node;
  for (const part of keys.slice(0, -1)) {
    target[part] ||= {};
    target = target[part];
  }
  if (value === "" || (key === "emoji.animated" && !value)) {
    delete target[keys[keys.length - 1]];
    if (!Object.keys(target).length) delete node.emoji;
  } else {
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
    if (key === "value" && node.type === 4) {
      const previewInput = document.querySelector(`[data-id="${CSS.escape(node.id)}"] .discord-input`);
      if (previewInput) previewInput.value = node.value || "";
    }
  }
}

function fieldForOptions(node) {
  const withEmoji = node.type === 3;
  const list = (node.options || []).map((item) => [
    item.label || "", item.value || "", item.description || "",
    ...(withEmoji ? [item.emoji?.name || "", item.emoji?.id || "", item.emoji?.animated ? "true" : ""] : []),
    item.default ? "true" : "",
  ].join(" | ")).join("\n");
  const placeholder = withEmoji
    ? "Label | value | description | emoji name | emoji ID | animated | default"
    : "Label | value | description | default";
  return arrayTextField("Options", list, placeholder, (textarea) => {
    const options = textarea.value.split("\n").filter(Boolean).map((line) => {
      const parts = line.split("|").map((part) => part.trim());
      const [label = "", value = "", description = ""] = parts;
      const [emojiName = "", emojiId = "", animated = "", isDefault = ""] = withEmoji ? parts.slice(3) : parts.slice(3, 4);
      const option = {
        label,
        value: value || label.toLowerCase().replace(/\s+/g, "_"),
      };
      if (description) option.description = description;
      if (emojiName || emojiId) {
        option.emoji = {};
        if (emojiName) option.emoji.name = emojiName;
        if (emojiId) option.emoji.id = emojiId;
        if (animated.toLowerCase() === "true") option.emoji.animated = true;
      }
      if (isDefault.toLowerCase() === "true") option.default = true;
      return option;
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

function fieldForDefaultValues(node) {
  const value = (node.default_values || []).map((item) => `${item.id || ""} | ${item.type || ""}`).join("\n");
  return arrayTextField("Default values", value, "ID | user, role, or channel", (textarea) => {
    const defaultType = { 5: "user", 6: "role", 8: "channel" }[node.type];
    node.default_values = textarea.value.split("\n").filter(Boolean).map((line) => {
      const [id = "", type = ""] = line.split("|").map((part) => part.trim());
      return { id, type: type || defaultType || "user" };
    });
    if (!node.default_values.length) delete node.default_values;
    renderCode();
    save();
  });
}

function fieldForChannelTypes(node) {
  const value = (node.channel_types || []).join(", ");
  return arrayTextField("Channel types", value, "Comma-separated channel type numbers", (textarea) => {
    const types = textarea.value.split(",").map((part) => part.trim()).filter(Boolean).map(Number);
    if (types.length) node.channel_types = types;
    else delete node.channel_types;
    renderCode();
    save();
  });
}

function fieldForFileTypes(node) {
  const value = (node.file_types || []).join(", ");
  return arrayTextField("Accepted file types", value, "image, video, audio, .pdf", (textarea) => {
    const types = textarea.value.split(",").map((part) => part.trim()).filter(Boolean);
    if (types.length) node.file_types = types;
    else delete node.file_types;
    renderCode();
    save();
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
  if (currentMode === "modal") {
    body.append(
      fieldInput("Modal title", "title", modalMeta.title, { node: modalMeta }),
      fieldInput("Custom ID", "custom_id", modalMeta.custom_id, { node: modalMeta }),
    );
  }
  const found = selectedId ? findNode(selectedId) : null;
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
  add("Component ID", "api_id", { type: "number" });
  switch (node.type) {
    case 1:
      body.append(note("Group buttons or selects in a single action row."));
      break;
    case 2:
      body.append(fieldInput("Style", "style", node.style || 1, { type: "select", options: [["1", "Primary"], ["2", "Secondary"], ["3", "Success"], ["4", "Danger"], ["5", "Link"], ["6", "Premium"]], node }));
      if (node.style === 6) add("SKU ID", "sku_id");
      else {
        add("Label", "label");
        if (node.style === 5) add("URL", "url");
        else add("Custom ID", "custom_id");
      }
      body.append(note("Add a Unicode emoji or a custom emoji name and ID."));
      if (node.style !== 6) {
        body.append(buttonEmojiField(node, "name", "Emoji name / Unicode"));
        body.append(buttonEmojiField(node, "id", "Emoji ID"));
        add("Animated emoji", "emoji.animated", { type: "checkbox" });
      }
      add("Disabled", "disabled", { type: "checkbox" });
      break;
    case 3:
    case 5:
    case 6:
    case 7:
    case 8:
      add("Placeholder", "placeholder");
      add("Custom ID", "custom_id");
      add("Minimum values", "min_values", { type: "number" });
      add("Maximum values", "max_values", { type: "number" });
      if ([5, 6, 7, 8].includes(node.type)) body.append(fieldForDefaultValues(node));
      if (node.type === 8) body.append(fieldForChannelTypes(node));
      if (node.type === 3) body.append(fieldForOptions(node));
      if (currentMode === "modal") add("Required", "required", { type: "checkbox" });
      else add("Disabled", "disabled", { type: "checkbox" });
      break;
    case 4:
      add("Style", "style", { type: "select", options: [["1", "Short"], ["2", "Paragraph"]] });
      add("Placeholder", "placeholder");
      add("Value", "value");
      add("Custom ID", "custom_id");
      add("Required", "required", { type: "checkbox" });
      add("Minimum length", "min_length", { type: "number" });
      add("Maximum length", "max_length", { type: "number" });
      break;
    case 9:
      body.append(note("A section contains text and one accessory component."));
      break;
    case 10:
      add("Content", "content", { multiline: true });
      body.append(note("Discord Markdown renders in the preview, including formatting, links, lists, quotes, spoilers, and code blocks."));
      body.append(note("You can also edit the text inline. Press Enter to finish; Shift + Enter adds a line."));
      break;
    case 11:
      add("Image URL", "media.url");
      add("Description", "description");
      add("Size", "size", { type: "select", options: [["0", "Large responsive"], ["1", "Large"], ["2", "Medium responsive"], ["3", "Medium"], ["4", "Small"]] });
      add("Spoiler", "spoiler", { type: "checkbox" });
      break;
    case 12:
      body.append(note("Add one media URL per line. Use URL | description | spoiler to set item details."));
      body.append(fieldForGallery(node));
      break;
    case 13:
      add("File URL", "file.url");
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
      add("Minimum files", "min_values", { type: "number" });
      add("Maximum files", "max_values", { type: "number" });
      add("Required", "required", { type: "checkbox" });
      body.append(fieldForFileTypes(node));
      break;
    case 21:
    case 22:
      add("Custom ID", "custom_id");
      if (node.type === 22) {
        add("Minimum values", "min_values", { type: "number" });
        add("Maximum values", "max_values", { type: "number" });
      }
      add("Required", "required", { type: "checkbox" });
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
      body.append(note("Add one menu action per line: group | label | custom ID | style | description | URL | emoji name | emoji ID | animated."));
      body.append(fieldForMenuActions(node));
      break;
    case 26:
      add("Label", "label");
      add("Style", "style", { type: "select", options: [["1", "Default"], ["2", "Danger"], ["3", "Link"]] });
      add("Description", "description");
      if (node.style === 3) add("URL", "url");
      else add("Custom ID", "custom_id");
      body.append(buttonEmojiField(node, "name", "Emoji name / Unicode"));
      body.append(buttonEmojiField(node, "id", "Emoji ID"));
      add("Animated emoji", "emoji.animated", { type: "checkbox" });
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
    node.items = textarea.value.split("\n").filter(Boolean).map((line, index) => {
      const [label, ...description] = line.split("|");
      const old = node.items[index];
      return {
        ...old,
        label: label.trim(),
        ...(description.join("|").trim() ? { description: description.join("|").trim() } : {}),
        components: old?.components?.length ? old.components : [{ id: uid(), type: 10, content: "Expandable content." }],
      };
    });
    renderCode();
    save();
    const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
    if (preview) preview.replaceWith(renderNode(node));
  });
}

function fieldForMenuActions(node) {
  const current = (node.groups || []).flatMap((group) => (group.components || []).map((item) =>
    [group.label || "", item.label || "", item.custom_id || "", item.style || 1, item.description || "", item.url || "", item.emoji?.name || "", item.emoji?.id || "", item.emoji?.animated ? "true" : ""].join(" | "),
  )).join("\n");
  return arrayTextField("Menu actions", current, "Group | label | custom ID | style | description | URL | emoji name | emoji ID | animated", (textarea) => {
    const groups = new Map();
    for (const [index, line] of textarea.value.split("\n").filter(Boolean).entries()) {
      const [groupLabel = "", label = "", customId = "", styleText = "", description = "", url = "", emojiName = "", emojiId = "", animated = ""] = line.split("|").map((part) => part.trim());
      const groupName = groupLabel || `Group ${index + 1}`;
      if (!groups.has(groupName)) groups.set(groupName, { label: groupLabel, components: [] });
      const style = Number(styleText) || 1;
      const action = { id: uid(), type: 26, label: label || `Action ${index + 1}`, style };
      if (style === 3) action.url = url || "https://example.com";
      else action.custom_id = customId || `action_${index + 1}`;
      if (description) action.description = description;
      if (emojiName || emojiId) {
        action.emoji = {};
        if (emojiName) action.emoji.name = emojiName;
        if (emojiId) action.emoji.id = emojiId;
        if (animated.toLowerCase() === "true") action.emoji.animated = true;
      }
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
  const current = (node.items || []).map((item) => [
    item.media?.url || "", item.description || "", item.spoiler ? "true" : "",
  ].join(" | ")).join("\n");
  return arrayTextField("Media items", current, "URL | description | spoiler", (textarea) => {
    node.items = textarea.value.split("\n").filter(Boolean).map((line) => {
      const [url = "", description = "", spoiler = ""] = line.split("|").map((part) => part.trim());
      const item = { media: { url: url.trim() } };
      if (description) item.description = description;
      if (spoiler.toLowerCase() === "true") item.spoiler = true;
      return item;
    });
    renderCode();
    save();
    const preview = document.querySelector(`[data-id="${CSS.escape(node.id)}"]`);
    if (preview) preview.replaceWith(renderNode(node));
  });
}

function renderCode() {
  validationIssues = validateComponents(activeComponents(), "components", currentMode);
  if (currentMode === "modal") validationIssues.push(...validateModalMetadata(modalMeta));
  const output = document.getElementById("code-output");
  const canExport = validationIssues.length === 0;
  if (canExport) output.innerHTML = highlightCode(serialize());
  else output.textContent = "Code generation is blocked until all payload validation issues are fixed.";
  document.getElementById("copy-code").disabled = !canExport;
  document.getElementById("result-title").textContent = currentMode === "modal" ? "Modal payload" : "Message payload";
  const stem = currentMode === "modal" ? "modal" : "message";
  document.getElementById("code-filename").textContent = currentLanguage === "javascript" ? `${stem}.js` : currentLanguage === "python" ? `${stem}.py` : `${stem}.json`;
  document.getElementById("code-note").innerHTML = currentMode === "modal"
    ? '<span class="note-icon">ⓘ</span><span>Modal responses use interaction callback type <code>9</code>.</span>'
    : '<span class="note-icon">ⓘ</span><span>Components V2 requires the <code>IS_COMPONENTS_V2</code> message flag (<code>32768</code>).</span>';
  renderValidationStatus();
}

function renderValidationStatus() {
  const status = document.getElementById("validation-status");
  status.replaceChildren();
  status.hidden = validationIssues.length === 0;
  if (!validationIssues.length) return;

  const heading = document.createElement("strong");
  heading.textContent = `Payload preflight found ${validationIssues.length} issue${validationIssues.length === 1 ? "" : "s"}`;
  status.append(heading);
  for (const issue of validationIssues) {
    const item = document.createElement("button");
    item.className = "validation-issue";
    item.type = "button";
    item.dataset.componentId = issue.componentId || "";
    const path = document.createElement("code");
    path.textContent = issue.path;
    const message = document.createElement("span");
    message.textContent = issue.message;
    item.append(path, message);
    status.append(item);
  }
}

function refresh() {
  renderCanvas();
  renderCode();
  renderProperties();
  save();
}

function switchMode(mode) {
  currentMode = mode;
  selectedId = null;
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  document.querySelector("#reset-canvas").title = mode === "modal" ? "Reset modal fields" : "Reset to the starter message";
  document.querySelector("#clear-canvas").title = mode === "modal" ? "Remove every modal field" : "Remove every component";
  renderPalette(document.getElementById("component-search").value);
  refresh();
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
      || ([2, 25].includes(moved.type) && children.length < 5 && children.every((child) => [2, 25].includes(child.type)))
      || (moved.type === 25 && !children.length);
    if (compatible) destination = target.node.components ||= [];
  } else if (target.node.type === 9) {
    if (moved.type === 10 && (target.node.components || []).length < 3) destination = target.node.components ||= [];
    else if ([2, 11, 25].includes(moved.type)) destination = target.node;
  } else if ([17, 24].includes(target.node.type)) {
    const allowed = target.node.type === 17
      ? new Set([1, 9, 10, 12, 13, 14, 24])
      : new Set([1, 9, 10, 12, 13, 14]);
    if (allowed.has(moved.type)) {
      if (target.node.type === 17) destination = target.node.components ||= [];
      else {
        target.node.items ||= [{ label: "More details", components: [] }];
        destination = target.node.items[0].components ||= [];
      }
    } else if (rowTypes.has(moved.type) || moved.type === 11 || moved.type === 26) {
      wrapForDestination = true;
      if (target.node.type === 17) destination = target.node.components ||= [];
      else {
        target.node.items ||= [{ label: "More details", components: [] }];
        destination = target.node.items[0].components ||= [];
      }
    }
  } else if (target.node.type === 25 && moved.type === 26) {
    const groups = target.node.groups ||= [{ components: [] }];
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
  if (destination === target.node && target.node.type === 9 && [2, 11, 25].includes(moved.type)) {
    target.node.accessory = moved;
  } else if (destination === target.node && target.node.type === 18) {
    target.node.component = moved;
  } else if (wrapForDestination) {
    destination.push(prepareForRoot(moved, currentMode));
  } else destination.push(moved);
  selectedId = moved.id;
  refresh();
}

function detachComponent(found) {
  const id = found.node.id;
  const parentRowId = found.parent?.type === 1 ? found.parent.id : null;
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
  if (parentRowId) {
    const parentRow = findNode(parentRowId);
    if (parentRow && parentRow.node.components.length === 0) detachComponent(parentRow);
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
  const source = clean(duplicate.node);
  if (!source) return;
  const clone = hydrate([source])[0];
  duplicate.list.splice(duplicate.list.indexOf(duplicate.node) + 1, 0, clone);
  selectedId = clone.id;
  refresh();
  showToast(`${typeLabel(clone.type)} duplicated`);
}

function init() {
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    const active = tab.dataset.mode === currentMode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  renderPalette();
  renderCanvas();
  renderProperties();
  renderCode();
  if (sharedStateError) showToast("The shared link is invalid. Loaded your saved draft instead.");
  updateShareUrl();
  document.querySelectorAll(".mode-tab").forEach((tab) => tab.addEventListener("click", () => switchMode(tab.dataset.mode)));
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
    if (validationIssues.length) return;
    try {
      await navigator.clipboard.writeText(serialize());
      showToast("Code copied to clipboard");
    } catch (error) {
      console.warn("Clipboard access was denied.", error);
      showToast("Clipboard access is unavailable in this browser.");
    }
  });
  const importPanel = document.getElementById("json-import-panel");
  const importToggle = document.getElementById("toggle-json-import");
  importToggle.addEventListener("click", () => {
    importPanel.hidden = !importPanel.hidden;
    importToggle.setAttribute("aria-expanded", String(!importPanel.hidden));
    if (!importPanel.hidden) document.getElementById("json-import-input").focus();
  });
  importPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const error = document.getElementById("json-import-error");
    error.hidden = true;
    try {
      const imported = parseImportedPayload(document.getElementById("json-import-input").value);
      if (imported.mode === "modal") {
        modalModel = hydrate(imported.components);
        modalMeta = imported.modalMeta;
        switchMode("modal");
      } else {
        model = hydrate(imported.components);
        switchMode(imported.mode || currentMode);
      }
      importPanel.hidden = true;
      importToggle.setAttribute("aria-expanded", "false");
      document.getElementById("json-import-input").value = "";
      renderCode();
    } catch (importError) {
      error.textContent = importError instanceof SyntaxError
        ? `Invalid JSON: ${importError.message}`
        : importError.message || "Could not import this payload.";
      error.hidden = false;
    }
  });
  document.getElementById("share-link").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Share link copied");
    } catch (error) {
      console.warn("Clipboard access was denied.", error);
      showToast("Clipboard access is unavailable in this browser.");
    }
  });
  document.getElementById("validation-status").addEventListener("click", (event) => {
    const item = event.target.closest("[data-component-id]");
    if (!item?.dataset.componentId) return;
    selectedId = item.dataset.componentId;
    updateSelectionStyles();
    renderProperties();
    document.querySelector(`[data-id="${CSS.escape(selectedId)}"]`)?.scrollIntoView({ block: "nearest" });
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
      if (!id) return;
      dragHandled = true;
      if (id === draggingId) return;
      const source = findNode(id);
      if (source) {
        const moved = prepareForRoot(source.node, currentMode);
        detachComponent(source);
        activeComponents().push(moved);
        selectedId = moved.id;
        refresh();
      }
    }
  });
  document.addEventListener("keydown", handleGlobalKeydown);
  return () => document.removeEventListener("keydown", handleGlobalKeydown);
}

function handleGlobalKeydown(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    focusComponentSearch();
  }
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable) {
    event.preventDefault();
    focusComponentSearch();
  }
  if ((event.key === "Delete" || event.key === "Backspace") && selectedId && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) && !document.activeElement.isContentEditable) removeSelected();
}

function focusComponentSearch() {
  document.getElementById("workspace").classList.remove("sidebar-collapsed");
  document.getElementById("component-search").focus();
}

function setZoom(value) {
  zoom = Math.max(70, Math.min(120, value));
  document.getElementById("zoom-label").textContent = `${zoom}%`;
  document.querySelector(".discord-message").style.zoom = String(zoom / 100);
}

function togglePanel(panelId) {
  const workspace = document.getElementById("workspace");
  const collapsedClass = panelId === "sidebar" ? "sidebar-collapsed" : "result-collapsed";
  workspace.classList.toggle(collapsedClass);
}

export { init };
