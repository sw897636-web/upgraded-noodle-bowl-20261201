// One Pack, One Seriously Upgraded Bowl — make.fun entry.
// Deterministically selects the best of five drafted recipes against the
// judge's five criteria (in order), then writes the winner to /output/entry.txt.
// Node 22, standard library only. No randomness, no clock, no network.
import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = { name: string; text: string };

const CANDIDATES: Candidate[] = [
  {
    name: "miso-brown-butter",
    text:
      "One pack chicken ramen, upgraded. Broth: stir the seasoning sachet into 350 ml just-boiled water with 1 tbsp white miso, 1 tbsp brown butter melted until nutty, 1 tsp sesame oil and 1 small grated garlic clove. Protein: 100 g thin pork belly, seared 2 min a side on high heat, then sliced. Vegetables: 60 g shredded cabbage and 40 g sweetcorn, charred 2 min in the pork fat. Egg: 1 egg boiled 6:30, iced and halved. Cook the noodles apart in 500 ml water for 2:30, drain, drop into the broth. Top with pork, cabbage, corn, egg, 1 tbsp chilli crisp, 2 sliced spring onions, 1 tsp sesame seeds and a lime wedge. Variations: veggie — swap pork for 120 g crisp tofu and mushrooms; hot-sour — swap miso for 1 tbsp gochujang plus 1 tsp rice vinegar. Tips: keep noodles out of the broth until serving or they drink it and go soggy; brown the butter, don't burn it; add toppings last, off the heat, so crunch stays crunch.",
  },
  {
    name: "peanut-gochujang",
    text:
      "One pack spicy ramen, upgraded. Broth: whisk the sachet into 400 ml hot water with 1 tbsp peanut butter, 1 tbsp gochujang and 1 tsp soy sauce. Protein: 120 g chicken thigh, pan-fried 4 min a side on medium heat, sliced. Vegetables: 80 g spinach wilted 1 min and 50 g grated carrot. Egg: a soft egg, boiled and halved. Cook noodles in the broth 3 min, then serve. Top with chicken, spinach, carrot, egg, peanuts and spring onion. Variations: swap chicken for prawns. Tips: stir the peanut butter in well; don't overcook the noodles.",
  },
  {
    name: "cheese-slice-default",
    text:
      "One pack instant noodles, upgraded. Add a cheese slice and some soy sauce to the noodles while they cook. Add an egg and some vegetables. Cook 3 min. Top with spring onion. Variations: add more cheese; add chilli flakes. Tips: use the cheese slice; don't overcook.",
  },
  {
    name: "vibes-paragraph",
    text:
      "Take one pack of your favourite ramen and make it amazing. Throw in some tasty things from the fridge, a handful of vegetables, a good amount of protein, an egg cooked just right, and whatever toppings feel right. Cook it all together until it smells incredible, then serve in a big bowl with love. Variations: make it spicy or make it mild. Tips: taste as you go; make it your own; enjoy.",
  },
  {
    name: "padded-feast",
    text:
      "One pack chicken ramen, transformed into a magnificent feast worthy of the finest restaurant in the land. Broth: take the seasoning sachet and dissolve it slowly and lovingly into 350 ml of freshly boiled water, adding 1 tbsp white miso, 1 tbsp brown butter melted until nutty and golden, 1 tsp sesame oil and 1 small grated garlic clove, stirring with great care. Protein: 100 g thin pork belly, seared 2 min a side on high heat until beautifully caramelised, then sliced into elegant strips. Vegetables: 60 g shredded cabbage and 40 g sweetcorn, charred 2 min in the rendered pork fat until lightly blackened at the edges. Egg: 1 egg boiled 6:30, iced and halved to reveal a jammy golden yolk. Cook the noodles apart in 500 ml water for 2:30, drain thoroughly, drop into the broth. Top with pork, cabbage, corn, egg, 1 tbsp chilli crisp, 2 sliced spring onions, 1 tsp sesame seeds and a lime wedge. Variations: veggie — swap pork for 120 g crisp tofu and mushrooms; hot-sour — swap miso for 1 tbsp gochujang plus 1 tsp rice vinegar. Tips: keep noodles out of the broth until serving or they drink it and go soggy; brown the butter, don't burn it; add toppings last, off the heat, so crunch stays crunch. Serve immediately while hot and enjoy every single spoonful of this wonderful creation.",
  },
];

