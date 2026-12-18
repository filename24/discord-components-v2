export function hydrate(components, createId) {
  return (Array.isArray(components) ? components : []).map((component) => {
    const node = { ...component, id: createId() };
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
      if (key !== "id" && item !== undefined) result[key] = clean(item);
    }
    return result;
  }
  return value;
}

export function validateComponents(components, path = "components") {
  const issues = [];
  const visit = (nodes, parentPath) => {
    if (!Array.isArray(nodes)) return;
    nodes.forEach((node, index) => {
      if (!node || typeof node !== "object") return;
      const nodePath = `${parentPath}[${index}]`;
      if (node.type === 1) {
        const count = Array.isArray(node.components) ? node.components.length : 0;
        if (count < 1 || count > 5) {
          issues.push({
            componentId: node.id,
            path: `${nodePath}.components`,
            message: `Action Row must contain between 1 and 5 components (received ${count}).`,
          });
        }
      }
      visit(node.components, `${nodePath}.components`);
      if (node.component) visit([node.component], `${nodePath}.component`);
      if (node.accessory) visit([node.accessory], `${nodePath}.accessory`);
      node.items?.forEach((item, itemIndex) => visit(item.components, `${nodePath}.items[${itemIndex}].components`));
      node.groups?.forEach((group, groupIndex) => visit(group.components, `${nodePath}.groups[${groupIndex}].components`));
    });
  };
  visit(components, path);
  return issues;
}

export function countComponents(nodes) {
  return nodes.reduce((count, node) => {
    const itemChildren = (node.items || []).reduce((total, item) => total + countComponents(item.components || []), 0);
    const groupChildren = (node.groups || []).reduce((total, group) => total + countComponents(group.components || []), 0);
    return count + 1
      + countComponents(node.components || [])
      + countComponents(node.accessory ? [node.accessory] : [])
      + countComponents(node.component ? [node.component] : [])
      + itemChildren
      + groupChildren;
  }, 0);
}
