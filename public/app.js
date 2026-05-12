const steps = [
  {
    title: "Welcome",
    body: `
      <p>A stottie cake is a flat, dense round loaf from the North East of England — perfect for sandwiches, especially with ham and pease pudding.</p>
      <p>This wizard will walk you through making one from scratch. Allow about <strong>3 hours</strong>, most of which is rising time.</p>
    `,
  },
  {
    title: "Gather your ingredients",
    body: `
      <ul>
        <li>500g strong white bread flour</li>
        <li>7g instant dried yeast (one sachet)</li>
        <li>1 tsp salt</li>
        <li>1 tsp caster sugar</li>
        <li>25g lard or butter, softened</li>
        <li>300ml warm water</li>
      </ul>
      <p>You'll also need a large bowl, a clean tea towel, and a baking tray.</p>
    `,
  },
  {
    title: "Mix the dough",
    body: `
      <p>In a large bowl, combine the flour, yeast, salt, and sugar. Rub in the lard or butter with your fingertips until the mixture looks like fine breadcrumbs.</p>
      <p>Pour in the warm water and mix with a wooden spoon until a shaggy dough forms.</p>
    `,
  },
  {
    title: "Knead",
    body: `
      <p>Turn the dough out onto a lightly floured surface. Knead for <strong>8–10 minutes</strong> until smooth and elastic.</p>
      <p>The dough should spring back when poked. If it's sticky, add flour a tablespoon at a time.</p>
    `,
  },
  {
    title: "First prove",
    body: `
      <p>Place the dough in a lightly oiled bowl, cover with a damp tea towel, and leave somewhere warm for <strong>1 hour</strong>, or until doubled in size.</p>
    `,
  },
  {
    title: "Shape",
    body: `
      <p>Knock the air out of the dough and shape it into a flat round disc about <strong>2cm thick</strong> and <strong>20cm across</strong>.</p>
      <p>Place on a floured baking tray. Press a deep indentation in the centre with your knuckle — this is the traditional stottie dimple.</p>
    `,
  },
  {
    title: "Second prove & bake",
    body: `
      <p>Cover loosely and let it prove again for <strong>30 minutes</strong>. Meanwhile, heat the oven to <strong>220°C / 425°F / Gas 7</strong>.</p>
      <p>Bake for <strong>20–25 minutes</strong> until pale golden and hollow-sounding when tapped underneath.</p>
    `,
  },
  {
    title: "Enjoy",
    body: `
      <p>Cool on a wire rack — or eat warm, split open and filled with whatever takes your fancy.</p>
      <p>Howay, that's a stottie. 🍞</p>
    `,
  },
];

const titleEl = document.getElementById("step-title");
const bodyEl = document.getElementById("step-body");
const progressEl = document.getElementById("progress");
const backBtn = document.getElementById("back");
const nextBtn = document.getElementById("next");

let index = 0;

function render() {
  const step = steps[index];
  titleEl.textContent = step.title;
  bodyEl.innerHTML = step.body;
  progressEl.textContent = `Step ${index + 1} of ${steps.length}`;
  backBtn.disabled = index === 0;
  nextBtn.textContent = index === steps.length - 1 ? "Start over" : index === 0 ? "Begin" : "Next";
}

backBtn.addEventListener("click", () => {
  if (index > 0) {
    index -= 1;
    render();
  }
});

nextBtn.addEventListener("click", () => {
  if (index === steps.length - 1) {
    index = 0;
  } else {
    index += 1;
  }
  render();
});

render();
