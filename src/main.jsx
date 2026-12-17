import React, {
  useContext,
  createContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { createRoot } from "react-dom/client";
import {
  defineComponent,
  createLibrary,
  Renderer,
  useRenderNode,
  useTriggerAction,
} from "@openuidev/react-lang";
import { z } from "zod/v4";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clipboard,
  CodeXml,
  Download,
  History,
  LockKeyhole,
  Maximize2,
  PenLine,
  ScanLine,
  Square,
  Sun,
  TypeOutline,
  X,
  Grid3X3,
  Undo2,
  Plus,
  FileDown,
  Camera,
  ShoppingBag,
  CircleAlert,
  Timer,
  Shirt,
  Focus,
} from "lucide-react";
import {
  concepts,
  seed,
  ids,
  shots,
  label,
  assess,
  scene,
  claim,
  documentText,
  captions,
  alt,
  sheet,
} from "./plan.mjs";
import "./style.css";

const Ctx = createContext(null);
const useDesk = () => useContext(Ctx);
const ui = (name, description, props, component) =>
  defineComponent({ name, description, props: z.object(props), component });
const str = z.string(),
  num = z.number(),
  bool = z.boolean();
function Photo({ id }) {
  return <div className={"photo " + id} role="img" aria-label={alt[id]} />;
}
function StudioView({ props }) {
  const render = useRenderNode();
  return (
    <main>
      {render(props.parts[0])}
      <div className="paper">
        {props.parts.slice(1).map((part, i) => (
          <React.Fragment key={i}>{render(part)}</React.Fragment>
        ))}
      </div>
    </main>
  );
}
function BoardView({ props: { id, index, hero, previous } }) {
  const { open, grid, setGrid, old, setOld, run } = useDesk();
  const actual = previous && old ? previous : id;
  return (
    <div className="board">
      <div className="frame">
        <Photo id={actual} />
        {grid && <div className="gridlines" />}
        <div className="over">
          <span>
            0{index + 1} &nbsp; / &nbsp; {shots[index]}
          </span>
          <div>
            <button
              title="Toggle grid"
              aria-label="Toggle grid"
              aria-pressed={grid}
              onClick={() => setGrid(!grid)}
            >
              <Grid3X3 />
            </button>
            <button
              aria-label="Enlarge reference"
              title="Enlarge"
              onClick={() => open({ type: "Reference", id: actual })}
            >
              <Maximize2 />
            </button>
          </div>
        </div>
        {previous && (
          <div className="compare">
            {["Before", "After"].map((l, i) => (
              <button
                key={l}
                aria-pressed={old === !i}
                onClick={() => setOld(!i)}
              >
                {l}
              </button>
            ))}
          </div>
        )}
      </div>
      <nav aria-label="Shot list">
        {[hero, "weave", "fold"].map((key, i) => (
          <button
            className={index === i ? "selected" : ""}
            aria-pressed={index === i}
            key={i}
            onClick={() => run("shot" + i)}
          >
            <Photo id={key} />
            <div>
              <small>{ids[i]}</small>
              {shots[i]}
            </div>
          </button>
        ))}
      </nav>
    </div>
  );
}
function BenefitView({ props }) {
  const { brief, draft, raw, update, submit, discard } = useDesk();
  const input = useRef(null);
  const hang = brief.hero === "hang";
  const Choice = hang ? ShoppingBag : Shirt;
  return (
    <section className="benefit">
      <div className="row">
        <label htmlFor="benefit">
          {draft?.kind === "evidence" ? "Flagged input" : "Main benefit"}
        </label>
        {(draft || raw !== props.current) && (
          <button className="link" onClick={discard}>
            <Undo2 />
            Cancel edit
          </button>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(raw);
        }}
      >
        <textarea
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit(raw);
              e.currentTarget.blur();
            }
          }}
          id="benefit"
          value={raw}
          maxLength={160}
          placeholder="Describe one visible benefit"
          onChange={(e) => update(e.target.value)}
          ref={input}
          onFocus={(e) => e.target.select()}
        />
        {raw !== props.current && !draft ? (
          <button aria-label="Review edit" className="go">
            <ArrowRight />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Edit benefit"
            onClick={() => {
              input.current.focus();
              input.current.select();
            }}
          >
            <PenLine />
          </button>
        )}
      </form>
      <div className="chips">
        <button
          onClick={() => submit(concepts[hang ? "pack" : "hang"].benefit)}
        >
          <Choice />
          {hang ? "Easy to pack" : "Hang to save space"}
        </button>
        <button onClick={() => submit(claim)}>
          <Timer />
          Test a drying claim
        </button>
      </div>
      {draft && ["clarify", "blank", "same"].includes(draft.kind) && (
        <p role="status" className="hint">
          {draft.kind === "same"
            ? "This matches the current framing. No changes needed."
            : "Choose a visible cue, like a hanging loop or a compact roll. No shots changed."}
        </p>
      )}
    </section>
  );
}
function DirectionView({ props: { heading, direction, cue, index } }) {
  const { open, brief } = useDesk();
  return (
    <section className="direction">
      <div className="eyebrow">
        <Focus /> Shot direction <span>/</span> {ids[index]}
      </div>
      <h2>{heading}</h2>
      <p>{direction}</p>
      <div className="row setup">
        <span>
          <Camera />
          {cue}
        </span>
        <button
          className="link"
          onClick={() => open({ type: "Crew note", index })}
        >
          {brief.notes[index] ? <PenLine /> : <Plus />}
          {brief.notes[index] ? "Edit note" : "Add note"}
        </button>
      </div>
      {brief.notes[index] && <p className="note">{brief.notes[index]}</p>}
    </section>
  );
}
function DifferenceView({ props: { before, after, mixed } }) {
  const trigger = useTriggerAction();
  const { setOld, old } = useDesk();
  return (
    <section className="difference">
      <div className="eyebrow">
        <ScanLine />1 shot changes · 2 stay <span>/</span> SF-01
      </div>
      <h2>{concepts[after].title}</h2>
      {[before, after].map((id, i) => (
        <button
          key={id}
          className={"diff d" + i}
          aria-pressed={old === !i}
          onClick={() => setOld(!i)}
        >
          <Photo id={id} />
          <div>
            <b>
              {i ? "After" : "Before"} · {concepts[id].cue}
            </b>
            <p>{concepts[id].direction}</p>
          </div>
        </button>
      ))}
      <details>
        <summary>Compare listing copy</summary>
        {[before, after].map((id, i) => (
          <p key={id}>
            <b>{i ? "After" : "Before"}</b> · {concepts[id].benefit}
            <br />
            Caption — {captions[id]}
            <br />
            Alt text — {alt[id]}
          </p>
        ))}
      </details>
      <button className="primary wide" onClick={() => trigger("apply")}>
        {mixed ? "Apply framing only" : "Apply to main image"} <ArrowRight />
      </button>
    </section>
  );
}
function ProofView({ props: { items, mixed } }) {
  const { discard, brief } = useDesk();
  return (
    <section className="proof">
      <div className="eyebrow">
        <CircleAlert /> Evidence needed
      </div>
      <h2>{mixed ? "Claim excluded" : "Hold this claim"}</h2>
      <p>
        Performance claims stay out of the brief. Request these details before
        review.
      </p>
      <ul>
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <div className="row">
        <button
          className="outline"
          onClick={() =>
            download(
              "evidence-request.txt",
              [
                brief.name,
                "Evidence request · No performance claim approved",
                ...items.map((x) => "[ ] " + x),
              ].join("\n"),
            )
          }
        >
          <FileDown />
          Save checklist
        </button>
        {!mixed && (
          <button className="link" onClick={discard}>
            Keep current brief
            <ArrowRight />
          </button>
        )}
      </div>
    </section>
  );
}
function ConstraintsView({ props }) {
  const { draft } = useDesk();
  return (
    <section className="locks">
      <div className="eyebrow">
        <LockKeyhole />
        {draft ? "Preserved requirements" : "Locked requirements"}
      </div>
      <div className="locklist">
        {props.items.map((x, i) => {
          const Icon = [Square, Sun, TypeOutline][i];
          return (
            <span key={x}>
              <Icon />
              {x}
            </span>
          );
        })}
      </div>
    </section>
  );
}
const library = createLibrary({
  root: "Studio",
  components: [
    ui(
      "Studio",
      "Compose the visual board and its editing tools",
      { parts: z.array(z.any()) },
      StudioView,
    ),
    ui(
      "Board",
      "Shot references and before/after control",
      { id: str, index: num, hero: str, previous: str },
      BoardView,
    ),
    ui("Benefit", "Edit the selling point", { current: str }, BenefitView),
    ui(
      "Direction",
      "Camera setup for the selected shot",
      { heading: str, direction: str, cue: str, index: num },
      DirectionView,
    ),
    ui(
      "Difference",
      "Review the precise replacement before applying it",
      { before: str, after: str, mixed: bool },
      DifferenceView,
    ),
    ui(
      "Proof",
      "Identify missing support and save a request",
      { items: z.array(str), mixed: bool },
      ProofView,
    ),
    ui(
      "Constraints",
      "Requirements shared by every shot",
      { items: z.array(str) },
      ConstraintsView,
    ),
  ],
});
function download(name, text) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function Modal({ info, close }) {
  const ref = useRef(null);
  const { versions, commit, brief, source } = useDesk();
  const [note, edit] = useState(brief.notes[info.index] ?? "");
  const [msg, say] = useState("");
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  const n = versions.length;
  const print = documentText(brief, n);
  const noteError = assess(note, brief).kind === "evidence";
  return (
    <dialog
      ref={ref}
      aria-labelledby="mt"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inner">
        <div className="row">
          <h2 id="mt">{info.type}</h2>
          <button aria-label="Close" className="close" onClick={close}>
            <X />
          </button>
        </div>
        {info.type === "Reference" && <Photo id={info.id} />}
        {info.type === "OpenUI inspector" && (
          <>
            <p>
              This fictional brief runs offline. A small local phrase matcher
              and rules choose the shot or flag a claim. No live LLM, image
              generation or external requests.
            </p>
            <p>
              The OpenUI React renderer builds this workspace from the following
              live OpenUI Lang.
            </p>
            <pre>{source}</pre>
          </>
        )}
        {info.type === "Crew note" && (
          <>
            <p>
              Production notes for {ids[info.index]} · {shots[info.index]}. Use
              staging instructions only.
            </p>
            <textarea
              value={note}
              onChange={(e) => edit(e.target.value)}
              maxLength={180}
              placeholder="Keep the cream stripes in focus."
            />
            {noteError && (
              <p role="alert">
                Remove performance claims or figures from the note. Put claims
                in Main benefit for review.
              </p>
            )}
            <button
              className="primary wide"
              disabled={noteError || note.trim() === brief.notes[info.index]}
              onClick={() => {
                const notes = [...brief.notes];
                notes[info.index] = note.trim();
                commit({ ...brief, notes }, ids[info.index] + " note edited");
                close();
              }}
            >
              Save note
              <Check />
            </button>
          </>
        )}
        {info.type === "Version history" && (
          <>
            <p>
              Saved in this browser when storage is available. Restoring creates
              a new version.
            </p>
            <div className="versions">
              {versions
                .map(({ b, reason }, i) => (
                  <div className="row" key={i}>
                    <Photo id={b.hero} />
                    <div>
                      <b>
                        {label(i + 1)} · {reason}
                      </b>
                      <br />
                      {concepts[b.hero].benefit}
                    </div>
                    {i === n - 1 ? (
                      <small>Current</small>
                    ) : (
                      <button
                        className="outline"
                        onClick={() => {
                          commit(b, "Restored " + label(i + 1));
                          close();
                        }}
                      >
                        Restore
                      </button>
                    )}
                  </div>
                ))
                .reverse()}
            </div>
          </>
        )}
        {info.type === "Export brief" && (
          <>
            <div className="eyebrow">Saved version · {label(n)} · 3 shots</div>
            <p>
              Only saved directions and copy are included. Draft edits and
              flagged claims stay out.
            </p>
            <div className="row tools">
              <button
                className="primary"
                onClick={() => download("shotfold-" + label(n) + ".txt", print)}
              >
                <Download />
                Download .txt
              </button>
              <button
                className="outline"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(print);
                    say("Copied");
                  } catch {
                    say("Select the text below to copy manually.");
                  }
                }}
              >
                <Clipboard />
                {msg === "Copied" ? msg : "Copy"}
              </button>
              <button
                className="outline"
                onClick={() =>
                  download(
                    "shotfold-" + label(n) + ".json",
                    JSON.stringify(
                      {
                        name: brief.name,
                        version: n,
                        benefit: concepts[brief.hero].benefit,
                        locks: brief.locks,
                        shots: sheet(brief),
                      },
                      null,
                      2,
                    ),
                  )
                }
              >
                JSON
              </button>
            </div>
            {msg && msg !== "Copied" && <p>{msg}</p>}
            <pre className="print">{print}</pre>
          </>
        )}
      </div>
    </dialog>
  );
}
const storageKey = "shotfold.studio.1";
function load() {
  try {
    const list = JSON.parse(localStorage.getItem(storageKey));
    if (
      Array.isArray(list) &&
      list.length &&
      list.every(
        (v) =>
          ["pack", "hang"].includes(v.b?.hero) &&
          v.b.notes?.length === 3 &&
          v.b.locks?.length === 3,
      )
    )
      return list;
  } catch {}
  return [{ b: seed, reason: "Original brief" }];
}
function App() {
  const [versions, save] = useState(load);
  const brief = versions.at(-1).b;
  const [selected, select] = useState(0);
  const [raw, setRaw] = useState(concepts[brief.hero].benefit);
  const [draft, setDraft] = useState(null);
  const [modal, open] = useState(null);
  const [grid, setGrid] = useState(false);
  const [old, setOld] = useState(false);
  const [notice, notify] = useState("");
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => notify(""), 4100);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const update = (t) => {
    setRaw(t);
    setDraft(null);
    setOld(false);
    notify("");
  };
  const discard = () => update(concepts[brief.hero].benefit);
  function submit(input) {
    update(input);
    select(0);
    setDraft(assess(input, brief));
  }
  function commit(b, reason) {
    const list = [...versions, { b, reason }];
    save(list);
    update(concepts[b.hero].benefit);
    try {
      localStorage.setItem(storageKey, JSON.stringify(list));
      notify(reason);
    } catch {
      notify(reason + " · Session only");
    }
  }
  function run(action) {
    if (action.startsWith("shot")) {
      const index = Number(action.slice(-1));
      if (
        draft?.change ||
        draft?.kind === "revision" ||
        draft?.kind === "evidence"
      ) {
        if (index !== 0)
          open({ type: "Reference", id: index === 1 ? "weave" : "fold" });
        return;
      }
      discard();
      select(index);
    }
    if (action === "apply") {
      const changed = draft?.change ?? draft;
      if (changed?.kind === "revision")
        commit(
          changed.next,
          draft.change
            ? "SF-01 updated · Claim excluded"
            : "SF-01 updated · 2 shots unchanged",
        );
    }
  }
  const source = scene(brief, selected, draft);
  return (
    <Ctx.Provider
      value={{
        brief,
        versions,
        commit,
        raw,
        submit,
        update,
        draft,
        discard,
        grid,
        setGrid,
        open,
        source,
        run,
        old,
        setOld,
      }}
    >
      <header>
        <div className="wrap row">
          <div className="brand">
            <svg viewBox="0 0 36 32" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 28 12 4h7L7 28Zm11 0L23 4h7L18 28Zm11 0L30 12l6 16Z"
              />
            </svg>
            Shotfold
          </div>
          <button
            className="engine"
            onClick={() => open({ type: "OpenUI inspector" })}
          >
            <CodeXml />
            OpenUI <span>· Offline demo</span>
          </button>
        </div>
      </header>
      <div className="wrap">
        <div className="row heading">
          <div>
            <div className="eyebrow">
              Product shoot <span>/</span> {label(versions.length)}
            </div>
            <h1>{brief.name}</h1>
          </div>
          <div className="buttons">
            <button
              className="outline"
              aria-label="Version history"
              onClick={() => open({ type: "Version history" })}
            >
              <History />
              <span>History</span>
            </button>
            <button
              className="primary"
              aria-label="Export brief"
              onClick={() => open({ type: "Export brief" })}
            >
              <Download />
              Export<span> brief</span>
            </button>
          </div>
        </div>
        <Renderer
          response={source}
          library={library}
          isStreaming={false}
          onAction={(e) => run(e.humanFriendlyMessage)}
          onError={(errors) => {
            if (errors.length) console.error(errors);
          }}
        />
        <footer className="row">
          <span>Fictional product · Illustrative references</span>
          <button
            className="link"
            onClick={() => open({ type: "OpenUI inspector" })}
          >
            View OpenUI Lang <ArrowUpRight />
          </button>
        </footer>
      </div>
      {notice && (
        <div className="notice" role="status">
          <Check />
          {notice}
        </div>
      )}
      {modal && <Modal info={modal} close={() => open(null)} />}
    </Ctx.Provider>
  );
}
createRoot(document.getElementById("app")).render(<App />);
