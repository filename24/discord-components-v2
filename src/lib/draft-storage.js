import { STARTER, STARTER_MODAL, STORAGE_KEY } from "./catalog.js";
import { clean, hydrate } from "./component-tree.js";

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch (error) {
    console.warn("Could not restore the saved draft.", error);
    return null;
  }
}

export function loadMessage(createId) {
  const saved = readDraft();
  if (Array.isArray(saved)) return saved.length ? hydrate(saved, createId) : [];
  if (Array.isArray(saved?.message)) return hydrate(saved.message, createId);
  return hydrate(STARTER, createId);
}

export function loadModal(createId) {
  const saved = readDraft();
  return Array.isArray(saved?.modal) ? hydrate(saved.modal, createId) : hydrate(STARTER_MODAL, createId);
}

export function loadModalMetadata() {
  const saved = readDraft();
  return saved?.modalMeta && typeof saved.modalMeta === "object"
    ? { ...saved.modalMeta }
    : { title: "Feedback", custom_id: "feedback_modal" };
}

export function saveDraft(message, modal, modalMeta) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    message: clean(message),
    modal: clean(modal),
    modalMeta,
  }));
}
