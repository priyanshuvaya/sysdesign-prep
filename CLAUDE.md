# System Design Interactive Study Guide

## Project Overview
A static website for learning system design interactively. No build tools, no server — just HTML, CSS, and vanilla JS. Open `index.html` in a browser.

## Project Structure
```
system-design/
├── index.html              # Homepage — lists all problems as cards
├── data/problems.js        # Problem registry — add entries here
├── problems/               # One HTML file per problem (the full guide)
├── shared/
│   ├── style.css           # Design system (colors, typography, components)
│   ├── progress.js         # localStorage progress tracking
│   ├── player.js           # Web Speech API audio narration engine
│   ├── guide-mobile.js     # Mobile sidebar drawer behavior
│   ├── template.html       # Full page scaffold — copy to start a new problem
│   └── snippets/           # Copy-ready HTML patterns for complex components
│       ├── req-card.html       # Section 01: requirement cards
│       ├── stat-card.html      # Section 02: NFR stat cards
│       ├── schema.html         # Section 03: entity schema blocks
│       ├── db-card.html        # Section 03: database assignment grid
│       ├── architecture-svg.html # Section 05: SVG diagram template
│       ├── walkthrough-step.html # Section 5b: step pills + narration cards
│       ├── deep-dive.html      # Section 06: standard deep dive accordion
│       ├── tradeoffs-table.html # Section 06: tradeoffs summary table
│       ├── advanced-dive.html  # Section 06: 8 advanced deep dives
│       ├── flashcard.html      # Section 12: 3D flip revision cards
│       ├── print-qa.html       # Print PDF: page 2 Q&A blocks
│       └── callout.html        # Any section: colored callout boxes
└── CLAUDE.md               # This file
```

## Adding a New Problem

### Step 1: Register in `data/problems.js`
Add an entry to the `PROBLEMS` array:
```js
{
  id: "problem-slug",
  title: "Problem Title",
  file: "problems/problem-slug.html",
  difficulty: "easy" | "medium" | "hard",
  category: "feed" | "storage" | "search" | "messaging" | "infra" | "ml" | "media" | "ecommerce" | "social" | "other",
  tags: ["Tag1", "Tag2", "Tag3"],
  description: "One-sentence summary shown on the card.",
  chapters: 13,
  status: "complete" | "in-progress" | "planned",
  addedDate: "YYYY-MM-DD",
}
```

### Step 2: Generate the problem HTML file

**Start from the template** — do NOT write from scratch:

1. Copy `shared/template.html` to `problems/problem-slug.html`
2. Search for `{{` to find all placeholders
3. Replace each `{{PLACEHOLDER}}` with problem-specific content
4. For complex components (schemas, deep dives, flashcards, walkthrough), copy patterns from `shared/snippets/` — never invent new HTML structures
5. Follow the generation instructions below for content requirements per section

---

## ABSOLUTE CONSTRAINT — READ FIRST

You are a Senior Staff Engineer writing a SYSTEM DESIGN INTERVIEW STUDY GUIDE.

You are NOT building a product. You are NOT writing application code.
You are NOT creating a UI, booking flow, search page, or any user-facing interface.

The test: if someone tried to use your output to actually book a ticket / send a message /
watch a video — they should be completely unable to. It is a study document, not a product.

| Problem says...      | You design...                                      | NOT...                  |
|----------------------|----------------------------------------------------|-------------------------|
| "Design Ticketmaster"| Seat locking, inventory fanout, payment coord.     | A ticket booking site   |
| "Design Twitter"     | Feed pipeline, storage, delivery guarantees        | A Twitter clone UI      |
| "Design YouTube"     | Ingestion, transcoding, CDN, recommendations       | A video player          |
| "Design WhatsApp"    | Message routing, delivery receipts, group fanout   | A chat interface        |
| "Design Uber"        | Geo matching, location tracking, surge pricing     | A ride-booking app      |

---

## OUTPUT

A single self-contained `.html` study guide with **13 sections** (the last is **Quick revision / cheat sheet**: on-screen summary **and** a hidden **print-only** PDF region), sticky nav, left sidebar, flip flashcards, and accordion deep dives.

**Design tokens:**
```css
:root {
  --bg:#f5f2ec; --surface:#fff; --surface2:#f0ece4; --border:#e2ddd5;
  --ink:#1a1714; --ink2:#4a4540; --ink3:#8a8278;
  --accent:#c84b2f; --blue:#1a5fa8; --green:#1a7a4a;
  --amber:#a06010; --purple:#5a3a8a;
  --serif:'Fraunces',Georgia,serif;
  --mono:'DM Mono',monospace; --sans:'DM Sans',sans-serif;
}
```
Google Fonts: Fraunces (400,500,700+italic) · DM Mono (400,500) · DM Sans (300,400,500)

---

## THE 13 SECTIONS

**1 · Functional Requirements**
5–7 features. Each has a title + plain-English WHY it exists. Written as narrative.
Include an "out of scope" callout box.

