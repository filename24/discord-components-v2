export function hydrate(components, createId) {
  return (Array.isArray(components) ? components : []).map((component) => {
    const node = {
      ...component,
      id: createId(),
      ...(Number.isInteger(component.id) ? { api_id: component.id } : {}),
    };
    if (Array.isArray(component.components)) node.components = hydrate(component.components, createId);
    if (Array.isArray(component.items)) {
      node.items = component.items.map((entry) => {
        const hydrated = { ...entry };
        if (component.type === 24) hydrated.components = hydrate(entry.components, createId);
        else delete hydrated.components;
        return hydrated;
      });
    }
    if (Array.isArray(component.groups)) {
      node.groups = component.groups.map((group) => ({ ...group, components: hydrate(group.components, createId) }));
    }
    if (component.component && typeof component.component === "object") {
      node.component = hydrate([component.component], createId)[0];
    }
    if (component.accessory && typeof component.accessory === "object") {
      node.accessory = hydrate([component.accessory], createId)[0];
    }
    return node;
  });
}

export function findNode(id, components, parent = null) {
  for (const node of components) {
    if (node.id === id) return { node, list: components, parent };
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

export function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object") {
    const result = {};
    for (const [key, item] of Object.entries(value)) {
      if (key === "api_id" && item !== undefined) result.id = clean(item);
      else if (key !== "id" && item !== undefined) result[key] = clean(item);
    }
    return result;
  }
  return value;
}

