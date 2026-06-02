# AI Usage Report

## Tools Used

**Claude (Anthropic)** — Used throughout the project for code generation, architecture decisions, and documentation.

---

## What AI Was Used For

### 1. Project scaffolding
- Prompted Claude to generate the Express backend structure (routes/services split) and React component tree.
- The overall structure (separate `irailService.js` for API calls, thin route handler) was accepted as-is — it matches standard Express patterns I'm familiar with.

### 2. iRail API integration
- Asked Claude to write the `searchStations` and `getDepartures` functions using iRail's `/stations/` and `/liveboard/` endpoints.
- Reviewed the generated code carefully against the [iRail docs](https://docs.irail.be). Adjusted the response field names (`dep.vehicle`, `dep.vehicleinfo.shortname`) after testing against the live API — the AI had some field names slightly off.

### 3. Fuzzy search (bonus)
- Claude suggested the sequential character match approach for fuzzy search. Accepted it — it's simple, readable, and correct for the use case.

### 4. Frontend components
- SearchBar, StationCard, ErrorMessage components were AI-generated and then reviewed and refined.
- CSS color palette and layout was AI-suggested; adjusted to personal taste.

### 5. README / documentation
- AI drafted the README structure and API docs table. Reviewed and updated with actual tested values.

---

## What I Accepted As-Is
- Project folder structure and file naming
- The `Promise.allSettled` pattern for parallel station fetching
- Debounce logic in `App.js` (400ms)
- Fuzzy match algorithm

## What I Rewrote / Modified
- iRail response field access (`dep.vehicle` regex, `dep.vehicleinfo`) — needed live testing to get right
- CSS details and color tokens — adjusted for readability
- Error response shapes — added `received` field for better DX
- README descriptions — made more accurate and honest

## What I Rejected
- AI suggested using a third-party fuzzy library (fuse.js) — rejected to keep dependencies minimal and the solution transparent during the walkthrough
- AI suggested adding Redis caching — out of scope for this challenge

---

## Note on AI Transparency

All code in this repository was reviewed and understood by me before submission. I can explain every function, trade-off, and design decision. The AI was used as a productivity tool, not a black box.
