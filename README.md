# Shotfold

A seller changes the promise on a product listing. Which photos actually need a reshoot?

Shotfold turns the edit into a visual decision. Compare the proposed main shot against the last saved one, apply only that change and give the crew a brief with stable shot IDs. If a claim needs a test, the editor offers a separate evidence checklist.

**Burn The Chat · Application** · This is an offline, interactive prototype with a fictional product. No account, inference endpoint or API key is needed.

## Try it in a minute

Download **Shotfold.html** from this repository and open it in a modern browser. On GitHub use the download button on the file page. The HTML includes its fonts, artwork, dependencies and notices.

1. Inspect **Weave detail**. Add a crew note such as “Keep the cream stripes sharp.”
2. Click **Hang to save space**. Toggle Before and After, check the proposed copy and apply the change. Only SF-01 needs a reshoot.
3. Click **Test a drying claim**. Save the evidence checklist. Export the saved brief while the warning is visible and check that the claim stays out.
4. Restore the original version in History. Type “show the sewn loop and call it 2× faster” into Main benefit. Press Enter. Apply the framing alone.
5. Compare the TXT or JSON outputs. SF-02 and SF-03 keep their original identifiers, camera setups and copy. Restoring any saved version creates a new version.

![Shotfold editor showing the fictional towel shoot](assets/preview.png)

## How OpenUI drives the workflow

The local planner in src/plan.mjs compares character n-grams against a tiny set of authored phrases. Explicit claim checks route comparisons to an evidence request. For mixed edits, the planner looks for a separable staging instruction. It emits OpenUI Lang from curated values. The seller’s input never becomes executable markup or automatic listing copy.

The official @openuidev/react-lang Renderer in src/main.jsx composes the board, editor, camera direction, comparison, proof checklist and constraints from that program. The Apply control sends a structured event through useTriggerAction and onAction. Open **View OpenUI Lang** to see the current program change with the task.

## Scope

This build demonstrates one fictional towel, two main-image concepts and two supporting shots. It uses deterministic rules and phrase matching, with no live model inference. The illustrations are original SVG staging studies informed by an AI-generated reference. They do not substantiate product claims. Unsupported phrases can be missed or misclassified. Review the copy and crew notes before use. Evidence is requested, never automatically certified.

Versions and notes stay in browser storage when available. Local file storage varies by browser. Export a copy before switching devices. The app makes no network requests when opened from the bundled HTML.

## Build and test

Use Node.js 22.12+ or 24 and npm. From a fresh checkout run

    npm ci --ignore-scripts
    npm run build
    npm test
    npx playwright install chromium
    npm run qa

The build writes dist/index.html. The committed Shotfold.html is the same standalone file. Run npm run dev to work on the source. For an existing Chromium binary, set CHROMIUM_PATH before running QA. No backend is needed.

The browser test opens the production HTML offline in fresh browser contexts, uses clicks and touch emulation, downloads both exports, compares shot content, checks for leaked claims and restores history. It produces local screenshots under qa/.

## Credits

The interface uses React, OpenUI Lang, Zod, Lucide, DM Sans and Newsreader. The generated HTML includes the bundled third-party notices. All sample names, notes and product requirements are fictional.
