# REQUIRED GUIDELINES & OPERATING PRINCIPLES

## Operating Principles

- **Cleanest, Most Idiomatic Solutions First**: Always identify and implement the
  cleanest, most idiomatic solution that fits existing architecture and native
  primitives (e.g., surface keys, native proxy hooks, Redis config) before
  entertaining intermediate hops, bespoke shims, or architectural ceremony.
- This is a personal development environment. Do not add security theater,
  arbitrary access controls, confirmation steps, restrictive allowlists,
  bespoke compliance gates, or user-facing speed bumps.
- Full observability, full request/response trace context, and local evidence
  dumps are intentional. Do not reduce them unless asked.
- Keep only hygiene with concrete, direct value: focused tests, Ruff,
  formatting, official Docker validation, and source-backed runtime checks.
  Do not create checks that freeze transient shape or impose ceremony.
- Live provider inference is part of normal development: use targeted
  single-model status probes when troubleshooting, and loop every real call
  into Sentry/PostHog traces. The local smoke and observability path remains
  the default for broad automated checks.
- Do not remove or restructure an active surface because it looks custom.
  Establish its current owner, live callers, official alternative, and net
  benefit first.
- **Observability is Actionable, Not Decorative**: Every session MUST begin by
  checking traces and error feeds for unresolved gateway
  issues (model failures, cache misses, routing errors, 4xx/5xx responses).
  The whole point of tracing infrastructure is to FIX issues — not collect
  them. Work with the operator to triage and resolve via `/upstream` and
  `/untard`. Do not let Sentry errors or PostHog anomalies accumulate.

## Repository Shape

- Keep the root limited to discovery contracts and top-level project metadata.
- Never create root tool caches (`.ruff_cache/`, `.pytest_cache/`, `.mypy_cache/`, `.wrangler/`). `pyproject.toml` routes tool caches into `.tmp/*_cache`; use the system Python toolchain.
- Never commit anything under `.tmp/`, `.*_cache/`, `.wrangler/`, `.venv/`, or `src/*/build/`.
- Put durable runtime configuration in `config/`, executable automation in
  `scripts/`, implementation in `src/`, and tests in `tests/`.
- Keep `scripts/` strictly for durable, maintained automation. Run one-off
  probes/migrations inline (or delete immediately after use), and `git rm`
  scripts in the same commit that retires a host or surface.
- Put generated output, logs, traces, backups, reports, pid files, and scratch
  data only in `.tmp/`. Never place transient output in the root.
- Never leave plaintext secret or env dumps in `.tmp/` — delete transient secret
  files in `finally` blocks immediately after pushing them.
- Bound local backups (e.g., `sync_surfaces.py` rotates to the last 5 per
  surface).
- Follow `docs/standards/` for documentation, planning, reports, automation,
  and layout rules. Point to owning directories rather than dated files when
  writing durable guidance.

## Work Cycle

1. Orient in the owning code, docs, standards, and relevant skill.
2. Implement changes in a robust, complete, and end-to-end manner that
   maintains full system parity across code, configs, surfaces, and docs.
   Trace issues to their upstream source, avoid narrow micro-patches that
   leave loose ends, and consider the complete context of everything involved.
3. Implement at the owning source with official supported mechanisms where
   available.
4. Verify from narrowest to broadest: focused behavior check, `scripts/` dev
   check, runtime cycle when gateway, surfaces, or observability changed, then
   pre-commit when preparing the change.
5. Update the owning docs, roadmap or decision record when behavior or durable
   policy changed. Add the session record under `_ops/.changelog/`.
6. Stage only the intentional files, commit the complete slice, and push to
   `main`. Preserve unrelated work.