export function validateComponents(components, path = "components", mode = "message") {
  const issues = [];
  const addIssue = (node, issuePath, message) => {
    issues.push({ componentId: node?.id, path: issuePath, message });
  };
  const componentIds = new Map();
  const customIds = new Map();
  const checkLength = (node, value, issuePath, label, min, max) => {
    if (typeof value !== "string" || value.length < min || value.length > max) {
      addIssue(node, issuePath, `${label} must be ${min === 0 ? "at most " : `between ${min} and `}${max} characters.`);
    }
  };
  const visit = (nodes, parentPath, context = "root") => {
    if (!Array.isArray(nodes)) return;
    nodes.forEach((node, index) => {
      if (!node || typeof node !== "object") return;
      const nodePath = `${parentPath}[${index}]`;
      const apiId = node.api_id ?? (Number.isInteger(node.id) ? node.id : undefined);
      if (apiId !== undefined) {
        if (!Number.isInteger(apiId) || apiId < 0 || apiId > 0xffffffff) {
          addIssue(node, `${nodePath}.id`, "Component ID must be a 32-bit unsigned integer.");
        } else if (componentIds.has(apiId)) {
          addIssue(node, `${nodePath}.id`, `Component ID ${apiId} is already used at ${componentIds.get(apiId)}.`);
        } else {
          componentIds.set(apiId, `${nodePath}.id`);
        }
      }
      if (typeof node.custom_id === "string" && node.custom_id.length > 0) {
        if (customIds.has(node.custom_id)) {
          addIssue(node, `${nodePath}.custom_id`, `Custom ID "${node.custom_id}" is already used at ${customIds.get(node.custom_id)}.`);
        } else {
          customIds.set(node.custom_id, `${nodePath}.custom_id`);
        }
      }
      const booleanFields = {
        2: ["disabled"],
        3: ["disabled", "required"],
        4: ["required"],
        5: ["disabled", "required"],
        6: ["disabled", "required"],
        7: ["disabled", "required"],
        8: ["disabled", "required"],
        11: ["spoiler"],
        14: ["divider"],
        13: ["spoiler"],
        17: ["spoiler"],
        19: ["required"],
        21: ["required"],
        22: ["required"],
        23: ["default"],
        26: ["disabled"],
        28: ["required"],
      }[node.type] || [];
      for (const field of booleanFields) {
        if (node[field] !== undefined && typeof node[field] !== "boolean") {
          addIssue(node, `${nodePath}.${field}`, `${field} must be a boolean.`);
        }
      }

      const allowedByContext = {
        root: mode === "modal" ? [10, 18] : [1, 9, 10, 12, 13, 14, 17, 24],
        actionRow: [2, 3, 5, 6, 7, 8, 25],
        section: [10],
        sectionAccessory: [2, 11, 25],
        container: [1, 9, 10, 12, 13, 14, 24],
        collapsible: [1, 9, 10, 12, 13, 14],
        label: [3, 4, 5, 6, 7, 8, 19, 21, 22, 23, 28],
        overflowGroup: [26],
      }[context];
      if (allowedByContext && !allowedByContext.includes(node.type)) {
        addIssue(node, nodePath, `Component type ${node.type} is not valid in this ${context === "root" ? mode : context} context.`);
      }

      if (node.type === 1) {
        const count = Array.isArray(node.components) ? node.components.length : 0;
        if (count < 1 || count > 5) {
          addIssue(node, `${nodePath}.components`, `Action Row must contain between 1 and 5 components (received ${count}).`);
        } else {
          const children = node.components;
          const validButtons = children.every((child) => [2, 25].includes(child?.type));
          const validSingleSelect = children.length === 1 && [3, 5, 6, 7, 8].includes(children[0]?.type);
          if (!validButtons && !validSingleSelect) {
            addIssue(node, `${nodePath}.components`, "Action Rows contain up to 5 buttons and overflow menus, or a single select component.");
          }
        }
      }

      if (node.type === 2) {
        const style = node.style ?? 1;
        if (![1, 2, 3, 4, 5, 6].includes(style)) addIssue(node, `${nodePath}.style`, "Button style must be between 1 and 6.");
        if (style === 5 && (!node.url || node.custom_id || node.sku_id)) addIssue(node, nodePath, "Link buttons require a URL and cannot include a custom ID or SKU ID.");
        else if (style === 6) {
          if (!node.sku_id) addIssue(node, `${nodePath}.sku_id`, "Premium buttons require a SKU ID.");
          if (node.custom_id || node.label || node.url || node.emoji) addIssue(node, nodePath, "Premium buttons cannot include a custom ID, label, URL, or emoji.");
        } else if (style >= 1 && style <= 4 && (!node.custom_id || node.url || node.sku_id)) {
          addIssue(node, nodePath, "Non-link buttons require a custom ID and cannot include a URL or SKU ID.");
        }
        const hasEmoji = Boolean(node.emoji?.name || node.emoji?.id);
        if (style >= 1 && style <= 5 && !(typeof node.label === "string" && node.label.length > 0) && !hasEmoji) {
          addIssue(node, nodePath, "Button requires a label or emoji.");
        }
        if (node.label !== undefined) checkLength(node, node.label, `${nodePath}.label`, "Button label", 0, 80);
        if (node.custom_id !== undefined) checkLength(node, node.custom_id, `${nodePath}.custom_id`, "Custom ID", 1, 100);
        if (node.url !== undefined) checkLength(node, node.url, `${nodePath}.url`, "Button URL", 1, 512);
        if (node.emoji && !node.emoji.name && !node.emoji.id) addIssue(node, `${nodePath}.emoji`, "Emoji must include a name or emoji ID.");
        if (node.emoji?.animated !== undefined && typeof node.emoji.animated !== "boolean") {
          addIssue(node, `${nodePath}.emoji.animated`, "Emoji animated must be a boolean.");
        }
      }

      if (node.type === 26) {
        const style = node.style ?? 1;
        if (![1, 2, 3].includes(style)) addIssue(node, `${nodePath}.style`, "Menu action style must be 1, 2, or 3.");
        checkLength(node, node.label, `${nodePath}.label`, "Menu action label", 1, 80);
        if (node.description !== undefined) checkLength(node, node.description, `${nodePath}.description`, "Menu action description", 0, 100);
        if (node.custom_id !== undefined) checkLength(node, node.custom_id, `${nodePath}.custom_id`, "Custom ID", 1, 100);
        if (node.url !== undefined) checkLength(node, node.url, `${nodePath}.url`, "Menu action URL", 1, 512);
        if (node.emoji && !node.emoji.name && !node.emoji.id) addIssue(node, `${nodePath}.emoji`, "Emoji must include a name or emoji ID.");
        if (style === 3 && (!node.url || node.custom_id)) addIssue(node, nodePath, "Link menu actions require a URL and cannot include a custom ID.");
        if (style !== 3 && (!node.custom_id || node.url)) addIssue(node, nodePath, "Non-link menu actions require a custom ID and cannot include a URL.");
      }

      if (node.type === 9) {
        const count = Array.isArray(node.components) ? node.components.length : 0;
        if (count < 1 || count > 3) addIssue(node, `${nodePath}.components`, `Section must contain 1 to 3 text displays (received ${count}).`);
        if (!node.accessory) addIssue(node, `${nodePath}.accessory`, "Section requires a button, thumbnail, or overflow menu accessory.");
        if (node.accessory && ![2, 11, 25].includes(node.accessory.type)) addIssue(node.accessory, `${nodePath}.accessory`, "Section accessory must be a button, thumbnail, or overflow menu.");
      }

      if (node.type === 10) {
        if (typeof node.content !== "string" || node.content.length === 0) {
          addIssue(node, `${nodePath}.content`, "Text Display content is required.");
        }
        textDisplayCharacters += typeof node.content === "string" ? node.content.length : 0;
      }

      if (node.type === 11) {
        if (node.description != null) checkLength(node, node.description, `${nodePath}.description`, "Thumbnail description", 0, 1024);
        if (node.size !== undefined && ![0, 1, 2, 3, 4].includes(node.size)) addIssue(node, `${nodePath}.size`, "Thumbnail size must be between 0 and 4.");
        if (!node.media?.url) addIssue(node, `${nodePath}.media.url`, "Thumbnail requires a media URL.");
      }

      if (node.type === 12) {
        const items = Array.isArray(node.items) ? node.items : [];
        const count = items.length;
        if (count < 1 || count > 10) addIssue(node, `${nodePath}.items`, `Media Gallery must contain 1 to 10 items (received ${count}).`);
        items.forEach((item, itemIndex) => {
          if (!item || typeof item !== "object") {
            addIssue(node, `${nodePath}.items[${itemIndex}]`, "Gallery item must be an object.");
            return;
          }
          if (!item.media?.url) addIssue(node, `${nodePath}.items[${itemIndex}].media.url`, "Gallery items require a media URL.");
          if (item.description != null) checkLength(node, item.description, `${nodePath}.items[${itemIndex}].description`, "Media description", 0, 1024);
          if (item.spoiler !== undefined && typeof item.spoiler !== "boolean") {
            addIssue(node, `${nodePath}.items[${itemIndex}].spoiler`, "Media spoiler must be a boolean.");
          }
        });
      }

      if (node.type === 13 && node.file?.url && !node.file.url.startsWith("attachment://")) {
        addIssue(node, `${nodePath}.file.url`, "File components only support attachment:// URLs.");
      }
      if (node.type === 13 && !node.file?.url) addIssue(node, `${nodePath}.file.url`, "File components require an attachment:// URL.");

      if (node.type === 14 && node.spacing !== undefined && ![1, 2].includes(node.spacing)) {
        addIssue(node, `${nodePath}.spacing`, "Separator spacing must be 1 or 2.");
      }

      if (node.type === 17 && node.accent_color !== undefined
        && (!Number.isInteger(node.accent_color) || node.accent_color < 0 || node.accent_color > 0xffffff)) {
        addIssue(node, `${nodePath}.accent_color`, "Accent color must be an RGB integer from 0 to 16777215.");
      }
      if (node.type === 17) {
        const count = Array.isArray(node.components) ? node.components.length : 0;
        if (count < 1 || count > 10) addIssue(node, `${nodePath}.components`, `Container must hold 1 to 10 components (received ${count}).`);
      }

      if (node.type === 18) {
        checkLength(node, node.label, `${nodePath}.label`, "Label text", 1, 45);
        if (node.description !== undefined) checkLength(node, node.description, `${nodePath}.description`, "Label description", 0, 100);
        if (!node.component) addIssue(node, `${nodePath}.component`, "A modal Label must contain one supported input component.");
      }

      if ([3, 4, 5, 6, 7, 8, 19, 21, 22, 23, 28].includes(node.type) && !node.custom_id) {
        addIssue(node, `${nodePath}.custom_id`, "This component requires a custom ID.");
      } else if (node.custom_id !== undefined) {
        checkLength(node, node.custom_id, `${nodePath}.custom_id`, "Custom ID", 1, 100);
      }
      if ([3, 5, 6, 7, 8].includes(node.type) && node.placeholder !== undefined) {
        checkLength(node, node.placeholder, `${nodePath}.placeholder`, "Select placeholder", 0, 150);
      }
      if (node.type === 3) {
        validateSelectOptions(node, nodePath, addIssue, checkLength);
        validateSelectBounds(node, nodePath, addIssue);
        const defaultCount = (Array.isArray(node.options) ? node.options : []).filter((option) => option?.default).length;
        if (defaultCount > (node.max_values ?? 1)) {
          addIssue(node, `${nodePath}.options`, "The number of default options cannot exceed maximum values.");
        }
        if (mode === "modal" && node.disabled) addIssue(node, `${nodePath}.disabled`, "Select menus cannot be disabled in modals.");
        if (mode === "modal" && node.required !== false && (node.min_values ?? 1) < 1) {
          addIssue(node, `${nodePath}.min_values`, "A required String Select must have a minimum value of at least 1.");
        }
      }
      if ([5, 6, 7, 8].includes(node.type)) {
        validateSelectBounds(node, nodePath, addIssue);
        if (mode === "modal" && node.disabled) addIssue(node, `${nodePath}.disabled`, "Select menus cannot be disabled in modals.");
        if (mode === "modal" && node.required !== false && (node.min_values ?? 1) < 1) {
          addIssue(node, `${nodePath}.min_values`, "A required select menu must have a minimum value of at least 1.");
        }
      }
      if (node.type === 8 && node.channel_types !== undefined
        && (!Array.isArray(node.channel_types) || node.channel_types.some((type) => !Number.isInteger(type) || type < 0 || type > 255))) {
        addIssue(node, `${nodePath}.channel_types`, "Channel types must be valid channel type integers.");
      }
      if ([5, 6, 7, 8].includes(node.type)) {
        if (node.default_values !== undefined && !Array.isArray(node.default_values)) {
          addIssue(node, `${nodePath}.default_values`, "Default values must be an array.");
        }
        const defaults = Array.isArray(node.default_values) ? node.default_values : [];
        if (defaults.length > 25) addIssue(node, `${nodePath}.default_values`, "Select menus support at most 25 default values.");
        const validTypes = { 5: ["user"], 6: ["role"], 7: ["user", "role"], 8: ["channel"] }[node.type];
        if (defaults.some((item) => !item?.id || !validTypes.includes(item.type))) {
          addIssue(node, `${nodePath}.default_values`, "Default values must include an ID and a type supported by this select menu.");
        }
      }

      if (node.type === 4) {
        if (![1, 2].includes(node.style ?? 1)) addIssue(node, `${nodePath}.style`, "Text Input style must be 1 (short) or 2 (paragraph).");
        if (node.label !== undefined) checkLength(node, node.label, `${nodePath}.label`, "Text Input label", 1, 45);
        if (node.placeholder !== undefined) checkLength(node, node.placeholder, `${nodePath}.placeholder`, "Text Input placeholder", 0, 100);
        if (node.value !== undefined) checkLength(node, node.value, `${nodePath}.value`, "Text Input value", 0, 4000);
        if (node.min_length !== undefined && (!Number.isInteger(node.min_length) || node.min_length < 0 || node.min_length > 4000)) {
          addIssue(node, `${nodePath}.min_length`, "Text input minimum length must be between 0 and 4000.");
        }
        if (node.max_length !== undefined && (!Number.isInteger(node.max_length) || node.max_length < 1 || node.max_length > 4000)) {
          addIssue(node, `${nodePath}.max_length`, "Text input maximum length must be between 1 and 4000.");
        }
        if (node.min_length !== undefined && node.max_length !== undefined && node.min_length > node.max_length) {
          addIssue(node, nodePath, "Text input minimum length cannot exceed maximum length.");
        }
      }

      if (node.type === 19) {
        validateSelectBounds(node, nodePath, addIssue, 10);
        if (node.required !== false && (node.min_values ?? 1) < 1) {
          addIssue(node, `${nodePath}.min_values`, "A required File Upload must have a minimum value of at least 1.");
        }
        if (node.file_types !== undefined && !Array.isArray(node.file_types)) {
          addIssue(node, `${nodePath}.file_types`, "File type filters must be an array.");
        } else if (node.file_types?.length > 10) addIssue(node, `${nodePath}.file_types`, "File Upload supports at most 10 file type filters.");
        if (Array.isArray(node.file_types) && node.file_types.some((type) => !["image", "video", "audio"].includes(type) && !/^\.[a-z0-9][a-z0-9.+-]*$/i.test(type))) {
          addIssue(node, `${nodePath}.file_types`, "File type filters must be image, video, audio, or a dot-prefixed extension.");
        }
      }

      if (node.type === 21 || node.type === 22) {
        if (node.options !== undefined && !Array.isArray(node.options)) {
          addIssue(node, `${nodePath}.options`, "Options must be an array.");
        }
        const options = Array.isArray(node.options) ? node.options : [];
        const count = options.length;
        const [min, max] = node.type === 21 ? [2, 10] : [1, 10];
        if (count < min || count > max) addIssue(node, `${nodePath}.options`, `${node.type === 21 ? "Radio Group" : "Checkbox Group"} requires ${min} to ${max} options (received ${count}).`);
        validateOptionText(node, options, nodePath, addIssue, checkLength);
        if (node.type === 21 && options.filter((option) => option?.default).length > 1) {
          addIssue(node, `${nodePath}.options`, "Radio Group can have only one default option.");
        }
        if (node.type === 22) validateSelectBounds(node, nodePath, addIssue, 10);
        if (node.type === 22 && options.filter((option) => option?.default).length > (node.max_values ?? 1)) {
          addIssue(node, `${nodePath}.options`, "The number of default options cannot exceed maximum values.");
        }
      }
      if (node.type === 28 && node.default !== undefined
        && (!Number.isInteger(node.default) || node.default < 0 || node.default > 0xffffff)) {
        addIssue(node, `${nodePath}.default`, "Default color must be an RGB integer from 0 to 16777215.");
      }

      if (node.type === 24) {
        const items = Array.isArray(node.items) ? node.items : [];
        const count = items.length;
        if (count < 1 || count > 10) addIssue(node, `${nodePath}.items`, `Collapsible requires 1 to 10 items (received ${count}).`);
        items.forEach((item, itemIndex) => {
          if (!item || typeof item !== "object") {
            addIssue(node, `${nodePath}.items[${itemIndex}]`, "Collapsible item must be an object.");
            return;
          }
          const itemPath = `${nodePath}.items[${itemIndex}]`;
          checkLength(node, item.label, `${itemPath}.label`, "Collapsible item label", 1, 100);
          if (item.description !== undefined) checkLength(node, item.description, `${itemPath}.description`, "Collapsible item description", 0, 100);
          if (item.expanded !== undefined && typeof item.expanded !== "boolean") {
            addIssue(node, `${itemPath}.expanded`, "Collapsible expanded must be a boolean.");
          }
          const childCount = Array.isArray(item.components) ? item.components.length : 0;
          if (childCount < 1) addIssue(node, `${itemPath}.components`, "Collapsible items must contain at least one component.");
        });
      }

      if (node.type === 25) {
        const groups = Array.isArray(node.groups) ? node.groups : [];
        if (node.groups !== undefined && !Array.isArray(node.groups)) addIssue(node, `${nodePath}.groups`, "Overflow Menu groups must be an array.");
        if (groups.length < 1 || groups.length > 8) addIssue(node, `${nodePath}.groups`, "Overflow Menus require 1 to 8 groups.");
        const actionCount = groups.reduce((count, group) => count + (group?.components?.length || 0), 0);
        if (actionCount > 8) addIssue(node, `${nodePath}.groups`, `Overflow Menus support at most 8 menu actions (received ${actionCount}).`);
        groups.forEach((group, groupIndex) => {
          const groupPath = `${nodePath}.groups[${groupIndex}]`;
          if (!group || typeof group !== "object") {
            addIssue(node, groupPath, "Overflow Menu group must be an object.");
            return;
          }
          const count = Array.isArray(group?.components) ? group.components.length : 0;
          if (count < 1 || count > 8) addIssue(node, `${groupPath}.components`, "Overflow Menu groups require 1 to 8 actions.");
          if (group?.label !== undefined) checkLength(node, group.label, `${groupPath}.label`, "Overflow group label", 1, 80);
        });
      }

      visit(node.components, `${nodePath}.components`, node.type === 1 ? "actionRow" : node.type === 9 ? "section" : node.type === 17 ? "container" : context);
      if (node.component) visit([node.component], `${nodePath}.component`, node.type === 18 ? "label" : context);
      if (node.accessory) visit([node.accessory], `${nodePath}.accessory`, node.type === 9 ? "sectionAccessory" : context);
      if (Array.isArray(node.items)) node.items.forEach((item, itemIndex) => visit(item?.components, `${nodePath}.items[${itemIndex}].components`, node.type === 24 ? "collapsible" : context));
      if (Array.isArray(node.groups)) node.groups.forEach((group, groupIndex) => visit(group?.components, `${nodePath}.groups[${groupIndex}].components`, node.type === 25 ? "overflowGroup" : context));
    });
  };
  let textDisplayCharacters = 0;
  visit(components, path);
  if (textDisplayCharacters > 4000) {
    addIssue(null, path, `Text Display content exceeds the 4000 character limit (received ${textDisplayCharacters}).`);
  }
  const componentCount = countComponents(components);
  if (mode === "message" && componentCount > 40) addIssue(null, path, `Messages support up to 40 components (received ${componentCount}).`);
  if (mode === "modal" && components.length > 5) addIssue(null, path, `Modals support up to 5 top-level components (received ${components.length}).`);
  return issues;
}

