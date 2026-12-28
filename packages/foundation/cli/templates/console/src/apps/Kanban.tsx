import { useState, type FormEvent } from "react";

import { Icon } from "../icons";

type Status = "todo" | "doing" | "done";

interface Card {
  id: string;
  title: string;
  detail: string;
  status: Status;
}

const COLUMNS: { id: Status; label: string }[] = [
  { id: "todo", label: "To do" },
  { id: "doing", label: "In progress" },
  { id: "done", label: "Done" },
];

const INITIAL: Card[] = [
  { id: "c1", title: "Invite the first three clients", detail: "Profiles + shared auth are ready", status: "todo" },
  { id: "c2", title: "Connect production mail", detail: "Fill RESEND_API_KEY then: navin enable mail", status: "todo" },
  { id: "c3", title: "Review Mission Control", detail: "Capabilities matrix + doctor checks", status: "doing" },
  { id: "c4", title: "Pick a brand preset", detail: "Theme Studio applies it live", status: "done" },
  { id: "c5", title: "Run the first migration", detail: "pnpm migrate", status: "done" },
];

export function KanbanApp() {
  const [cards, setCards] = useState<Card[]>(INITIAL);
  const [title, setTitle] = useState("");

  const move = (id: string, direction: -1 | 1) => {
    const order: Status[] = ["todo", "doing", "done"];
    setCards((current) =>
      current.map((card) => {
        if (card.id !== id) return card;
        const index = Math.max(0, Math.min(order.length - 1, order.indexOf(card.status) + direction));
        return { ...card, status: order[index]! };
      }),
    );
  };

  const add = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setCards((current) => [{ id: `c${Date.now()}`, title: trimmed, detail: "Added in this session", status: "todo" }, ...current]);
    setTitle("");
  };

  const done = cards.filter((card) => card.status === "done").length;

  return (
    <>
      <section className="stat-grid">
        <div className="card stat"><div className="stat-label">Cards</div><div className="stat-value">{cards.length}</div></div>
        <div className="card stat"><div className="stat-label">In progress</div><div className="stat-value">{cards.filter((card) => card.status === "doing").length}</div></div>
        <div className="card stat"><div className="stat-label">Completed</div><div className="stat-value">{done}</div><div className="stat-sub">{cards.length ? Math.round((done / cards.length) * 100) : 0}% of board</div></div>
      </section>

      <form className="row" onSubmit={add}>
        <input className="input grow" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a task…" aria-label="New task title" />
        <button type="submit" className="btn btn-primary" disabled={!title.trim()}>
          <Icon name="check" size={14} /> Add task
        </button>
      </form>

      <section className="kanban" aria-label="Task board">
        {COLUMNS.map((column) => {
          const columnCards = cards.filter((card) => card.status === column.id);
          return (
            <div key={column.id} className="kanban-col">
              <div className="row between" style={{ padding: "2px 4px" }}>
                <strong className="small">{column.label}</strong>
                <span className="badge">{columnCards.length}</span>
              </div>
              {columnCards.map((card) => (
                <article key={card.id} className="kanban-card">
                  <strong>{card.title}</strong>
                  <p>{card.detail}</p>
                  <div className="row between" style={{ marginTop: 8 }}>
                    <button type="button" className="btn btn-sm btn-ghost" disabled={card.status === "todo"} onClick={() => move(card.id, -1)} aria-label={`Move ${card.title} back`}>
                      ← Back
                    </button>
                    <button type="button" className="btn btn-sm" disabled={card.status === "done"} onClick={() => move(card.id, 1)} aria-label={`Move ${card.title} forward`}>
                      Advance →
                    </button>
                  </div>
                </article>
              ))}
              {columnCards.length === 0 ? <div className="empty small">Nothing here yet.</div> : null}
            </div>
          );
        })}
      </section>
    </>
  );
}