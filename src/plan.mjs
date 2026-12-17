// A compact character n-gram nearest-neighbour classifier. All examples are synthetic.
// The classifier selects a visual concept. Only curated copy enters the brief.
export const concepts = {
  pack: {
    benefit: "Easy to pack on the go",
    title: "Show the compact roll",
    direction:
      "Lay the rolled towel across a canvas tote. Shoot from above and leave the bag handles in frame for scale.",
    cue: "Overhead · Canvas tote",
    examples: [
      "portable",
      "packable",
      "easy to carry",
      "packs small",
      "fits in a bag",
      "compact for travel",
      "takes up less bag space",
      "good for the gym",
      "travel light",
      "rolls up small",
      "便携",
      "方便携带",
      "小巧便携",
      "出门好带",
    ],
  },
  hang: {
    benefit: "Hangs clear of the counter",
    title: "Keep the counter clear",
    direction:
      "Hang the towel by its loop on a single peg. Shoot straight on and show a clear gap between the hem and the shelf.",
    cue: "Eye level · Wooden peg",
    examples: [
      "hangs without taking up space",
      "hang it up",
      "saves space",
      "space saving",
      "on a hook",
      "hangs neatly",
      "Hangs without taking up counter space",
      "small bathrooms",
      "no counter clutter",
      "built-in loop",
      "show the sewn loop",
      "sewn loop",
      "show the loop",
      "hanging loop",
      "hangs without taking up space",
      "hang to save space",
      "keep my sink clear",
      "off the counter",
      "vertical storage",
      "挂起来不占地方",
      "可悬挂",
      "挂起来省空间",
      "挂起来不占空间",
      "悬挂收纳",
      "不占台面",
    ],
  },
  weave: {
    title: "Bring out the weave",
    direction:
      "Use side light to reveal the waffle pockets. Keep both cream stripes and the raised stitching in focus.",
    cue: "Macro · Raking light",
  },
  fold: {
    title: "Show the finished shape",
    direction:
      "Fold once on warm ivory. Keep the edges square, the loop visible and the entire silhouette inside the crop.",
    cue: "Overhead · Ivory backdrop",
  },
};
export const shots = ["Main image", "Weave detail", "Folded view"];
export const locks = ["1:1 square", "Warm daylight", "No text overlays"];
export const seed = {
  hero: "pack",
  name: "Pinna Waffle Towel",
  notes: ["", "", ""],
  locks: [...locks],
};
export const claim = "Dries twice as fast";
const grams = (text) => {
  const v =
    " " +
    text
      .toLowerCase()
      .replace(/[^a-z0-9\u3400-\u9fff]+/g, " ")
      .trim() +
    " ";
  const set = new Set();
  for (let i = 0; i < v.length - 1; i++)
    for (const n of [2, 3, 4])
      if (i + n <= v.length) set.add(v.slice(i, i + n));
  return set;
};
const samples = ["pack", "hang"].flatMap((id) =>
  [concepts[id].benefit, ...concepts[id].examples].map((t) => [id, grams(t)]),
);
export function infer(raw) {
  const text = raw.normalize("NFKC").trim().toLowerCase();
  if (!text) return { kind: "blank" };
  if (
    /\d|%|×|twice|double|faster|dry|dri(e|er)|absorb|anti[- ]?|proof|best|guarantee|organic|certified|秒|倍|快干|速干|杀菌|吸水|抑菌/.test(
      text,
    )
  )
    return { kind: "evidence", dry: /dry|dri|干/.test(text) };
  const input = grams(text);
  const scores = { pack: 0, hang: 0 };
  for (const [id, s] of samples) {
    const shared = [...s].filter((g) => input.has(g)).length;
    scores[id] = Math.max(scores[id], shared / Math.sqrt(s.size * input.size));
  }
  const hero = scores.pack > scores.hang ? "pack" : "hang";
  if (
    scores[hero] < 0.38 ||
    Math.abs(scores.pack - scores.hang) < 0.08 ||
    /\b(?:never|not|cannot|don't|doesn't)\b|不能/.test(text)
  )
    return { kind: "clarify" };
  return { kind: "match", hero };
}
export function evidence(dry) {
  return dry
    ? [
        "Comparison towel and starting water load",
        "Matched temperature, humidity and airflow",
        "Repeated times to the same dry weight, with test report",
      ]
    : [
        "Exact claim and comparison baseline",
        "Measurement method and test conditions",
        "Dated results and source for review",
      ];
}
export const photoIds = (b) => [b.hero, "weave", "fold"];
export function revise(brief, raw) {
  const result = infer(raw);
  if (result.kind !== "match") return result;
  if (result.hero === brief.hero) return { kind: "same", hero: brief.hero };
  return {
    kind: "revision",
    before: brief.hero,
    after: result.hero,
    next: { ...brief, hero: result.hero },
  };
}
export const label = (n) => "v" + String(n).padStart(2, "0");

