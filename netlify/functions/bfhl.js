exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ error: "Only POST is allowed." }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch (error) {
    return {
      statusCode: 400,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ error: "Invalid JSON body." }),
    };
  }

  if (!payload || !Array.isArray(payload.data)) {
    return {
      statusCode: 400,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
      body: JSON.stringify({ error: "Request body must include a data array." }),
    };
  }

  const USER_ID = "johndoe_17091999";
  const EMAIL_ID = "john.doe@college.edu";
  const COLLEGE_ROLL_NUMBER = "21CS1001";

  function normalizeEntry(value) {
    if (typeof value !== "string") {
      return "";
    }
    return value.trim();
  }

  function validateEdge(entry) {
    if (!/^[A-Z]->[A-Z]$/.test(entry)) {
      return false;
    }
    const parts = entry.split("->");
    if (parts.length !== 2) {
      return false;
    }
    return parts[0] !== parts[1];
  }

  function findGroups(nodeList, adjacency) {
    const groups = [];
    const visited = new Set();

    for (const node of nodeList) {
      if (visited.has(node)) {
        continue;
      }
      const group = new Set();
      const stack = [node];
      visited.add(node);

      while (stack.length > 0) {
        const current = stack.pop();
        group.add(current);
        for (const neighbor of adjacency.get(current) || []) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            stack.push(neighbor);
          }
        }
      }

      groups.push(group);
    }

    return groups;
  }

  function hasCycle(group, childrenMap) {
    const seen = new Set();
    const stack = new Set();

    function visit(node) {
      if (stack.has(node)) {
        return true;
      }
      if (seen.has(node)) {
        return false;
      }

      seen.add(node);
      stack.add(node);

      for (const child of childrenMap.get(node) || []) {
        if (group.has(child) && visit(child)) {
          return true;
        }
      }

      stack.delete(node);
      return false;
    }

    for (const node of group) {
      if (!seen.has(node) && visit(node)) {
        return true;
      }
    }

    return false;
  }

  function buildTree(node, childrenMap) {
    const tree = {};
    const children = [...(childrenMap.get(node) || [])].sort();
    for (const child of children) {
      tree[child] = buildTree(child, childrenMap);
    }
    return tree;
  }

  function treeDepth(node, childrenMap) {
    const children = [...(childrenMap.get(node) || [])];
    if (children.length === 0) {
      return 1;
    }
    let maxDepth = 0;
    for (const child of children) {
      const childDepth = treeDepth(child, childrenMap);
      if (childDepth > maxDepth) {
        maxDepth = childDepth;
      }
    }
    return 1 + maxDepth;
  }

  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();
  const duplicateSet = new Set();
  const validEdges = [];

  for (const rawEntry of payload.data) {
    const entry = normalizeEntry(rawEntry);
    if (!validateEdge(entry)) {
      invalidEntries.push(entry);
      continue;
    }
    if (seenEdges.has(entry)) {
      if (!duplicateSet.has(entry)) {
        duplicateEdges.push(entry);
        duplicateSet.add(entry);
      }
      continue;
    }
    seenEdges.add(entry);
    validEdges.push(entry);
  }

  const childParent = new Map();
  const childrenMap = new Map();
  const usedEdges = [];
  const nodeOrder = [];

  for (const edge of validEdges) {
    const [parent, child] = edge.split("->");
    if (childParent.has(child)) {
      continue;
    }
    childParent.set(child, parent);
    usedEdges.push(edge);
    if (!childrenMap.has(parent)) {
      childrenMap.set(parent, new Set());
    }
    childrenMap.get(parent).add(child);
    if (!childrenMap.has(child)) {
      childrenMap.set(child, new Set());
    }
    if (!nodeOrder.includes(parent)) {
      nodeOrder.push(parent);
    }
    if (!nodeOrder.includes(child)) {
      nodeOrder.push(child);
    }
  }

  const adjacency = new Map();
  for (const node of nodeOrder) {
    adjacency.set(node, new Set());
  }

  for (const edge of usedEdges) {
    const [parent, child] = edge.split("->");
    adjacency.get(parent).add(child);
    adjacency.get(child).add(parent);
  }

  const groups = findGroups(nodeOrder, adjacency);
  const hierarchies = [];

  for (const group of groups) {
    const sortedNodes = [...group].sort();
    const cycleFound = hasCycle(group, childrenMap);
    const roots = sortedNodes.filter((node) => !childParent.has(node));
    const root = roots.length > 0 ? roots.sort()[0] : sortedNodes[0];

    if (cycleFound) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    const tree = { [root]: buildTree(root, childrenMap) };
    const depth = treeDepth(root, childrenMap);
    hierarchies.push({ root, tree, depth });
  }

  const totalTrees = hierarchies.filter((item) => !item.has_cycle).length;
  const totalCycles = hierarchies.filter((item) => item.has_cycle).length;
  let largestTreeRoot = "";
  let bestDepth = 0;

  for (const item of hierarchies) {
    if (item.has_cycle) {
      continue;
    }
    if (item.depth > bestDepth || (item.depth === bestDepth && item.root < largestTreeRoot)) {
      bestDepth = item.depth;
      largestTreeRoot = item.root;
    }
  }

  const response = {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot,
    },
  };

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
    body: JSON.stringify(response),
  };
};
