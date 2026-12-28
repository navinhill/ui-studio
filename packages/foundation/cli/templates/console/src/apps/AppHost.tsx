import type { GeneratedApp } from "../generated";
import { Icon, appIcon } from "../icons";
import type { LiveStatus } from "../useLiveStatus";
import { BudgetApp } from "./Budget";
import { GenericApp } from "./Generic";
import { KanbanApp } from "./Kanban";
import { MailApp } from "./Mail";
import { MissionControlApp } from "./MissionControl";
import { RsvpApp } from "./Rsvp";
import { StorefrontApp } from "./Storefront";

export function AppHost({ app, onBack, live }: { app?: GeneratedApp; onBack: () => void; live: LiveStatus | null }) {
  if (!app) {
    return (
      <section className="card">
        <div className="empty stack-sm" style={{ alignItems: "center" }}>
          <span>That app is not installed in this project.</span>
          <button type="button" className="btn" onClick={onBack}>Back to overview</button>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="card card-pad row wrap" aria-label={`${app.label} app`}>
        <span className="brand-mark" style={{ width: 38, height: 38 }}>
          <Icon name={appIcon(app.id, app.group)} />
        </span>
        <div className="grow">
          <div className="row wrap">
            <strong style={{ fontSize: 15 }}>{app.label}</strong>
            <span className="badge">{app.group}</span>
            <span className="badge">{app.kind === "domain" ? "Domain app" : app.kind === "featured" ? "Storefront" : "Horizontal app"}</span>
          </div>
          <div className="small muted" style={{ marginTop: 2 }}>{app.description}</div>
        </div>
      </section>

      {app.id === "mission-control" ? (
        <MissionControlApp live={live} />
      ) : app.id === "kanban-tasks" ? (
        <KanbanApp />
      ) : app.id === "mail" ? (
        <MailApp />
      ) : app.id === "storefront" ? (
        <StorefrontApp />
      ) : app.id === "rsvp-tracker" ? (
        <RsvpApp />
      ) : app.id === "budget-ledger" ? (
        <BudgetApp />
      ) : (
        <GenericApp app={app} />
      )}
    </>
  );
}