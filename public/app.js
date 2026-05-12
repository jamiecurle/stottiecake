const SIZES = [
  { key: "large",  label: "Large",  per: { fat: 17, water: 100, milk: 67, yeast: 4,    flour: 267, salt: 2   } },
  { key: "medium", label: "Medium", per: { fat: 11, water: 66,  milk: 44, yeast: 2.86, flour: 176, salt: 1.1 } },
  { key: "small",  label: "Small",  per: { fat: 8,  water: 50,  milk: 33, yeast: 2,    flour: 133, salt: 1   } },
  { key: "micro",  label: "Micro",  per: { fat: 7,  water: 42,  milk: 28, yeast: 2,    flour: 112, salt: 2   } },
];

const INGREDIENT_ORDER = ["flour", "water", "milk", "yeast", "fat", "salt"];

const INGREDIENT_META = {
  flour: { label: "Strong bread flour", unit: "g" },
  water: { label: "Warm water",          unit: "ml" },
  milk:  { label: "Warm milk",           unit: "ml" },
  yeast: { label: "Instant dried yeast", unit: "g" },
  fat:   { label: "Lard or dripping",    unit: "g" },
  salt:  { label: "Salt",                unit: "g" },
};

// Nutrition values per gram of raw ingredient.
// Sources: typical UK label data for strong white bread flour,
// semi-skimmed milk, instant dried yeast, lard, and table salt.
const NUTRITION_PER_G = {
  flour: { kcal: 3.48, fat: 0.015, sat: 0.002, carbs: 0.71,  sugars: 0.015, fibre: 0.034, protein: 0.12, salt: 0     },
  water: { kcal: 0,    fat: 0,     sat: 0,     carbs: 0,     sugars: 0,     fibre: 0,     protein: 0,    salt: 0     },
  milk:  { kcal: 0.46, fat: 0.017, sat: 0.011, carbs: 0.047, sugars: 0.047, fibre: 0,     protein: 0.034,salt: 0.001 },
  yeast: { kcal: 2.95, fat: 0.076, sat: 0.01,  carbs: 0.31,  sugars: 0,     fibre: 0.27,  protein: 0.41, salt: 0     },
  fat:   { kcal: 9.0,  fat: 1.0,   sat: 0.4,   carbs: 0,     sugars: 0,     fibre: 0,     protein: 0,    salt: 0     },
  salt:  { kcal: 0,    fat: 0,     sat: 0,     carbs: 0,     sugars: 0,     fibre: 0,     protein: 0,    salt: 1.0   },
};

// Bread loses roughly 12% of its raw weight to evaporation during baking.
const BAKE_YIELD = 0.88;

// UK Reference Intakes for an average adult.
const REFERENCE_INTAKE = {
  kcal: 2000,
  kj: 8400,
  fat: 70,
  sat: 20,
  carbs: 260,
  sugars: 90,
  protein: 50,
  salt: 6,
};

const STATE_KEY = "stottie:v1";
const defaultState = { size: "medium", count: 1 };

function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return {
      size: SIZES.some((s) => s.key === parsed.size) ? parsed.size : defaultState.size,
      count: Number.isFinite(parsed.count) && parsed.count >= 1 ? Math.min(20, Math.round(parsed.count)) : defaultState.count,
    };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

const state = loadState();

function formatAmount(grams) {
  if (grams < 10) return grams.toFixed(1).replace(/\.0$/, "");
  return String(Math.round(grams));
}

function computeNutrition() {
  const size = SIZES.find((s) => s.key === state.size);
  const perStottie = { kcal: 0, fat: 0, sat: 0, carbs: 0, sugars: 0, fibre: 0, protein: 0, salt: 0 };
  let rawWeight = 0;

  for (const [ingredient, grams] of Object.entries(size.per)) {
    rawWeight += grams;
    const n = NUTRITION_PER_G[ingredient];
    for (const key of Object.keys(perStottie)) {
      perStottie[key] += grams * n[key];
    }
  }

  const bakedWeight = rawWeight * BAKE_YIELD;
  const per100g = {};
  for (const key of Object.keys(perStottie)) {
    per100g[key] = (perStottie[key] / bakedWeight) * 100;
  }

  return { perStottie, per100g, bakedWeight };
}

