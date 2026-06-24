const EDGE_PATTERN = /^([A-Z])->([A-Z])$/;

function parseEdge(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = trimmed.match(EDGE_PATTERN);
  if (!match) return null;
  if (match[1] === match[2]) return null;
  return { parent: match[1], child: match[2], label: `${match[1]}->${match[2]}` };
}

function partitionInput(data) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const seenEdges = new Set();
  const validEdges = [];

  for (const entry of data) {
    const parsed = parseEdge(entry);
    if (!parsed) {
      invalid_entries.push(entry);
      continue;
    }
    if (seenEdges.has(parsed.label)) {
      if (!duplicate_edges.includes(parsed.label)) {
        duplicate_edges.push(parsed.label);
      }
      continue;
    }
    seenEdges.add(parsed.label);
    validEdges.push(parsed);
  }

  return { validEdges, invalid_entries, duplicate_edges };
}

function buildGraph(validEdges) {
  const parentOf = new Map();
  const childrenOf = new Map();
  const nodes = new Set();

  for (const { parent, child } of validEdges) {
    nodes.add(parent);
    nodes.add(child);

    if (!parentOf.has(child)) {
      parentOf.set(child, parent);
      if (!childrenOf.has(parent)) childrenOf.set(parent, []);
      childrenOf.get(parent).push(child);
    }
  }

  return { parentOf, childrenOf, nodes };
}

function findComponents(nodes, validEdges) {
  const adj = new Map();
  for (const node of nodes) adj.set(node, new Set());
  for (const { parent, child } of validEdges) {
    adj.get(parent).add(child);
    adj.get(child).add(parent);
  }

  const visited = new Set();
  const components = [];

  for (const node of nodes) {
    if (visited.has(node)) continue;
    const stack = [node];
    const component = new Set();
    visited.add(node);

    while (stack.length) {
      const current = stack.pop();
      component.add(current);
      for (const next of adj.get(current)) {
        if (!visited.has(next)) {
          visited.add(next);
          stack.push(next);
        }
      }
    }
    components.push(component);
  }

  return components;
}

function componentHasCycle(component, childrenOf) {
  const state = new Map();

  function dfs(node) {
    state.set(node, 1);
    const kids = childrenOf.get(node) || [];
    for (const child of kids) {
      if (!component.has(child)) continue;
      const childState = state.get(child);
      if (childState === 1) return true;
      if (!childState && dfs(child)) return true;
    }
    state.set(node, 2);
    return false;
  }

  for (const node of component) {
    if (!state.has(node) && dfs(node)) return true;
  }
  return false;
}

function pickRoot(component, parentOf) {
  const roots = [...component].filter((node) => !parentOf.has(node));
  if (roots.length > 0) {
    roots.sort();
    return roots[0];
  }
  return [...component].sort()[0];
}

function buildNestedTree(node, childrenOf) {
  const kids = (childrenOf.get(node) || []).slice().sort();
  const branch = {};
  for (const child of kids) {
    branch[child] = buildNestedTree(child, childrenOf);
  }
  return branch;
}

function measureDepth(node, childrenOf) {
  const kids = childrenOf.get(node) || [];
  if (kids.length === 0) return 1;
  return 1 + Math.max(...kids.map((child) => measureDepth(child, childrenOf)));
}

function processComponent(component, parentOf, childrenOf) {
  const root = pickRoot(component, parentOf);
  const cyclic = componentHasCycle(component, childrenOf);

  if (cyclic) {
    return { root, tree: {}, has_cycle: true };
  }

  return {
    root,
    tree: { [root]: buildNestedTree(root, childrenOf) },
    depth: measureDepth(root, childrenOf),
  };
}

function buildSummary(hierarchies) {
  const trees = hierarchies.filter((h) => !h.has_cycle);
  const cycles = hierarchies.filter((h) => h.has_cycle);

  let largest_tree_root = '';
  let maxDepth = -1;

  for (const tree of trees) {
    if (tree.depth > maxDepth || (tree.depth === maxDepth && tree.root < largest_tree_root)) {
      maxDepth = tree.depth;
      largest_tree_root = tree.root;
    }
  }

  return {
    total_trees: trees.length,
    total_cycles: cycles.length,
    largest_tree_root,
  };
}

function processBfhl(data) {
  if (!Array.isArray(data)) {
    throw new Error('Request body must include a "data" array');
  }

  const { validEdges, invalid_entries, duplicate_edges } = partitionInput(data);
  const { parentOf, childrenOf, nodes } = buildGraph(validEdges);
  const components = findComponents(nodes, validEdges);

  const hierarchies = components
    .map((component) => processComponent(component, parentOf, childrenOf))
    .sort((a, b) => a.root.localeCompare(b.root));

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: buildSummary(hierarchies),
  };
}

module.exports = { processBfhl };
