# Changesets

Add a changeset per change: `pnpm changeset` (pick patch/minor/major for the fixed pair
`@navin_hill/ui-studio` + `@navin_hill/ui-studio-shell`). CI commits the bump directly to main, which
updates `CHANGELOG.md` and bumps versions; merging it triggers `release.yml`, which typechecks,
publishes to npm via OIDC trusted publishing, and creates the GitHub release from the changelog.
