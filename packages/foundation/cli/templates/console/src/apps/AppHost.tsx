import type { GeneratedApp } from "../generated";
import { BudgetApp } from "./Budget";
import { GenericApp } from "./Generic";
import { KanbanApp } from "./Kanban";
import { MailApp } from "./Mail";
import { MissionControlApp } from "./MissionControl";
import { RsvpApp } from "./Rsvp";
import { StorefrontApp } from "./Storefront";

export function AppHost({ app }: { app?: GeneratedApp }) {
  if (!app) return <div className="empty">App not installed</div>;
  if (app.id === "mission-control") return <MissionControlApp />;
  if (app.id === "kanban-tasks") return <KanbanApp />;
  if (app.id === "mail") return <MailApp />;
  if (app.id === "storefront") return <StorefrontApp />;
  if (app.id === "rsvp-tracker") return <RsvpApp />;
  if (app.id === "budget-ledger") return <BudgetApp />;
  return <GenericApp app={app} />;
}