function fmtGrams(value, opts = {}) {
  const { dp = 1 } = opts;
  if (value < 0.1) return "0g";
  if (value < 10) return `${value.toFixed(dp)}g`;
  return `${Math.round(value)}g`;
}

function fmtEnergy(kcal) {
  const kj = Math.round(kcal * 4.184);
  return `${kj}kJ<br><span class="nutrition__kcal">${Math.round(kcal)}kcal</span>`;
}

function fmtRiPct(value, riKey) {
  if (!REFERENCE_INTAKE[riKey]) return "";
  const pct = Math.round((value / REFERENCE_INTAKE[riKey]) * 100);
  return `${pct}%`;
}

function renderNutritionPanel() {
  const size = SIZES.find((s) => s.key === state.size);
  const { perStottie, per100g, bakedWeight } = computeNutrition();
  const perWeightLabel = Math.round(bakedWeight);

  const rows = [
    { label: "Energy",         key: "kcal", energy: true },
    { label: "Fat",            key: "fat" },
    { label: "of which saturates", key: "sat", indent: true },
    { label: "Carbohydrate",   key: "carbs" },
    { label: "of which sugars",key: "sugars", indent: true },
    { label: "Fibre",          key: "fibre", noRi: true },
    { label: "Protein",        key: "protein" },
    { label: "Salt",           key: "salt" },
  ];

  const body = rows
    .map((row) => {
      const a = per100g[row.key];
      const b = perStottie[row.key];
      const cellA = row.energy ? fmtEnergy(a) : fmtGrams(a);
      const cellB = row.energy ? fmtEnergy(b) : fmtGrams(b);
      const ri = row.energy
        ? fmtRiPct(b, "kcal")
        : row.noRi
        ? ""
        : fmtRiPct(b, row.key);
      const cls = row.indent ? ' class="nutrition__indent"' : "";
      return `<tr${cls}><th scope="row">${row.label}</th><td>${cellA}</td><td>${cellB}</td><td>${ri}</td></tr>`;
    })
    .join("");

  const stottieLabel = `Each stottie (~${perWeightLabel}g) contains`;
  const plural = state.count > 1 ? "s" : "";

  return `
    <h2 class="nutrition__title">Nutrition</h2>
    <p class="nutrition__caption">For one ${size.label.toLowerCase()} stottie. Estimates from typical UK ingredient values.</p>
    <table class="nutrition__table">
      <thead>
        <tr>
          <th>Typical values</th>
          <th>100g contains</th>
          <th>${stottieLabel}</th>
          <th>% RI*</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>
    <p class="nutrition__footnote">Batch: ${state.count} stottie${plural}. RI* = Reference Intake of an average adult (8400 kJ / 2000 kcal).</p>
  `;
}

function renderIngredients() {
  const size = SIZES.find((s) => s.key === state.size);
  const count = state.count;
  const plural = count > 1 ? "s" : "";
  const rows = INGREDIENT_ORDER.map((key) => {
    const total = size.per[key] * count;
    const { label, unit } = INGREDIENT_META[key];
    return `<li><strong>${formatAmount(total)}${unit}</strong> &nbsp;${label}</li>`;
  }).join("");
  return `
    <p>For <strong>${count}</strong> ${size.label.toLowerCase()} stottie${plural}:</p>
    <ul class="ingredients">${rows}</ul>
    <p class="hint">Hint: warm the water and milk to about body temperature — neither hot nor cold.</p>
  `;
}

function renderPicker() {
  const sizeOptions = SIZES.map(
    (s) => `<option value="${s.key}"${s.key === state.size ? " selected" : ""}>${s.label}</option>`,
  ).join("");

  return `
    <p>A stottie cake is a flat round loaf from the North East — perfect for a ham-and-pease-pudding sandwich. Tell us what you're making and we'll size the recipe for you.</p>
    <form class="picker" id="picker">
      <label class="field">
        <span class="field__label">Size</span>
        <select name="size" class="field__control">${sizeOptions}</select>
      </label>
      <label class="field">
        <span class="field__label">How many</span>
        <input name="count" type="number" min="1" max="20" step="1" value="${state.count}" class="field__control" inputmode="numeric">
      </label>
    </form>
    <p class="hint">Large is a proper sandwich-bait stottie. Micro is roughly a bap.</p>
  `;
}

