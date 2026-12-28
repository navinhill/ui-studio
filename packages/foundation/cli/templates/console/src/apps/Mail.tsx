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
}

const INITIAL: Message[] = [
  {
    id: "m1",
    from: "Maya Patel",
    subject: "Q3 launch timeline",
    preview: "The rollout starts the week of July 14…",
    body: "The rollout starts the week of July 14.\n\nEngineering has the pricing page ready for review on Monday, and customer emails go out the following Wednesday.\n\nLet me know if we need to move the review earlier.",
    time: "09:12",
    read: false,
    starred: true,
  },
  {
    id: "m2",
    from: "Jordan Lee",
    subject: "Design review notes",
    preview: "Updated spacing on the settings panels…",
    body: "Updated spacing on the settings panels and simplified the empty states.\n\nThe new components are in the library and ready for a second pass.",
    time: "08:40",
    read: false,
    starred: false,
  },
  {
    id: "m3",
    from: "Priya Shah",
    subject: "Invoice 1042",
    preview: "Attached the revised invoice for June…",
    body: "Attached the revised invoice for June. The total reflects the updated hosting estimate we agreed on last week.",
    time: "Yesterday",
    read: true,
    starred: false,
  },
  {
    id: "m4",
    from: "Sam Rivera",
    subject: "Team offsite",
    preview: "Two options for the September offsite…",
    body: "Two options for the September offsite: the coast house with a workshop room, or the downtown studio near the station.\n\nBoth fit twelve people. Reply with your preference by Friday.",
    time: "Mon",
    read: true,
    starred: false,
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
        {unread > 0 ? <span className="badge badge-staged">{unread} unread</span> : null}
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
              <button
                type="button"
                className="btn btn-sm btn-icon btn-ghost"
                aria-label={selected.starred ? "Unstar" : "Star"}
                title={selected.starred ? "Unstar" : "Star"}
                aria-pressed={selected.starred}
                style={selected.starred ? { color: "var(--primary)" } : undefined}
                onClick={() => toggleStar(selected.id)}
              >
                <Icon name="star" size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-icon btn-ghost"
                aria-label={selected.read ? "Mark unread" : "Mark read"}
                title={selected.read ? "Mark unread" : "Mark read"}
                onClick={() => toggleRead(selected.id)}
              >
                <Icon name="mail" size={15} />
              </button>
            </div>
          </div>
          <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.65 }}>{selected.body}</div>
        </div>
      </div>
    </section>
  );
}
