export function parseImportedPayload(source) {
  const parsed = JSON.parse(source);
  let mode = null;
  let components;
  let modalMeta = null;

  if (Array.isArray(parsed)) {
    components = parsed;
  } else if (parsed && typeof parsed === "object") {
    if (parsed.type === 9 && parsed.data && typeof parsed.data === "object") {
      mode = "modal";
      components = parsed.data.components;
      modalMeta = {
        title: parsed.data.title,
        custom_id: parsed.data.custom_id,
      };
    } else if (Array.isArray(parsed.components)) {
      mode = "message";
      components = parsed.components;
    } else if (Number.isInteger(parsed.type)) {
      components = [parsed];
    }
  }

  if (!Array.isArray(components)) {
    throw new TypeError("Enter a component array or a Discord message or modal payload.");
  }
  validateComponentShape(components);

  return { mode, components, modalMeta };
}

function validateComponentShape(components) {
  for (const component of components) {
    if (!component || typeof component !== "object" || !Number.isInteger(component.type)) {
      throw new TypeError("Every component must be an object with an integer type.");
    }
    if (component.components !== undefined) {
      if (!Array.isArray(component.components)) throw new TypeError("Component children must be an array.");
      validateComponentShape(component.components);
    }
    for (const key of ["accessory", "component"]) {
      if (component[key] !== undefined) {
        if (!component[key] || typeof component[key] !== "object" || !Number.isInteger(component[key].type)) {
          throw new TypeError(`${key} must be a component object with an integer type.`);
        }
        validateComponentShape([component[key]]);
      }
    }
    for (const key of ["items", "groups", "options", "file_types", "channel_types", "default_values"]) {
      if (component[key] === undefined) continue;
      if (!Array.isArray(component[key])) throw new TypeError(`${key} must be an array.`);
      for (const item of component[key]) {
        if (["file_types", "channel_types"].includes(key)) continue;
        if (!item || typeof item !== "object" || Array.isArray(item)) {
          throw new TypeError(`${key} entries must be objects.`);
        }
        if (item.components !== undefined) {
          if (!Array.isArray(item.components)) throw new TypeError("Nested components must be an array.");
          validateComponentShape(item.components);
        }
      }
    }
  }
}