export function validateModalMetadata(metadata) {
  const issues = [];
  const check = (key, label, maximum) => {
    const value = metadata?.[key];
    if (typeof value !== "string" || value.length < 1 || value.length > maximum) {
      issues.push({
        path: `data.${key}`,
        message: `${label} must be between 1 and ${maximum} characters.`,
      });
    }
  };
  check("title", "Modal title", 45);
  check("custom_id", "Modal custom ID", 100);
  return issues;
}

function validateSelectBounds(node, nodePath, addIssue, maxValues = 25) {
  const min = node.min_values ?? 1;
  const max = node.max_values ?? 1;
  if (!Number.isInteger(min) || min < 0 || min > maxValues) addIssue(node, `${nodePath}.min_values`, `Minimum values must be between 0 and ${maxValues}.`);
  if (!Number.isInteger(max) || max < 1 || max > maxValues) addIssue(node, `${nodePath}.max_values`, `Maximum values must be between 1 and ${maxValues}.`);
  if (min > max) addIssue(node, nodePath, "Minimum values cannot exceed maximum values.");
}

function validateSelectOptions(node, nodePath, addIssue, checkLength) {
  const options = Array.isArray(node.options) ? node.options : [];
  if (options.length < 1 || options.length > 25) addIssue(node, `${nodePath}.options`, `String Select requires 1 to 25 options (received ${options.length}).`);
  validateOptionText(node, options, nodePath, addIssue, checkLength);
  options.forEach((option, index) => {
    if (option.emoji && !option.emoji.name && !option.emoji.id) {
      addIssue(node, `${nodePath}.options[${index}].emoji`, "Emoji must include a name or emoji ID.");
    }
  });
}

