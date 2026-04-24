const submitBtn = document.getElementById("submitBtn");
const edgesInput = document.getElementById("edges");
const errorMessage = document.getElementById("errorMessage");
const responseContainer = document.getElementById("responseContainer");
const outputSection = document.getElementById("outputSection");

function formatJson(value) {
  return JSON.stringify(value, null, 2);
}

function createCard(title, content) {
  return `<div class="card"><h3>${title}</h3><pre>${content}</pre></div>`;
}

function renderTree(tree) {
  if (!tree || Object.keys(tree).length === 0) {
    return '<div class="tree-empty">Empty tree or cycle detected</div>';
  }

  function walk(nodeObj) {
    const keys = Object.keys(nodeObj);
    if (keys.length === 0) {
      return '<span class="tree-node leaf">{}</span>';
    }

    let html = "";
    for (const key of keys) {
      const childHtml = walk(nodeObj[key]);
      if (childHtml === '<span class="tree-node leaf">{}</span>') {
        html += `<li><strong>${key}</strong></li>`;
      } else {
        html += `<li><strong>${key}</strong><ul>${childHtml}</ul></li>`;
      }
    }
    return html;
  }

  return `<ul class="tree-view">${walk(tree)}</ul>`;
}

function showError(text) {
  errorMessage.textContent = text;
  errorMessage.style.display = text ? "block" : "none";
}

function showResponse(data) {
  outputSection.hidden = false;
  const userCard = createCard(
    "Identity",
    `user_id: ${data.user_id}\nemail_id: ${data.email_id}\ncollege_roll_number: ${data.college_roll_number}`
  );

  const summaryCard = createCard("Summary", formatJson(data.summary));
  const invalidCard = createCard("Invalid Entries", formatJson(data.invalid_entries));
  const duplicateCard = createCard("Duplicate Edges", formatJson(data.duplicate_edges));

  const hierarchiesHtml = data.hierarchies
    .map((item) => {
      const treeHtml = item.has_cycle
        ? "<div class=\"tree-cycle\">Cycle detected</div>"
        : renderTree(item.tree);

      return `
        <div class="hierarchy-card">
          <h3>Root: ${item.root}</h3>
          ${item.depth ? `<p>Depth: ${item.depth}</p>` : ""}
          ${item.has_cycle ? "<p class=\"cycle-tag\">Cycle present</p>" : ""}
          ${treeHtml}
        </div>
      `;
    })
    .join("");

  responseContainer.innerHTML = `
    <div class="cards-row">
      ${userCard}
      ${summaryCard}
    </div>
    <div class="cards-row">
      ${invalidCard}
      ${duplicateCard}
    </div>
    <section class="hierarchies">${hierarchiesHtml}</section>
  `;
}

async function submitData() {
  showError("");
  outputSection.hidden = true;

  const rawText = edgesInput.value.trim();
  if (!rawText) {
    showError("Please enter at least one edge in the input area.");
    return;
  }

  const lines = rawText
    .split(/\r?\n|,/) // support new lines and commas
    .map((item) => item.trim())
    .filter(Boolean);

  try {
    const response = await fetch("/bfhl", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ data: lines }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "API request failed.");
    }

    const responseData = await response.json();
    showResponse(responseData);
  } catch (error) {
    showError(error.message);
  }
}

submitBtn.addEventListener("click", submitData);
