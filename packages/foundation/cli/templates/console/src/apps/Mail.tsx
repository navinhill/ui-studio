import { useState } from "react";

import { Icon } from "../icons";

interface Message {
  id: string;
  from: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  read: boolean;
  starred: boolean;
  label: string;
}

const INITIAL: Message[] = [
  {
    id: "m1",
    from: "Navin Hill",
    subject: "Welcome to your new ui-studio project",
    preview: "Your install flow finished cleanly. Here is what is wired…",
    body: "Your project was scaffolded from navinhill.config.ts with a deterministic capability map.\n\nNext steps: run `navin doctor` to confirm the environment, `navin migrate` to create the database schema, then open Mission Control to see which capabilities are enabled, staged or absent.\n\n— Navin",
    time: "09:12",
    read: false,
    starred: true,
    label: "Product",
  },
  {
    id: "m2",
    from: "Mission Control",
    subject: "Staged capabilities are ready to promote",
    preview: "Mail, billing and commerce can be promoted with one command…",
    body: "Staged capabilities keep their adapter packages installed while serving a deterministic fallback (mock or hidden).\n\nFill the matching keys in `.env` and run `navin enable <capability>` to promote one.",
    time: "08:40",
    read: false,
    starred: false,
    label: "Ops",
  },
  {
    id: "m3",
    from: "Theme Studio",
    subject: "Navin Teal is your active preset",
    preview: "Switch any time — tokens update across every app…",
    body: "Theme Studio applies any of the curated OKLCH presets live. The choice is persisted in localStorage for this browser.",
    time: "Yesterday",
    read: true,
    starred: false,
    label: "Design",
  },
  {
    id: "m4",
    from: "Billing",
    subject: "Your trial plan is active",
    preview: "Manual plan switches are available until Stripe is enabled…",
    body: "Billing surfaces stay hidden while the billing capability is staged with a hidden fallback. Enable it with a provider key to expose plans, checkout and the billing portal.",
    time: "Mon",
    read: true,
    starred: false,
    label: "Billing",
  },
];

export function MailApp() {
  const [messages, setMessages] = useState<Message[]>(INITIAL);
  const [selectedId, setSelectedId] = useState("m1");
  const selected = messages.find((message) => message.id === selectedId) ?? messages[0]!;
  const unread = messages.filter((message) => !message.read).length;

  const open = (id: string) => {
    setSelectedId(id);
    setMessages((current) => current.map((message) => (message.id === id ? { ...message, read: true } : message)));
  };
  const toggleStar = (id: string) => {
    setMessages((current) => current.map((message) => (message.id === id ? { ...message, starred: !message.starred } : message)));
  };
  const toggleRead = (id: string) => {
    setMessages((current) => current.map((message) => (message.id === id ? { ...message, read: !message.read } : message)));
  };

  return (
    <section className="card" aria-label="Inbox">
      <div className="card-header">
        <span className="card-title">Inbox</span>
        <span className="card-sub">{unread} unread · {messages.length} messages</span>
      </div>
      <div className="mail-layout">
        <div className="mail-list" role="listbox" aria-label="Messages">
          {messages.map((message) => (
            <button
              key={message.id}
              type="button"
              role="option"
              aria-selected={message.id === selected.id}
              className={`mail-item ${message.read ? "" : "unread"}`}
              onClick={() => open(message.id)}
            >
              <div className="mail-from">
                <span>{message.from}</span>
                <span className="small muted">{message.time}</span>
              </div>
              <div className="mail-subject">{message.subject}</div>
              <div className="mail-preview">{message.preview}</div>
              <div className="row" style={{ marginTop: 6, gap: 6 }}>
                <span className="badge">{message.label}</span>
                {message.starred ? <span className="badge badge-staged">starred</span> : null}
              </div>
            </button>
          ))}
        </div>
        <div className="mail-read">
          <div className="row between wrap">
            <div>
              <h3 style={{ fontSize: 18 }}>{selected.subject}</h3>
              <div className="small muted" style={{ marginTop: 4 }}>From {selected.from} · {selected.time}</div>
            </div>
            <div className="row">
              <button type="button" className="btn btn-sm" onClick={() => toggleStar(selected.id)} aria-pressed={selected.starred}>
                {selected.starred ? "Unstar" : "Star"}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => toggleRead(selected.id)}>
                {selected.read ? "Mark unread" : "Mark read"}
              </button>
            </div>
          </div>
          <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.65 }}>{selected.body}</div>
          <div className="notice notice-info" style={{ marginTop: "auto" }}>
            <Icon name="mail" />
            <div className="small">
              Local demo inbox. Wire the real mail + notifications capabilities to deliver outbox messages and invitations.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}