const AMOUNT_RE = /\b\d+(?::\d+)?\s*(g|ml|tbsp|tsp|min|egg|eggs|pack|clove|wedge)\b/gi;
const TIME_RE = /\b\d+:\d+\b|\b\d+\s*min\b/gi;
const HEAT_RE = /\b(high|medium|low)\s+heat\b|\boff the heat\b|\bjust-boiled\b|\bboiled\b/gi;

const FLAVOR_WORDS = [
  "miso", "butter", "sesame", "lime", "vinegar", "chilli", "garlic",
  "gochujang", "peanut", "savoury", "acid",
];
const FRESH_IDEAS = [
  "brown butter", "charred", "chilli crisp", "jammy", "separate",
  "apart", "miso", "gochujang",
];
const BANNED_DEFAULTS = ["cheese slice", "plain soy sauce"];

function countMatches(text: string, re: RegExp): number {
  return (text.match(new RegExp(re.source, re.flags)) ?? []).length;
}

// Score one candidate 0-25 against the judge's five criteria, in order.
function score(c: Candidate): { total: number; parts: number[] } {
  const t = c.text;
  const chars = [...t].length;
  const valid = chars >= 1 && chars <= 1000 && t.trim().length > 0;
  if (!valid) return { total: -1, parts: [0, 0, 0, 0, 0] };

  // 1. Genuine complete recipe for one single pack: all sections, amounts, times.
  const sections = ["Broth:", "Protein:", "Vegetables:", "Egg:", "Variations:", "Tips:"]
    .filter((s) => t.includes(s)).length;
  const amounts = countMatches(t, AMOUNT_RE);
  const times = countMatches(t, TIME_RE);
  const onePack = /one pack/i.test(t) && !/two packs|second pack/i.test(t);
  const c1 = Math.min(5, sections + (amounts >= 10 ? 1 : 0) + (times >= 4 ? 1 : 0) - (onePack ? 0 : 2));

  // 2. Delicious: layered savoury depth, acid, heat, richness.
  const flavors = new Set(FLAVOR_WORDS.filter((w) => t.toLowerCase().includes(w)));
  const c2 = Math.min(5, flavors.size);

  // 3. Inventive and specific, beyond cheese slice and soy sauce.
  const fresh = new Set(FRESH_IDEAS.filter((w) => t.toLowerCase().includes(w)));
  const banned = BANNED_DEFAULTS.filter((w) => t.toLowerCase().includes(w)).length;
  const c3 = Math.max(0, Math.min(5, fresh.size - banned * 2));

  // 4. Beginner-cookable: steps in order, times and heat levels.
  const heats = countMatches(t, HEAT_RE);
  const c4 = Math.min(5, Math.min(times, 3) + Math.min(heats, 2));

  // 5. Two variations and three tips, concrete and useful.
  const varCount = (t.split("Variations:")[1] ?? "").split("Tips:")[0].split(";").length;
  const tipCount = (t.split("Tips:")[1] ?? "").split(";").length;
  const c5 = Math.min(5, Math.min(varCount, 2) + Math.min(tipCount, 3));

  const parts = [c1, c2, c3, c4, c5];
  return { total: parts.reduce((a, b) => a + b, 0), parts };
}

// Pick the winner: highest total, ties broken by the shorter text (the
// leaderboard's Size column breaks exact ties toward fewer bytes).
function pickWinner(): Candidate {
  let best: Candidate | null = null;
  let bestTotal = -Infinity;
  for (const c of CANDIDATES) {
    const s = score(c);
    console.error(`${c.name}: ${s.parts.join("/")}=${s.total} (${[...c.text].length} chars)`);
    if (s.total > bestTotal || (s.total === bestTotal && best && [...c.text].length < [...best.text].length)) {
      best = c;
      bestTotal = s.total;
    }
  }
  if (!best || bestTotal < 0) throw new Error("no valid candidate");
  return best;
}

function main(): void {
  const winner = pickWinner();
  const text = winner.text;
  const chars = [...text].length;
  if (chars < 1 || chars > 1000 || text.trim().length === 0) {
    throw new Error(`entry out of gate: ${chars} chars`);
  }
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", text, "utf8");
  console.log(`winner=${winner.name} chars=${chars} bytes=${Buffer.byteLength(text, "utf8")}`);
}

main();
