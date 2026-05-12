const STEPS = [
  { key: "welcome", title: "Welcome" },
  { key: "ingredients", title: "Gather your ingredients" },
  { key: "mix", title: "Mix the dough" },
  { key: "knead", title: "Knead" },
  { key: "first-prove", title: "First prove" },
  { key: "shape", title: "Shape" },
  { key: "bake", title: "Second prove & bake" },
  { key: "enjoy", title: "Enjoy" },
];

const titleEl = document.getElementById("step-title");
const bodyEl = document.getElementById("step-body");
const progressEl = document.getElementById("progress");
const backBtn = document.getElementById("back");
const nextBtn = document.getElementById("next");

let index = 0;
let activeController = null;
const bodyCache = new Map();

function setNavDisabled(disabled) {
  backBtn.disabled = disabled || index === 0;
  nextBtn.disabled = disabled;
}

function renderNavLabel() {
  nextBtn.textContent =
    index === STEPS.length - 1 ? "Start over" : index === 0 ? "Begin" : "Next";
}

async function streamStep(stepKey, onChunk) {
  const res = await fetch("/api/step", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ stepKey }),
    signal: activeController?.signal,
  });

  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data.error || JSON.stringify(data);
    } catch {
      detail = await res.text();
    }
    throw new Error(`${res.status}: ${detail}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    full += chunk;
    onChunk(full);
  }
  return full;
}

async function render() {
  const step = STEPS[index];
  titleEl.textContent = step.title;
  progressEl.textContent = `Step ${index + 1} of ${STEPS.length}`;
  renderNavLabel();

  if (activeController) activeController.abort();
  activeController = new AbortController();

  if (bodyCache.has(step.key)) {
    bodyEl.innerHTML = bodyCache.get(step.key);
    return;
  }

  bodyEl.innerHTML = '<p style="opacity:0.6">Thinking&hellip;</p>';
  setNavDisabled(true);

  try {
    const full = await streamStep(step.key, (text) => {
      bodyEl.innerHTML = text;
    });
    bodyCache.set(step.key, full);
  } catch (err) {
    if (err.name === "AbortError") return;
    bodyEl.innerHTML = `<p><strong>Couldn't load this step.</strong></p><p style="opacity:0.7">${escapeHtml(err.message)}</p>`;
  } finally {
    setNavDisabled(false);
  }
}

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

backBtn.addEventListener("click", () => {
  if (index > 0) {
    index -= 1;
    render();
  }
});

nextBtn.addEventListener("click", () => {
  if (index === STEPS.length - 1) {
    index = 0;
  } else {
    index += 1;
  }
  render();
});

render();
