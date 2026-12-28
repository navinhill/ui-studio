import { useState } from "react";

interface Category {
  id: string;
  label: string;
  budget: number;
  spent: number;
  paid: boolean;
}

const INITIAL: Category[] = [
  { id: "venue", label: "Venue & catering", budget: 42000, spent: 33500, paid: true },
  { id: "photo", label: "Photography", budget: 9500, spent: 7200, paid: true },
  { id: "florals", label: "Florals & decor", budget: 8000, spent: 5100, paid: false },
  { id: "music", label: "Music & entertainment", budget: 5500, spent: 4800, paid: true },
  { id: "attire", label: "Attire & beauty", budget: 4200, spent: 2650, paid: false },
  { id: "stationery", label: "Stationery & signage", budget: 2400, spent: 1150, paid: false },
];

function money(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

export function BudgetApp() {
  const [categories, setCategories] = useState<Category[]>(INITIAL);
  const totalBudget = categories.reduce((sum, category) => sum + category.budget, 0);
  const totalSpent = categories.reduce((sum, category) => sum + category.spent, 0);
  const paid = categories.filter((category) => category.paid).reduce((sum, category) => sum + category.spent, 0);
  const togglePaid = (id: string) => {
    setCategories((current) => current.map((category) => (category.id === id ? { ...category, paid: !category.paid } : category)));
  };

  return (
    <>
      <section className="stat-grid">
        <div className="card stat"><div className="stat-label">Total budget</div><div className="stat-value">{money(totalBudget)}</div><div className="stat-sub">{categories.length} categories</div></div>
        <div className="card stat"><div className="stat-label">Committed</div><div className="stat-value">{money(totalSpent)}</div><div className="stat-sub">{Math.round((totalSpent / totalBudget) * 100)}% of budget</div></div>
        <div className="card stat"><div className="stat-label">Paid to date</div><div className="stat-value">{money(paid)}</div><div className="stat-sub">{money(totalSpent - paid)} outstanding</div></div>
      </section>

      <section className="card" aria-label="Budget ledger">
        <div className="card-header">
          <span className="card-title">Category ledger</span>
          <span className="card-sub">Toggle paid state inline</span>
        </div>
        <div className="card-pad stack">
          {categories.map((category) => {
            const percent = Math.min(100, Math.round((category.spent / category.budget) * 100));
            return (
              <div key={category.id} className="stack-sm">
                <div className="row between wrap">
                  <strong className="small">{category.label}</strong>
                  <div className="row">
                    <span className="small muted">{money(category.spent)} / {money(category.budget)}</span>
                    <button type="button" className={`badge ${category.paid ? "badge-enabled" : "badge-staged"}`} style={{ cursor: "pointer" }} onClick={() => togglePaid(category.id)} aria-pressed={category.paid}>
                      {category.paid ? "paid" : "scheduled"}
                    </button>
                  </div>
                </div>
                <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={`${category.label} budget used`}>
                  <span style={{ width: `${percent}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}