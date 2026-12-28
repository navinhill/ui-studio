import { useState } from "react";

interface Household {
  id: string;
  name: string;
  party: number;
  status: "attending" | "pending" | "declined";
  meal: "Standard" | "Vegetarian" | "Vegan" | "Kids";
}

const INITIAL: Household[] = [
  { id: "h1", name: "The Brooks family", party: 4, status: "attending", meal: "Standard" },
  { id: "h2", name: "Maya & Jordan Patel", party: 2, status: "attending", meal: "Vegetarian" },
  { id: "h3", name: "Clara Okafor", party: 1, status: "pending", meal: "Standard" },
  { id: "h4", name: "The Lindqvist party", party: 3, status: "pending", meal: "Standard" },
  { id: "h5", name: "Sam Rivera", party: 2, status: "declined", meal: "Vegan" },
  { id: "h6", name: "Avery Chen", party: 1, status: "attending", meal: "Kids" },
];

const STATUSES: Household["status"][] = ["attending", "pending", "declined"];

export function RsvpApp() {
  const [households, setHouseholds] = useState<Household[]>(INITIAL);
  const attending = households.filter((household) => household.status === "attending");
  const guestCount = attending.reduce((sum, household) => sum + household.party, 0);
  const invited = households.reduce((sum, household) => sum + household.party, 0);
  const pending = households.filter((household) => household.status === "pending").length;

  const cycle = (id: string) => {
    setHouseholds((current) =>
      current.map((household) =>
        household.id === id ? { ...household, status: STATUSES[(STATUSES.indexOf(household.status) + 1) % STATUSES.length]! } : household,
      ),
    );
  };
  const setMeal = (id: string, meal: Household["meal"]) => {
    setHouseholds((current) => current.map((household) => (household.id === id ? { ...household, meal } : household)));
  };

  return (
    <>
      <section className="stat-grid">
        <div className="card stat"><div className="stat-label">Attending</div><div className="stat-value">{guestCount}</div><div className="stat-sub">of {invited} invited</div></div>
        <div className="card stat"><div className="stat-label">Households</div><div className="stat-value">{households.length}</div><div className="stat-sub">{attending.length} confirmed</div></div>
        <div className="card stat"><div className="stat-label">Awaiting reply</div><div className="stat-value">{pending}</div><div className="stat-sub">nudge from Mission Control outbox</div></div>
      </section>

      <section className="card" aria-label="Households">
        <div className="card-header">
          <span className="card-title">Guest households</span>
          <span className="card-sub">Click a status badge to cycle it</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Household</th><th>Party</th><th>RSVP</th><th>Meal</th></tr>
            </thead>
            <tbody>
              {households.map((household) => (
                <tr key={household.id}>
                  <td style={{ fontWeight: 550 }}>{household.name}</td>
                  <td>{household.party}</td>
                  <td>
                    <button
                      type="button"
                      className={`badge ${household.status === "attending" ? "badge-enabled" : household.status === "pending" ? "badge-staged" : "badge-absent"}`}
                      onClick={() => cycle(household.id)}
                      aria-label={`Cycle RSVP for ${household.name}`}
                      style={{ cursor: "pointer" }}
                    >
                      {household.status}
                    </button>
                  </td>
                  <td>
                    <select className="select" value={household.meal} aria-label={`Meal for ${household.name}`} onChange={(event) => setMeal(household.id, event.target.value as Household["meal"])}>
                      {(["Standard", "Vegetarian", "Vegan", "Kids"] as const).map((meal) => (
                        <option key={meal} value={meal}>{meal}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}