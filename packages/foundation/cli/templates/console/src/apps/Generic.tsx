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
    <section className="card" aria-label={`${app.label} notes`}>
      <form className="card-pad row" onSubmit={add}>
        <input
          className="input grow"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add a note"
          aria-label="New note"
        />
        <button type="submit" className="btn btn-primary btn-icon" disabled={!draft.trim()} aria-label="Add note" title="Add note">
          <Icon name="plus" />
        </button>
      </form>
      {notes.length === 0 ? (
        <div className="empty">No notes</div>
      ) : (
        notes.map((note) => (
          <div key={note.id} className="list-row">
            <div className="grow">
              <div className="small">{note.text}</div>
              <div className="small muted mono">{note.at}</div>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-icon btn-ghost"
              aria-label="Remove note"
              title="Remove note"
              onClick={() => persist(notes.filter((entry) => entry.id !== note.id))}
            >
              <Icon name="close" size={14} />
            </button>
          </div>
        ))
      )}
    </section>
  );
}