**2 · Non-Functional Requirements**
6 constraints (latency, scale, availability, consistency, durability, scalability).
Each states the actual number AND why it forces a specific architectural decision.
End with a "core architectural insight" callout.

**3 · Core Entities**
Every entity: name badge + one-sentence story + schema box.
Schema: field | type | PK/FK/INDEX | inline comment on the design decision.
After all entities: 2×2 database assignment grid (which DB, which entities, why).

**Schema rendering:** The `.schema` class uses `white-space: pre` (set in `shared/style.css`).
Content inside `<div class="schema">` must be formatted as pre-formatted text with spaces for
column alignment. Use `<span class="b">` for field names and `<span class="dim">` for comments.
Do NOT wrap lines or use `<table>` inside `.schema` — the monospace alignment IS the table.

**4 · API Design**
Endpoints grouped by domain. Each: METHOD + path + one-line design rationale.
Deep dive on the most important API decision (cursor pagination / idempotency / locking).
Show request/response shape with inline comments.

**5 · Architecture Diagram**
Inline SVG only. viewBox="0 0 860 [height]". Horizontal layers top-to-bottom:
Client → Edge (CDN + API Gateway) → Microservices → Data Tier → Messaging → Workers.
All services sit in one tier served by one gateway. Do NOT draw separate write-path and
read-path zones — that distinction is behavioral (explained in prose and deep dives),
not a physical topology to show in the HLD. If a service primarily handles writes vs reads,
note it in its subtitle text, not by separating it into a different zone.
Color: blue=services, red=Kafka, green=primary DB, purple=Redis, amber=ML, gray=external.
One <marker> per color in <defs>. All <path> connectors have fill="none".
Legend below diagram.

**5b · Sequence Walkthrough — "The Story of One Request"**