function bindPicker(root) {
  const form = root.querySelector("#picker");
  if (!form) return;
  form.addEventListener("change", () => {
    const data = new FormData(form);
    state.size = String(data.get("size") || defaultState.size);
    const count = Number(data.get("count"));
    state.count = Number.isFinite(count) && count >= 1 ? Math.min(20, Math.round(count)) : 1;
    saveState();
    renderNutrition();
  });
  form.addEventListener("input", (e) => {
    if (e.target instanceof HTMLInputElement && e.target.name === "count") {
      const count = Number(e.target.value);
      if (Number.isFinite(count) && count >= 1) {
        state.count = Math.min(20, Math.round(count));
        saveState();
        renderNutrition();
      }
    }
  });
}

const STEPS = [
  {
    title: "Choose your stottie",
    body: renderPicker,
    bind: bindPicker,
  },
  {
    title: "Ingredients",
    body: renderIngredients,
  },
  {
    title: "Equipment",
    body: () => `
      <ul>
        <li>A large mixing bowl</li>
        <li>A hot surface to bake the stottie on — a heavy baking tray works, a baking stone is better</li>
        <li>A clean tea towel</li>
        <li>Kitchen scales</li>
      </ul>
    `,
  },
  {
    title: "Mix the dough",
    body: () => `
      <p>Combine the flour, yeast, and salt in the bowl. Rub the fat in with your fingertips until the mixture looks like fine breadcrumbs.</p>
      <p>Pour in the warm water and milk and mix with a wooden spoon until a shaggy dough forms.</p>
    `,
  },
  {
    title: "Knead",
    body: () => `
      <p>Turn the dough out onto a lightly floured surface. Knead for <strong>8–10 minutes</strong> until smooth and elastic — it should spring back when you poke it.</p>
      <p>If it's sticky, add flour a tablespoon at a time. Resist the urge to add too much.</p>
    `,
  },
  {
    title: "First prove",
    body: () => `
      <p>Place the dough in a lightly oiled bowl, cover with a damp tea towel, and leave somewhere warm for about <strong>1 hour</strong>, or until doubled in size.</p>
    `,
  },
  {
    title: "Shape",
    body: () => `
      <p>Knock the air out of the dough and shape it into a flat round disc about <strong>2cm thick</strong>.</p>
      <p>Place on a floured tray. Press a deep indentation in the centre with your knuckle — the traditional stottie dimple. Dust the top with flour.</p>
    `,
  },
  {
    title: "Second prove & bake",
    body: () => `
      <p>Cover loosely and prove again for <strong>30 minutes</strong>. Heat the oven to <strong>220°C / 425°F / Gas 7</strong> while it proves.</p>
      <p>Bake for <strong>20–25 minutes</strong> until pale golden on top and hollow-sounding when you tap underneath.</p>
    `,
  },
  {
    title: "Enjoy",
    body: () => `
      <p>Cool on a wire rack — or eat warm, split open and filled with ham and pease pudding, or whatever takes your fancy.</p>
      <p>Howay, that's a stottie. 🍞</p>
    `,
  },
];

const titleEl = document.getElementById("step-title");
const bodyEl = document.getElementById("step-body");
const progressEl = document.getElementById("progress");
const backBtn = document.getElementById("back");
const nextBtn = document.getElementById("next");
const nutritionEl = document.getElementById("nutrition");

let index = 0;

function renderNutrition() {
  nutritionEl.innerHTML = renderNutritionPanel();
}

function render() {
  const step = STEPS[index];
  titleEl.textContent = step.title;
  bodyEl.innerHTML = step.body();
  progressEl.textContent = `Step ${index + 1} of ${STEPS.length}`;
  backBtn.disabled = index === 0;
  nextBtn.textContent =
    index === STEPS.length - 1 ? "Start over" : index === 0 ? "Get started" : "Next";
  if (typeof step.bind === "function") step.bind(bodyEl);
  renderNutrition();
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
