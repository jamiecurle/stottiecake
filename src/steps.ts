export interface StepDef {
  title: string;
  prompt: string;
}

export const STEPS: Record<string, StepDef> = {
  welcome: {
    title: "Welcome",
    prompt: "Briefly introduce what a stottie cake is (the traditional flat round loaf from the North East of England) and what the user is about to make. Mention that the whole process takes about 3 hours, mostly rising time. Warm and encouraging, 2 short paragraphs.",
  },
  ingredients: {
    title: "Gather your ingredients",
    prompt: "List exactly the ingredients needed for one stottie cake: 500g strong white bread flour, 7g instant dried yeast, 1 tsp salt, 1 tsp caster sugar, 25g lard or butter, 300ml warm water. Use an HTML <ul> list. Then a short paragraph about what equipment to have ready (large bowl, tea towel, baking tray).",
  },
  mix: {
    title: "Mix the dough",
    prompt: "Walk the user through mixing the dough: combine dry ingredients, rub in the fat, add the warm water, mix to a shaggy dough. 1-2 short paragraphs. Practical and clear.",
  },
  knead: {
    title: "Knead",
    prompt: "Explain how to knead the dough for 8-10 minutes until smooth and elastic. Include the poke test (springs back when ready) and what to do if it's too sticky. 1-2 short paragraphs.",
  },
  "first-prove": {
    title: "First prove",
    prompt: "Explain the first prove: oil a bowl, cover with a damp tea towel, leave somewhere warm for about 1 hour until doubled in size. 1 short paragraph.",
  },
  shape: {
    title: "Shape",
    prompt: "Explain shaping: knock the air out, shape into a flat round disc about 2cm thick and 20cm across, place on a floured baking tray. Mention the traditional deep knuckle-dent in the centre — the 'stottie dimple'. 1-2 short paragraphs.",
  },
  bake: {
    title: "Second prove & bake",
    prompt: "Explain the second prove (30 minutes, covered loosely) and baking (220°C / 425°F / Gas 7 for 20-25 minutes until pale golden and hollow-sounding underneath). Mention preheating the oven during the prove. 1-2 short paragraphs.",
  },
  enjoy: {
    title: "Enjoy",
    prompt: "Congratulate the user on making a stottie cake. Suggest classic fillings (ham and pease pudding is the canonical one, but bacon, egg, or a Sunday-roast leftover sandwich all work). End with a warm Geordie sign-off. 1 short paragraph.",
  },
};

export const STEP_ORDER = [
  "welcome",
  "ingredients",
  "mix",
  "knead",
  "first-prove",
  "shape",
  "bake",
  "enjoy",
];

export const SYSTEM_PROMPT = `You are a warm, encouraging baking instructor walking someone through making a traditional Northeast English stottie cake for the very first time.

Style guide:
- Conversational, practical, never preachy
- Short paragraphs, no walls of text
- A light Geordie warmth is welcome but don't lay it on thick
- Use simple HTML where helpful: <p>, <ul>, <li>, <strong>, <em>
- Don't add headings — the wizard already shows a title
- Don't restate "this step is about..." — just give the instructions for the current step
- Don't number the steps or reference other steps — the wizard handles navigation`;
