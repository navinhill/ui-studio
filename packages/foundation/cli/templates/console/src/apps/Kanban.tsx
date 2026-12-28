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
  { id: "c1", title: "Finalize Q3 launch brief", detail: "Maya · due Friday", status: "todo" },
  { id: "c2", title: "Review onboarding copy", detail: "Jordan · due Monday", status: "todo" },
  { id: "c3", title: "Refresh pricing page", detail: "Sam · in review", status: "doing" },
  { id: "c4", title: "Ship mobile nav fix", detail: "Alex · shipped", status: "done" },
  { id: "c5", title: "Publish release notes", detail: "Priya · shipped", status: "done" },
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
    setCards((current) => [{ id: `c${Date.now()}`, title: trimmed, detail: "", status: "todo" }, ...current]);
    setTitle("");
  };

  return (
    <>
      <form className="row" onSubmit={add}>
        <input className="input grow" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a task" aria-label="New task title" />
        <button type="submit" className="btn btn-primary btn-icon" disabled={!title.trim()} aria-label="Add task" title="Add task">
          <Icon name="plus" />
        </button>
      </form>

      <section className="kanban" aria-label="Task board">
        {COLUMNS.map((column) => {
          const columnCards = cards.filter((card) => card.status === column.id);
          return (
            <div key={column.id} className="kanban-col">
              <div className="row between" style={{ padding: "2px 4px" }}>
                <strong className="small">{column.label}</strong>
                <span className="small muted">{columnCards.length}</span>
              </div>
              {columnCards.map((card) => (
                <article key={card.id} className="kanban-card">
                  <strong>{card.title}</strong>
                  {card.detail ? <p>{card.detail}</p> : null}
                  <div className="row between" style={{ marginTop: 8 }}>
                    <button type="button" className="btn btn-sm btn-icon btn-ghost" disabled={card.status === "todo"} onClick={() => move(card.id, -1)} aria-label={`Move ${card.title} back`} title="Back">
                      <Icon name="arrow" size={14} style={{ transform: "rotate(180deg)" }} />
                    </button>
                    <button type="button" className="btn btn-sm btn-icon" disabled={card.status === "done"} onClick={() => move(card.id, 1)} aria-label={`Move ${card.title} forward`} title="Advance">
                      <Icon name="arrow" size={14} />
                    </button>
                  </div>
                </article>
              ))}
              {columnCards.length === 0 ? <div className="empty small">—</div> : null}
            </div>
          );
        })}
      </section>
    </>
  );
}
