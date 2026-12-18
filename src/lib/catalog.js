export const COMPONENTS = [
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

export const MODAL_TYPES = new Set([3, 4, 5, 6, 7, 8, 10, 18, 19, 21, 22, 23, 28]);
export const MODAL_ONLY_TYPES = new Set([4, 18, 19, 21, 22, 23, 28]);
export const STORAGE_KEY = "discord-components-v2-studio";
export const SAMPLE_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 128 128'%3E%3Crect width='128' height='128' rx='22' fill='%235865f2'/%3E%3Ccircle cx='64' cy='48' r='24' fill='%23c9cdfc'/%3E%3Cpath d='M18 120c4-26 20-40 46-40s42 14 46 40' fill='%23c9cdfc'/%3E%3C/svg%3E";
let nextId = 1;

export function uid() {
  return `component-${nextId++}`;
}

export const STARTER = [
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

export const STARTER_MODAL = [
  { type: 18, label: "What should we improve?", description: "Share a specific detail.", component: { type: 4, custom_id: "feedback", style: 2, placeholder: "Your feedback", required: true, min_length: 10 } },
  { type: 18, label: "Choose a category", component: { type: 3, custom_id: "category", placeholder: "Select one", options: [{ label: "Components", value: "components" }, { label: "Documentation", value: "docs" }] } },
];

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

export function typeLabel(type) {
  return COMPONENTS.find((item) => item.type === type)?.label || `Component ${type}`;
}

export function svgIcon(name) {
  return `<svg viewBox="0 0 20 20" aria-hidden="true">${ICONS[name] || ICONS.text}</svg>`;
}

export function defaultComponent(type) {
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
    case 13: return { id, type, file: { url: "https://example.com/document.pdf" }, name: "document.pdf", spoiler: false };
    case 14: return { id, type, divider: true, spacing: 1 };
    case 17: return { id, type, accent_color: 5793266, components: [{ id: uid(), type: 10, content: "Container content" }] };
    case 18: return { id, type, label: "Your answer", description: "Add a helpful description", component: { id: uid(), type: 4, custom_id: `input_${id.split("-").pop()}`, style: 1, placeholder: "Type something...", required: true } };
    case 19: return { id, type, custom_id: `upload_${id.split("-").pop()}`, min_values: 1, max_values: 1, required: true };
    case 21: return { id, type, custom_id: `radio_${id.split("-").pop()}`, options: [{ label: "Option 1", value: "option_1" }, { label: "Option 2", value: "option_2" }] };
    case 22: return { id, type, custom_id: `checkbox_group_${id.split("-").pop()}`, options: [{ label: "Option 1", value: "option_1" }, { label: "Option 2", value: "option_2" }] };
    case 23: return { id, type, custom_id: `checkbox_${id.split("-").pop()}`, label: "I agree", required: false };
    case 24: return { id, type, items: [{ label: "More details", description: "Expand to see more.", expanded: true, components: [{ id: uid(), type: 10, content: "Expandable content." }] }] };
    case 25: return { id, type, groups: [{ label: "More actions", components: [{ id: uid(), type: 26, custom_id: `action_${id.split("-").pop()}`, label: "Edit", style: 1 }] }] };
    case 26: return { id, type, custom_id: `action_${id.split("-").pop()}`, label: "New action", style: 1 };
    case 28: return { id, type, custom_id: `color_${id.split("-").pop()}`, required: true, default: 5793266 };
    default: return { id, type };
  }
}

export function prepareForRoot(component, mode) {
  if (mode === "modal" && MODAL_TYPES.has(component.type) && ![10, 18].includes(component.type)) {
    return { id: uid(), type: 18, label: typeLabel(component.type), component };
  }
  if (mode === "message") {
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