function validateOptionText(node, options, nodePath, addIssue, checkLength) {
  options.forEach((option, index) => {
    if (!option || typeof option !== "object") {
      addIssue(node, `${nodePath}.options[${index}]`, "Option must be an object.");
      return;
    }
    const optionPath = `${nodePath}.options[${index}]`;
    checkLength(node, option.label, `${optionPath}.label`, "Option label", 1, 100);
    checkLength(node, option.value, `${optionPath}.value`, "Option value", 1, 100);
    if (option.description !== undefined) checkLength(node, option.description, `${optionPath}.description`, "Option description", 0, 100);
    if (option.default !== undefined && typeof option.default !== "boolean") {
      addIssue(node, `${optionPath}.default`, "Option default must be a boolean.");
    }
    if (option.emoji && ![3].includes(node.type)) addIssue(node, `${optionPath}.emoji`, "Emoji is only supported for String Select options.");
    if (option.emoji?.animated !== undefined && typeof option.emoji.animated !== "boolean") {
      addIssue(node, `${optionPath}.emoji.animated`, "Emoji animated must be a boolean.");
    }
  });
}

export function countComponents(nodes) {
  if (!Array.isArray(nodes)) return 0;
  return nodes.reduce((count, node) => {
    if (!node || typeof node !== "object") return count;
    const itemChildren = (Array.isArray(node.items) ? node.items : []).reduce((total, item) => total + countComponents(item?.components), 0);
    const groupChildren = (Array.isArray(node.groups) ? node.groups : []).reduce((total, group) => total + countComponents(group?.components), 0);
    return count + 1
      + countComponents(node.components)
      + countComponents(node.accessory ? [node.accessory] : [])
      + countComponents(node.component ? [node.component] : [])
      + itemChildren
      + groupChildren;
  }, 0);
}
