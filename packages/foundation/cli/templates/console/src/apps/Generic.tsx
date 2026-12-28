import { useEffect, useState, type FormEvent } from "react";

import { PROJECT, type GeneratedApp } from "../generated";
import { Icon } from "../icons";

interface Note {
  id: string;
  text: string;
  at: string;
}

function storageKey(appId: string): string {
  return `navin-notes:${PROJECT.name}:${appId}`;
}

function loadNotes(appId: string): Note[] {
  try {
    const raw = localStorage.getItem(storageKey(appId));
    return raw ? (JSON.parse(raw) as Note[]) : [];
  } catch {
    return [];
  }
}

const CONTEXT_CAPABILITY: Record<string, string> = { data: "db", storage: "storage", chat: "agents" };

export function GenericApp({ app }: { app: GeneratedApp }) {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes(app.id));
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setNotes(loadNotes(app.id));
  }, [app.id]);

  const persist = (next: Note[]) => {
    setNotes(next);
    try {
      localStorage.setItem(storageKey(app.id), JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };

  const add = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    persist([{ id: `n${Date.now()}`, text, at: new Date().toISOString().slice(0, 16).replace("T", " ") }, ...notes]);
    setDraft("");
  };

  return (
    <>
      <section className="card" aria-label="Capability requirements">
        <div className="card-header">
          <span className="card-title">Host capabilities</span>
          <span className="card-sub">Declared by the app manifest</span>
        </div>
        <div className="card-pad row wrap">
          {(app.capabilities ?? []).length === 0 ? (
            <span className="small muted">No host capabilities required.</span>
          ) : (
            (app.capabilities ?? []).map((capability) => {
              const port = PROJECT.capabilities.find((entry) => entry.id === CONTEXT_CAPABILITY[capability]);
              return (
                <span key={capability} className={`badge ${port ? `badge-${port.state}` : ""}`}>
                  {capability} → {port ? `${port.id}: ${port.state}` : "host provided"}
                </span>
              );
            })
          )}
        </div>
      </section>

      <section className="card" aria-label={`${app.label} notes`}>
        <div className="card-header">
          <span className="card-title">{app.label} workspace</span>
          <span className="card-sub">Local notes · persists in this browser</span>
        </div>
        <div className="card-pad stack">
          <form className="row" onSubmit={add}>
            <input className="input grow" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={`Add a note for ${app.label}…`} aria-label="New note" />
            <button type="submit" className="btn btn-primary" disabled={!draft.trim()}>
              <Icon name="check" size={14} /> Save
            </button>
          </form>
          {notes.length === 0 ? (
            <div className="empty">
              No notes yet. This scaffolded surface shows the AppManifest / AppContext contract in place — connect a backend adapter or replace it
              with your own screens.
            </div>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="list-row" style={{ padding: "10px 0" }}>
                <div className="grow">
                  <div className="small">{note.text}</div>
                  <div className="small muted">{note.at}</div>
                </div>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => persist(notes.filter((entry) => entry.id !== note.id))}>
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}