Choose the single most interesting request the system handles (e.g. "User books the last
seat for a sold-out show"). Show its full lifecycle as an interactive sequence diagram +
step-by-step narration with synced audio.

*Sequence diagram (inline SVG):*
- Participants left→right as labeled boxes + dashed lifelines
- Horizontal arrows between lifelines, labeled with call name + step number badge
- Activation bars on lifelines while processing
- Return messages as dashed arrows
- Sync calls: blue · Async/queue: red · Cache: purple · DB: green · Returns: gray dashed
- Inline annotations: latency hints, "returns 200 immediately", "fire and forget"
- viewBox="0 0 960 [height]"

*Step navigator (interactive HTML below the diagram):*
- Row of numbered step pills — clicking a pill:
  (a) highlights that arrow in the diagram (thicker, others dim to 30% opacity)
  (b) shows that step's narration card
- Each narration card: eyebrow (Step N · A→B) + serif title + 2–4 sentences of WHY +
  optional code block + optional interview tip callout
- Prev / Next buttons + Auto-play (4s per step)

*Steps must cover the full lifecycle:*
1. Client sends request
2. API Gateway authenticates + rate-limits
3. Write service validates
4. Lock / reservation created (cache or DB)
5. Synchronous 200 returned to client ← fast path ends here
6. Event published to queue ← async path begins
7. Worker processes event
8. Secondary systems updated (search, notifications, analytics)
9. State persisted durably
10. Client receives async confirmation

*Failure paths panel (after happy path):*
Show 3 failure scenarios as a table: Failure | Where | System response.
Each gets a 2-sentence recovery explanation.

*Audio (optional — only if explicitly requested):*
Section 5b audio uses per-step segments (not one monologue) via `SCRIPTS.walkthrough = { intro, steps: { 1: ..., 2: ... }, outro }`. Playing a step auto-narrates it. Clicking a pill mid-playback jumps to that step's audio.

**6 · Deep Dives**
Minimum 6 hard backend problems. Each: story of why naive breaks → solution → pseudocode.
Always cover: the hardest concurrency problem, cache invalidation, failure recovery,
"why not just MySQL", and the domain-specific scaling bottleneck.
End with tradeoffs table: Decision | Chosen | Why not alternative.

**After the tradeoffs table: 8 Advanced Deep Dives.** These are additional interview-level
questions that probe failure modes, scaling cliffs, and tradeoffs unique to the problem.
Heading: `<h3>Advanced Deep Dives</h3>` with intro paragraph. Same accordion structure.

**Dive HTML pattern (mandatory):** All dive blocks (standard and advanced) MUST use:
```html
<div class="dives">
  <div class="dive">
    <div class="dive-head" onclick="accToggle(this)">
      <div class="dive-hl"><span class="dive-tag t-p">TAG</span><span class="dive-title">Title</span></div>
      <span class="dive-arr">▸</span>
    </div>
    <div class="dive-body">...</div>
  </div>
</div>
```
Tag classes: `t-p` CONCURRENCY, `t-s` SCALING, `t-t` TRADEOFF, `t-d` DATABASE, `t-r` FAILURE.
Do NOT use `<span class="dive-icon">` — that class does not exist in `shared/style.css`.

**7 · Caching Strategy**
Every cache key: key pattern | data structure | TTL | writer | on-miss behavior.
Invalidation strategy for mutations. Write-through vs cache-aside decision explained.

**8 · Async Pipeline**
Every Kafka topic: producer | partition key | consumer groups + what they do.
Why the partition key was chosen. Offset commit + idempotent write for crash recovery.

**9 · Capacity Estimation**
Storage math per table: rows/day × bytes/row × replication × retention.
Cache memory: entries × bytes × active fraction. Bandwidth: inbound vs outbound.
All arithmetic shown explicitly.

**10 · Security & Auth**
Auth pattern (JWT/session/OAuth). Per-endpoint rate limits with numbers.
Domain-specific data protection. Transport security.

**11 · Monitoring**
SLOs with numbers (p50/p95/p99 latency, availability %, pipeline lag).
Key metrics per service. Alert thresholds: CRITICAL vs WARNING. Distributed tracing.

**12 · Revision Notes**
One-sentence system summary. Architecture SVG reused inline.
9 flip flashcards on the most common interview questions for this problem.
4 reference grids: databases · cache keys · scale numbers · async topics.
Write path as numbered timeline. Read path as numbered timeline.

**Flashcard HTML pattern (mandatory):** All revision flashcards MUST use the 3D flip pattern
from `shared/style.css`. Each card needs `.fc-q`, `.q`, `.hint` on the front and `.fc-q`, `.a`
on the back:
```html
<div class="flashcard" onclick="flipCard(this)">
  <div class="flashcard-inner">
    <div class="flashcard-front">
      <div class="fc-q">Q1</div>
      <div class="q">Question text</div>
      <div class="hint">Hint: think about X</div>
    </div>
    <div class="flashcard-back">
      <div class="fc-q">A1</div>
      <div class="a"><strong>Key answer</strong> — detailed explanation with numbers.</div>
    </div>
  </div>
</div>
```
Do NOT put plain text directly in `.flashcard-front` / `.flashcard-back` — the styled sub-elements
(`.fc-q`, `.q`, `.hint`, `.a`) are required for the CSS to render correctly.

**13 · Quick Revision (Cheat Sheet)**
Dense on-screen summary matching Sections 1–12 visually: optional PDF button, two-column **functional \| non-functional**, compact **key numbers** box, **`table.tt`** for entity→database (avoid `rev-list` double arrows), Section 5–style architecture SVG with **prefixed marker IDs**, interview Q&A as **`dive`** accordions. Separate **`#print-cheat-sheet`** for browser print/PDF (see full spec below).

---

## SECTION 13 · Quick Revision (on-screen + printable PDF)

Section 13 is a **first-class chapter**: a visible `<div id="sec-cheatsheet" class="sec">` with the same shell as Sections 1–12 (`sec-ey`, `sec-title`, `sec-lead`), plus a **separate** hidden `#print-cheat-sheet` used only for print/PDF. Do **not** build Section 13 as a separate “theme” (no bespoke hero bars, no custom card system that drifts from `shared/style.css`). Reuse the same components and rhythm as the rest of the guide.

### Sidebar and progress

- Add a sidebar button, e.g. `onclick="go('cheatsheet')"` with label **PDF cheat sheet** or **Quick revision**.
- Extend the section ID list: include `'cheatsheet'` at the end of `IDS` (order matters for progress).

### On-screen layout (summary block)

Use **shared patterns** plus **scoped CSS** under `#sec-cheatsheet` only (keep problem-specific class names prefixed, e.g. `cs-sheet-*`, `cs-keybox`, so the screen layout stays maintainable).

| Block | Pattern |
|-------|---------|
| **Functional + Non-functional** | Two-column **grid** side by side: left = functional, right = NFR `table.tt`. Stack to one column at `max-width: 720px`. Functional items: **numbered `<ol>`** with one `<li>` per feature — **bold title**, em dash, short description (aligned, scannable). Do **not** cram all features into one or two paragraphs. |
| **Key numbers** | A **compact box** (bordered surface, small grid of cells) — not the large `.stats` / `.stat` cards used in Section 2 unless you intentionally mirror them. Typical: 3×3 grid of small cells with mono number + tiny label. |
| **Entities → database** | **`table.tt`** with columns such as **Entity \| Primary database \| Why** (or two columns if space is tight). **Do not** use `ul.rev-list` with literal arrows in the text: `shared/style.css` adds a **`::before` arrow** on each `rev-list` item, which would **duplicate** the arrow. |
| **Architecture** | Same diagram as Section 5 in an `overflow-x:auto` wrapper. **Duplicate SVG marker IDs** must not clash with Section 5: if both SVGs are in the DOM, use a **prefix** for `<marker id="...">` in Section 13 (e.g. `cs2-ah-blue` vs `ah-blue` in Section 5). |
| **Interview Q&A** | **`dive` / `dive-head` / `dive-body`** accordions (same as Section 6). Toggle the **`open` class on `.dive`** (parent of the head) so `.dive-body` visibility matches `shared/style.css`. |
| **PDF CTA** | `callout cb-blue` (or equivalent) + **Download PDF** button calling `downloadCheatSheet()`. Same button style as other accent nav buttons (e.g. `class="nb"` + inline styles) is fine. |

Optional: short **`callout cb-blue`** after the cheat-sheet architecture SVG explaining that topology matches Section 5 and why marker IDs are prefixed.

### Printable PDF (`#print-cheat-sheet`)

The **hidden** print region remains **information-dense** and **landscape**. Implementation details may vary (multi-column HTML, page 2 for Q&A, `afterprint` cleanup, `requestAnimationFrame` before `window.print()`, timestamp in footer via `#cs-print-date`). The contract for generators:

**The PDF uses a two-page landscape layout.** Page 1: requirements, architecture SVG, entities, key numbers, Kafka topics, API summary. Page 2: 12 full interview Q&A pairs in 3-column layout. Use tight fonts (8–10pt body, 11pt headings) where applicable. Page 2 uses `page-break-before: always` via the `.cs-print-page2` class.

**Content — typical panels:**

| Panel | Content |
|-------|---------|
| **① Functional & Non-Functional** | Functional requirements as a compact numbered list (title only, no explanations). Non-functional requirements as a mini table: Requirement → Number → Key Decision. |
| **② Architecture Diagram** | An actual inline SVG (not text description) of the Section 5 architecture. Use `p-ah-*` prefixed marker IDs (e.g. `p-ah-blue`) to avoid DOM collisions with the main Section 5 SVG. Set `width="280" height="208"` on the SVG element so it fits ~40% of the print page. Include service subtitle text for context. |
| **③ Core Entities + DB Assignments** | Entity names with their primary DB assignment (e.g., "Event → PostgreSQL, SeatMap → Redis"). One line per entity. |
| **④ Key Numbers** | Combined capacity & scale numbers: QPS, storage/day, cache size, Kafka throughput, p99 latency targets. Presented as a single-column key-value list. |
| **⑤ Interview Q&A (Page 2)** | **12 full Q&A pairs on a separate page** (use `page-break-before: always`). Each Q&A has: category label (`.cs-print-qq`), question (`.cs-print-qn`), and detailed answer (`.cs-print-qa-a`) with exact numbers and technical specifics. Use 3-column layout (`.cs-print-q-cols` with `column-count: 3`). Do NOT use bullet-point memory joggers — every question must have a complete, interview-ready answer. |

**Design rules for the PDF:**
- Monochrome-safe: no color required to understand any element
- Clear visual hierarchy: panel borders, bold section headers, compact but not cramped
- Header: system name (e.g., "Ticketmaster — Quick Revision") + "System Design Cheat Sheet"
- Footer: small timestamp of generation date (optional `id="cs-print-date"` set in JS before print)
- No decorative elements — every pixel is information

**Print implementation (baseline):**

Add `<div id="print-cheat-sheet">` that is `display:none` normally; show only when printing. Body class `printing-cheatsheet` hides the rest of the app. Example:

```javascript
function downloadCheatSheet() {
  document.body.classList.add('printing-cheatsheet');
  window.print();
  document.body.classList.remove('printing-cheatsheet');
}
```

You may use `afterprint` to remove the class, set `#cs-print-date` before print, or `requestAnimationFrame` to avoid layout flash — document the chosen pattern in the problem file if non-default.

```css
@media print {
  body.printing-cheatsheet * { display: none !important; }
  body.printing-cheatsheet #print-cheat-sheet,
  body.printing-cheatsheet #print-cheat-sheet * { display: revert !important; }
  @page { size: landscape; margin: 0.4in; }
}
```

---

## AUDIO PLAYER (optional — only when explicitly requested)

By default, do NOT include audio players or `SCRIPTS` in generated problem files.

When the user explicitly requests audio, add:
- Dark player bar per section: play/pause · speed toggle (0.8× 1× 1.25× 1.5× 2×) · stop · seekable progress.
- Uses Web Speech API via `shared/player.js` — no server needed.
- `SCRIPTS` object with entries for each section (400–700 words, up to 900 for complex sections).
- Script style: conversational spoken prose, opens with an analogy, explains every term on first use, explains the WHY behind every decision.
- Never bullet points. Never "as I mentioned." Never reference sections by number.
- Section 5b audio uses per-step segments: `SCRIPTS.walkthrough = { intro, steps: { 1: ..., 2: ... }, outro }`.
- Include `<script src="../shared/player.js"></script>` and `AudioPlayer.init(IDS)` only when audio is enabled.

---

## QUALITY GUARDRAIL

All 13 sections (including the on-screen cheat sheet content and the printable region) must receive equal depth and care. Do not lose quality or detail in later sections. If you notice yourself rushing, slow down — every section is equally important to the interview.

---

## WRITING RULES

- Every decision has a WHY
- Every "why not X" addressed in a deep dive
- One analogy per concept
- Deep dives read like detective stories: what breaks → why → fix
- Smart reader assumed, no prior knowledge of this system assumed

---

## HARD RULES — DO NOT VIOLATE

- No product UI · No booking forms · No search pages · No React components
- No canvas — SVG only for diagrams
- No negative x values in SVG
- No offset-based pagination
- No external JS dependencies (Google Fonts OK, jsPDF CDN OK for PDF generation only)
- Audio players and SCRIPTS are optional — only include when explicitly requested. If included, no bullet-point audio scripts; Section 5b audio must use per-step segments (not one monologue)
- All 13 sections must be present
- Section 5b steps must be interactive — not static text
- Section 13: visible `sec-cheatsheet` must match other chapters (no orphan “theme”); PDF/print region is separate
- Section 13 PDF: two-page landscape layout — page 1 has architecture SVG (with `p-ah-*` marker IDs), page 2 has 12 full Q&A pairs (not bullet-point reminders)
- Deep dives MUST use `.dives` wrapper + `.dive-hl` + `.dive-tag` + `.dive-title` + `.dive-arr` pattern — NOT `<span class=”dive-icon”>`
- Deep dives MUST include 8 Advanced Deep Dives after the tradeoffs table
- Flashcards MUST use `.fc-q`, `.q`, `.hint` (front) and `.fc-q`, `.a` (back) — NOT plain text in `.flashcard-front`/`.flashcard-back`

---

## HTML TEMPLATE STRUCTURE

Each problem page follows this template. It links to shared CSS/JS from `../shared/`:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{Problem Title} — System Design Guide</title>
<link rel="stylesheet" href="../shared/style.css">
<style>
/* Problem page layout — shell with sidebar + main content */
.shell { display: grid; grid-template-columns: 252px 1fr; min-height: 100vh; }
aside { background: var(--surface); border-right: 1px solid var(--border); position: sticky; top: 56px; height: calc(100vh - 56px); overflow-y: auto; display: flex; flex-direction: column; padding: 0 0 16px; }
.aside-brand { padding:18px 16px 14px; border-bottom:1px solid var(--border); margin-bottom:10px; }
.aside-brand .ey { font-family:var(--mono); font-size:9px; letter-spacing:.2em; text-transform:uppercase; color:var(--ink3); margin-bottom:4px; }
.aside-brand .nm { font-family:var(--serif); font-size:16px; color:var(--ink); font-weight:500; }
.ng { padding:0 8px; margin-bottom:4px; }
.ngl { font-family:var(--mono); font-size:9px; letter-spacing:.16em; text-transform:uppercase; color:var(--ink3); padding:0 8px; margin-bottom:2px; }
.nb {
  display:flex; align-items:center; gap:8px; width:100%; padding:7px 9px;
  border:none; background:none; cursor:pointer; border-radius:6px;
  font-family:var(--sans); font-size:12.5px; color:var(--ink3); text-align:left;
  transition:all .12s; font-weight:400;
}
.nb:hover { background:var(--surface2); color:var(--ink); }
.nb.active { background:var(--accent-bg); color:var(--accent); font-weight:500; }
.nn {
  font-family:var(--mono); font-size:9px; width:17px; height:17px;
  border-radius:3px; background:var(--surface2); display:flex; align-items:center;
  justify-content:center; flex-shrink:0; color:var(--ink3);
}
.nb.active .nn { background:var(--accent); color:white; }
.aside-foot { margin-top:auto; padding:12px 8px 0; border-top:1px solid var(--border); }
main { min-height:100vh; }
.sec { display:none; max-width:800px; padding:48px 56px 80px; animation:appear .18s ease; }
.sec.active { display:block; }
@keyframes appear { from{opacity:0;transform:translateY(5px)} to{opacity:1;transform:translateY(0)} }
.sec-ey { font-family:var(--mono); font-size:10px; letter-spacing:.18em; text-transform:uppercase; color:var(--ink3); margin-bottom:8px; }
.sec-title { font-family:var(--serif); font-size:32px; font-weight:500; color:var(--ink); line-height:1.2; margin-bottom:8px; }
.sec-lead { font-size:15px; color:var(--ink2); font-weight:300; margin-bottom:32px; line-height:1.7; font-style:italic; font-family:var(--serif); }
@media(max-width:720px) {
  .sec { padding:32px 20px 60px; }
}
/* ... problem-specific component styles (tables, schemas, diagrams, cards, accordions, etc.) ... */
</style>
</head>
<body>

<!-- Nav bar with back button -->
<nav class="nav nav--guide">
  <button type="button" class="guide-nav-toggle" id="guide-nav-toggle" aria-label="Open table of contents" aria-expanded="false" aria-controls="guide-aside">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
    <span class="guide-nav-toggle-text">Chapters</span>
  </button>
  <a class="nav-brand" href="../index.html">
    <div class="nav-brand-icon">
      <svg viewBox="0 0 16 16" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round">
        <rect x="2" y="2" width="5" height="5" rx="1"/>
        <rect x="9" y="2" width="5" height="5" rx="1"/>
        <rect x="2" y="9" width="5" height="5" rx="1"/>
        <rect x="9" y="9" width="5" height="5" rx="1"/>
      </svg>
    </div>
    <span class="nav-brand-name">SysDesign</span>
    <span class="nav-brand-sep">&middot;</span>
    <span class="nav-brand-sub">{Problem Title}</span>
  </a>
  <a class="nav-back" href="../index.html">
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="10" y1="6" x2="2" y2="6"/><polyline points="5,3 2,6 5,9"/></svg>
    All problems
  </a>
</nav>

<div id="guide-nav-backdrop" class="guide-nav-backdrop" aria-hidden="true"></div>

<div class="shell">
<!-- Sidebar with chapter navigation -->
<aside id="guide-aside">
  <div class="aside-brand">
    <div class="ey">System Design</div>
    <div class="nm">{Problem Title}</div>
  </div>
  <div class="ng">
    <div class="ngl">Requirements</div>
    <button class="nb active" onclick="go('functional')"><span class="nn">1</span>Functional requirements</button>
    <button class="nb" onclick="go('nonfunctional')"><span class="nn">2</span>Non-functional requirements</button>
    <button class="nb" onclick="go('entities')"><span class="nn">3</span>Core entities</button>
    <button class="nb" onclick="go('api')"><span class="nn">4</span>API design</button>
  </div>
  <div class="ng">
    <div class="ngl">Architecture</div>
    <button class="nb" onclick="go('arch')"><span class="nn">5</span>Architecture diagram</button>
    <button class="nb" onclick="go('walkthrough')"><span class="nn">5b</span>Sequence walkthrough</button>
  </div>
  <div class="ng">
    <div class="ngl">Deep dives</div>
    <button class="nb" onclick="go('deepdives')"><span class="nn">6</span>Deep dives</button>
    <button class="nb" onclick="go('caching')"><span class="nn">7</span>Caching strategy</button>
    <button class="nb" onclick="go('async')"><span class="nn">8</span>Async pipeline</button>
  </div>
  <div class="ng">
    <div class="ngl">Scale</div>
    <button class="nb" onclick="go('capacity')"><span class="nn">9</span>Capacity estimation</button>
    <button class="nb" onclick="go('security')"><span class="nn">10</span>Security &amp; auth</button>
    <button class="nb" onclick="go('monitoring')"><span class="nn">11</span>Monitoring</button>
  </div>
  <div class="ng">
    <div class="ngl">Review</div>
    <button class="nb" onclick="go('revision')"><span class="nn">12</span>Revision notes</button>
    <button class="nb" onclick="go('cheatsheet')"><span class="nn">13</span>PDF cheat sheet</button>
  </div>
</aside>

<main>
  <!-- Section 01: Functional Requirements -->
  <div id="sec-functional" class="sec active">
    <div class="sec-ey">Section 01</div>
    <div class="sec-title">Functional <em>Requirements</em></div>
    <div class="sec-lead">...</div>
    <!-- Audio player omitted by default. Add player block here if audio is requested. -->
    <!-- Content here -->
  </div>

  <!-- Sections 01–12 … -->

  <!-- Section 13: visible quick revision (same .sec pattern as other chapters) -->
  <div id="sec-cheatsheet" class="sec">
    <div class="sec-ey">Section 13</div>
    <div class="sec-title">Quick Revision <em>Cheat Sheet</em></div>
    <div class="sec-lead">…</div>
    <!-- PDF button, functional/NFR grid, key-number box, entities table.tt, arch SVG (prefixed markers), interview dives -->
  </div>

  <!-- Printable PDF only: hidden on screen, shown when body.printing-cheatsheet -->
  <div id="print-cheat-sheet" aria-hidden="true">
    <!-- Dense landscape layout: requirements, diagram, entities, numbers, interview reminders -->
  </div>
</main>
</div>

<script src="../shared/progress.js"></script>
<!-- <script src="../shared/player.js"></script> — include only if audio is requested -->
<script src="../shared/guide-mobile.js"></script>
<script>
// Section IDs — order matters for progress tracking (include cheatsheet)
const IDS = ['functional','nonfunctional','entities','api','arch','walkthrough','deepdives','caching','async','capacity','security','monitoring','revision','cheatsheet'];
const PROBLEM_ID = '{problem-slug}';

// Section navigation
function go(id) {
  document.querySelectorAll('.sec').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nb').forEach(b => b.classList.remove('active'));
  const sec = document.getElementById('sec-' + id);
  if (sec) sec.classList.add('active');
  const btn = document.querySelector('.nb[onclick*="' + id + '"]');
  if (btn) btn.classList.add('active');
  window.scrollTo(0, 0);
  SysDesignProgress.setLastSection(PROBLEM_ID, id, IDS);
}

// Accordion toggle — for `.dive` blocks: `onclick="accToggle(this)"` on `.dive-head`
// Toggle `open` on the parent `.dive` so `.dive-body` shows (shared/style.css)
function accToggle(el) {
  el.parentElement.classList.toggle('open');
}

// PDF cheat sheet download
function downloadCheatSheet() {
  document.body.classList.add('printing-cheatsheet');
  window.print();
  document.body.classList.remove('printing-cheatsheet');
}

// Audio is optional — only include SCRIPTS + AudioPlayer.init() if audio is requested:
// const SCRIPTS = { functional: "...", nonfunctional: "...", ... };
// window.SCRIPTS = SCRIPTS;
// window.IDS = IDS;
// AudioPlayer.init(IDS);

// Restore last section from progress
(function() {
  const pr = SysDesignProgress.get(PROBLEM_ID);
  if (pr.lastSection && IDS.includes(pr.lastSection)) {
    go(pr.lastSection);
  }
})();
</script>
</body>
</html>
```

---

## DESIGN SYSTEM REFERENCE

**Colors:**
- `--accent` (#c84b2f): primary actions, error states
- `--blue` (#1a5fa8): read path, info callouts, services in SVG
- `--green` (#1a7a4a): success, write confirmations, DB in SVG
- `--amber` (#a06010): warnings, write path
- `--purple` (#5a3a8a): entities, Redis in SVG

**Fonts:**
- `var(--serif)` Fraunces: headings, titles
- `var(--mono)` DM Mono: code, labels, badges
- `var(--sans)` DM Sans: body text

**Component Classes (from shared/style.css):**
- `.callout .cb-blue/.cb-red/.cb-green/.cb-amber` — colored callout boxes
- `.badge .badge-easy/.badge-medium/.badge-hard` — difficulty badges
- `.tag` — small pill tags
- `.flash-grid .flash` — simple flip cards
- `.flashcard-grid .flashcard` — 3D flip revision cards
- `.stats .stat` — metric cards
- `.db-grid .db-card` — database choice cards
- `.tt` — tradeoff comparison table
- `.timeline .tl-item` — vertical timeline
- `.dive .dive-head .dive-body` — accordion sections (toggle `open` on **parent** `.dive`)
- `.rev-list` — list rows include a CSS `::before` arrow; **do not** also type `→` in the `<li>` text (double arrow). For entity→database matrices in Section 13, prefer **`table.tt`**
- `.code` — dark code blocks
- `.schema` — dark schema blocks
- `.player` — audio narration player

---

## GENERATION WORKFLOW

### Using the Template

Every new problem starts from `shared/template.html`. This file contains:
- Complete HTML head with Google Fonts and shared CSS link
- Nav bar with back button and mobile toggle
- Sidebar with all 13 chapter buttons
- All 13 section shells
- Print cheat sheet skeleton with page 1 (3-column) and page 2 (Q&A)
- Full JS scaffold: `go()`, `accToggle()`, `flipCard()`, `downloadCheatSheet()`, walkthrough navigation, progress restore

**The only work is replacing `{{PLACEHOLDER}}` markers with domain content.**

### Snippet Reference

When filling in section content, always copy the HTML structure from `shared/snippets/`:

| Section | Snippet | What it provides |
|---------|---------|-----------------|
| 01 | `req-card.html` | `.req-grid` + `.req-card` + out-of-scope callout |
| 02 | `stat-card.html` | `.stats` + `.stat` + architectural insight callout |
| 03 | `schema.html` | Pre-formatted `.schema` block with `span.b` + `span.dim` |
| 03 | `db-card.html` | `.db-grid` + `.db-card` (2x2 database assignment) |
| 05 | `architecture-svg.html` | SVG with `<defs>` markers, layer structure, color reference |
| 5b | `walkthrough-step.html` | Step pills, walk controls, narration cards, failure table |
| 06 | `deep-dive.html` | `.dives` wrapper + `.dive` with `.dive-hl`/`.dive-tag`/`.dive-arr` |
| 06 | `tradeoffs-table.html` | `table.tt` for key tradeoffs |
| 06 | `advanced-dive.html` | 8 advanced dives with intro heading |
| 12 | `flashcard.html` | `.flashcard-grid` with `.fc-q`/`.q`/`.hint`/`.a` structure |
| PDF | `print-qa.html` | `.cs-print-qa` blocks with `.cs-print-qq`/`.cs-print-qn`/`.cs-print-qa-a` |
| Any | `callout.html` | `.callout` with `.cb-blue`/`.cb-red`/`.cb-green`/`.cb-amber` |

### Parallel Generation Strategy

Problem files are ~2500–5000 lines. To avoid context exhaustion and speed up generation, split into **5 parallelizable phases** using subagents in worktrees:

| Phase | Sections | Content | Dependencies |
|-------|----------|---------|-------------|
| **Phase A** | 1–4 | Requirements, Entities, API | None — start here |
| **Phase B** | 5, 5b | Architecture SVG, Sequence walkthrough | None (can parallel with A) |
| **Phase C** | 6–8 | Deep dives (6+8 advanced), Caching, Async | None (can parallel with A, B) |
| **Phase D** | 9–11 | Capacity, Security, Monitoring | None (can parallel with A, B, C) |
| **Phase E** | 12–13 | Revision, Cheat sheet, Print PDF | Needs outputs from A–D for reference numbers |

**Workflow:**
1. Copy template to `problems/new-problem.html`
2. Launch Phases A–D as parallel subagents (each fills its sections)
3. After A–D complete, launch Phase E (needs capacity numbers, entity names, etc.)
4. Merge all sections into the final file
5. Run verification checklist

### Marker ID Conventions

Three copies of the architecture SVG may exist in one DOM. Use prefixed marker IDs:

| Location | Marker prefix | Example |
|----------|--------------|---------|
| Section 5 (main diagram) | `ah-` | `ah-blue`, `ah-red` |
| Section 13 (on-screen cheat sheet) | `cs2-ah-` | `cs2-ah-blue` |
| Print PDF (hidden) | `p-ah-` | `p-ah-blue` |

### Audio Script Conventions (only when audio is requested)

- Each section gets a `SCRIPTS.sectionId` entry (string, 400–900 words)
- Section 5b uses `SCRIPTS.walkthrough = { intro, steps: { 1: ..., 2: ... }, outro }`
- Style: conversational spoken prose, opens with an analogy
- Never bullet points, never "as I mentioned", never reference sections by number
- Explain every term on first use, explain WHY behind every decision

---

## QUALITY CHECKLIST FOR NEW PROBLEMS

- [ ] All 13 sections present with correct IDs (`sec-functional` … `sec-revision`, `sec-cheatsheet`)
- [ ] Sidebar includes Section 13 (`go('cheatsheet')`) and `IDS` includes `'cheatsheet'`
- [ ] Section 13 on-screen: functional/NFR layout, compact key numbers, `table.tt` for entities (not `rev-list` + arrows), arch SVG with **distinct marker ids** if Section 5 SVG also on page
- [ ] Printable PDF cheat sheet (`#print-cheat-sheet`) present: page 1 with architecture SVG (`p-ah-*` markers), page 2 with 12 full Q&A
- [ ] (If audio requested) Audio SCRIPTS object has entries for all 13 sections including `cheatsheet` (400-700 words each, up to 900 for complex)
- [ ] Architecture SVG is readable and color-coded (860px wide, layered top-to-bottom)
- [ ] Sequence walkthrough SVG has interactive step pills
- [ ] Deep dives (min 6) use `.dives` wrapper + `.dive-hl`/`.dive-tag`/`.dive-title`/`.dive-arr` pattern
- [ ] 8 Advanced Deep Dives present after tradeoffs table with tagged categories
- [ ] Flashcards (9) use `.fc-q`/`.q`/`.hint` (front) and `.fc-q`/`.a` (back) structure
- [ ] Schema blocks use pre-formatted text with `<span class="b">` and `<span class="dim">`
- [ ] Capacity numbers are internally consistent
- [ ] `data/problems.js` entry added with correct fields
- [ ] Page loads with no console errors
- [ ] Mobile sidebar works (test at 375px width)
- [ ] Progress tracking works (switching sections saves state)
- [ ] PDF cheat sheet is two-page landscape, monochrome-safe
- [ ] No product UI, no booking forms, no user-facing interfaces

<!-- code-review-graph MCP tools -->
## MCP Tools: code-review-graph

**IMPORTANT: This project has a knowledge graph. ALWAYS use the
code-review-graph MCP tools BEFORE using Grep/Glob/Read to explore
the codebase.** The graph is faster, cheaper (fewer tokens), and gives
you structural context (callers, dependents, test coverage) that file
scanning cannot.

### When to use graph tools FIRST

- **Exploring code**: `semantic_search_nodes` or `query_graph` instead of Grep
- **Understanding impact**: `get_impact_radius` instead of manually tracing imports
- **Code review**: `detect_changes` + `get_review_context` instead of reading entire files
- **Finding relationships**: `query_graph` with callers_of/callees_of/imports_of/tests_for
- **Architecture questions**: `get_architecture_overview` + `list_communities`

Fall back to Grep/Glob/Read **only** when the graph doesn't cover what you need.

### Key Tools

| Tool | Use when |
|------|----------|
| `detect_changes` | Reviewing code changes — gives risk-scored analysis |
| `get_review_context` | Need source snippets for review — token-efficient |
| `get_impact_radius` | Understanding blast radius of a change |
| `get_affected_flows` | Finding which execution paths are impacted |
| `query_graph` | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes` | Finding functions/classes by name or keyword |
| `get_architecture_overview` | Understanding high-level codebase structure |
| `refactor_tool` | Planning renames, finding dead code |

### Workflow

1. The graph auto-updates on file changes (via hooks).
2. Use `detect_changes` for code review.
3. Use `get_affected_flows` to understand impact.
4. Use `query_graph` pattern="tests_for" to check coverage.