export const ids = ["SF-01", "SF-02", "SF-03"];
export const captions = {
  pack: "A small roll for your tote.",
  hang: "One loop keeps the counter clear.",
  weave: "Waffle weave with twin cream stripes.",
  fold: "Neatly folded, with the loop in view.",
};
export const alt = {
  pack: "Rolled paprika waffle towel on a canvas tote.",
  hang: "Paprika towel hanging by its sewn loop above a clear shelf.",
  weave: "Close view of the weave and two cream stripes.",
  fold: "Folded paprika towel on an ivory surface.",
};
export function assess(input, b) {
  const r = revise(b, input);
  if (r.kind !== "evidence") return r;
  // Never pass through input as copy. Look only for a separate visual instruction.
  const clause = input
    .toLowerCase()
    .split(/,|\band\b|\bbut\b|[;。和，]/)
    .find(
      (t) =>
        /loop|hang|hook|peg|counter|挂|portable|roll|pack|tote|便携/.test(t) &&
        infer(t).kind !== "evidence",
    );
  const change = clause && revise(b, clause);
  return { ...r, change: change?.kind === "revision" ? change : null };
}
export function sheet(b) {
  return photoIds(b).map((id, i) => ({
    id: ids[i],
    shot: shots[i],
    direction: concepts[id].direction,
    setup: concepts[id].cue,
    caption: captions[id],
    alt: alt[id],
    note: b.notes[i],
  }));
}
export function documentText(b, n) {
  return [
    b.name + "  /  " + label(n),
    "Main benefit — " + concepts[b.hero].benefit,
    b.locks.join("  ·  "),
    ...sheet(b).map((s) =>
      [
        s.id + "   " + s.shot + "   /   " + s.setup,
        s.direction,
        "Caption — " + s.caption,
        "Alt text — " + s.alt,
        s.note && "Crew note — " + s.note,
      ]
        .filter(Boolean)
        .join("\n"),
    ),
  ].join("\n\n");
}
const quoted = JSON.stringify;
// Build a complete OpenUI Lang scene. Raw input stays outside the executable tree.
export function scene(b, selected, result) {
  const draft = result?.change ?? result;
  const canApply = draft?.kind === "revision";
  const hero = canApply ? draft.after : b.hero;
  const index = result ? 0 : selected;
  const id = [hero, "weave", "fold"][index];
  const components = [
    "Board(" +
      [id, index, hero, canApply ? b.hero : ""]
        .map((x) => quoted(x))
        .join(", ") +
      ")",
    "Benefit(" + quoted(concepts[b.hero].benefit) + ")",
  ];
  if (result?.kind === "evidence")
    components.push(
      "Proof(" + quoted(evidence(result.dry)) + ", " + canApply + ")",
    );
  if (canApply)
    components.push(
      "Difference(" +
        [b.hero, hero, !!result?.change].map((x) => quoted(x)).join(", ") +
        ")",
    );
  else if (result?.kind !== "evidence")
    components.push(
      "Direction(" +
        [concepts[id].title, concepts[id].direction, concepts[id].cue, index]
          .map((x) => quoted(x))
          .join(", ") +
        ")",
    );
  if (!result || canApply || result?.kind === "evidence")
    components.push("Constraints(" + quoted(b.locks) + ")");
  return (
    "root = Studio([" +
    components.map((_, i) => "node" + i).join(", ") +
    "])\n" +
    components.map((c, i) => "node" + i + " = " + c).join("\n")
  );
}
