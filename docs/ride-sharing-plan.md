<!-- shastra:plan -->
# Plan: Design Uber / Ride Sharing — System Design Study Guide

**Component**: problems/ride-sharing.html + data/problems.js
**Status**: in-progress

## Goal
Create a complete, production-quality system design study guide for "Design Uber / Ride Sharing" as a single HTML file at `problems/ride-sharing.html` with all 13 sections (including Section 13 visible cheat sheet + hidden print region), interactive sequence walkthrough, 6+ deep dives, 9 flashcards, architecture SVG, audio scripts for all sections, and print PDF — matching the quality and depth of the existing `problems/news-aggregator.html` (2,447 lines). The `data/problems.js` entry already exists with status `in-progress`; flip to `complete` when done.

## Context
- Existing patterns to follow: `problems/news-aggregator.html` (the gold-standard reference — same HTML template, CSS conventions, JS patterns, section structure)
- Shared resources: `shared/style.css` (616 lines — design tokens, component classes), `shared/player.js` (143 lines — Web Speech API engine), `shared/progress.js` (89 lines — localStorage tracking), `shared/guide-mobile.js` (mobile sidebar drawer)
- Template structure: defined exhaustively in `CLAUDE.md` lines 320–540, including sidebar, nav, section IDs, script boilerplate
- Dependencies: All shared JS/CSS files exist and are stable. No build step required.
- Test infrastructure: Manual browser testing — open in browser, check console for errors, test mobile at 375px width, test print PDF via Ctrl+P

## System Design Content Plan

### Domain: Ride-Sharing (Uber)
The system handles: geo-spatial driver matching, real-time location tracking, dynamic/surge pricing, trip lifecycle state management, payment processing, and driver/rider ratings.

**NOT building**: A ride-booking app, map UI, or any user-facing product interface.

### Entities (8)
1. **Rider** — person requesting rides
2. **Driver** — person accepting/fulfilling rides
3. **Vehicle** — driver's registered car
4. **Trip** — the core lifecycle entity (state machine)
5. **Location** — ephemeral GPS coordinates for drivers
6. **Payment** — fare calculations, charges, refunds
7. **SurgeZone** — dynamic pricing per geo-cell
8. **Rating** — bidirectional rider/driver feedback

### Database Assignments (2x2 grid)
- **PostgreSQL**: Rider, Driver, Vehicle, Payment (relational integrity, ACID transactions)
- **Redis (GEO)**: Location (GEOADD/GEORADIUS for proximity), SurgeZone (short TTL multipliers)
- **Cassandra**: Trip (high write volume, time-series), Rating (append-only, partition by user)
- **DynamoDB/Redis**: Session state, driver availability bitmap

### Services (7)
- Matching Service (geo-proximity + ETA dispatch)
- Trip Service (state machine orchestration)
- Pricing Service (surge calculation, fare estimation)
- Location Service (GPS ingestion, proximity queries)
- Payment Service (charge orchestration, saga)
- Notification Service (push + WebSocket)
- Rating Service (post-trip bidirectional)

### Sequence Walkthrough — "Rider requests a ride in a surge zone"
10 steps: Rider app -> API Gateway (auth + rate limit) -> Trip Service (validate + create trip) -> Pricing Service (surge check, fare estimate) -> Matching Service (find nearby drivers via Redis GEO) -> Driver notification (push to top candidate) -> Driver accepts (state: MATCHED) -> Trip event to Kafka (async) -> Payment Service (hold/pre-auth) -> Rider gets confirmation via WebSocket -> ... through trip lifecycle

### Deep Dives (8)
1. **Geo-spatial matching with H3 hexagons** — why QuadTree/GeoHash lose to H3 for ride-sharing (uniform area, no edge effects at poles)
2. **Surge pricing algorithm** — real-time supply/demand ratio per H3 cell, multiplier calculation, anti-gaming (can't just move 100m to avoid surge)
3. **Driver dispatch: nearest vs ETA-optimized vs batch matching** — Hungarian algorithm for batch, why nearest-driver is suboptimal
4. **Trip state machine** — distributed state management across 8 states, handling driver cancel mid-trip, payment failure after dropoff
5. **Payment saga** — two-phase commit alternative, idempotent charges, hold → capture → tip flow, split payment orchestration, refund handling
6. **Location ingestion at scale** — 500K updates/sec, Redis GEO vs custom spatial index, connection multiplexing, dead reckoning for gaps
7. **ETA prediction** — graph-based Dijkstra + real-time traffic ML correction, why Google Maps API alone isn't enough
8. **Why not just PostgreSQL + PostGIS?** — write throughput limits at 500K loc/sec, read amplification for proximity queries

### Capacity Numbers (must be internally consistent)
- 20M trips/day = 231 trips/sec average
- 5M concurrent drivers sending GPS every 4 seconds = 1.25M location writes/sec to Redis
- Trip storage: 20M/day x 2KB = 40GB/day, 14.6TB/year
- Payment events: 20M/day (1:1 with trips)
- Redis GEO: 5M drivers x ~100 bytes = 500MB active
- Location history (Cassandra): 5M x 21,600 updates/day x 50 bytes = 5.4TB/day
- Kafka throughput: location-update topic = 1.25M msg/sec

---

## Phase 1: HTML Shell + Sections 1-4 (Requirements, Entities, API)
**Scope**: Create the complete HTML file structure with head, nav, sidebar, all 14 section `<div>` containers (sec-functional through sec-cheatsheet + print-cheat-sheet), and fully implement Sections 1-4 with content. Include all problem-specific CSS (copied from news-aggregator pattern, adapted for ride-sharing components).

**Files to create:**
- `problems/ride-sharing.html` — the complete HTML file (initial version with sections 1-4 populated, rest as stubs)

**Tasks:**
1. Create the HTML file with `<!DOCTYPE html>` through `</head>` including:
   - Title: "Ride Sharing (Uber) — System Design Guide"
   - Link to `../shared/style.css`
   - All problem-specific `<style>` block CSS: shell grid, sidebar, sections, walkthrough pills, narration cards, walk controls, walk arrow highlighting, print cheat sheet layout, Section 13 scoped styles (`#sec-cheatsheet .cs-*`)
2. Create the `<nav class="nav nav--guide">` with back button, brand showing "Ride Sharing (Uber)"
3. Create the complete `<aside>` sidebar with all 14 chapter buttons (functional through cheatsheet), matching the news-aggregator sidebar exactly but with "Ride Sharing (Uber)" as the name
4. Create all 14 `<div class="sec">` containers with correct IDs: `sec-functional`, `sec-nonfunctional`, `sec-entities`, `sec-api`, `sec-arch`, `sec-walkthrough`, `sec-deepdives`, `sec-caching`, `sec-async`, `sec-capacity`, `sec-security`, `sec-monitoring`, `sec-revision`, `sec-cheatsheet`
5. Create the hidden `<div id="print-cheat-sheet">` container (empty for now)
6. **Section 1 — Functional Requirements**: 7 features as `req-card` components:
   - Ride request (pickup/dropoff, ride type)
   - Real-time driver matching (geo-proximity + ETA)
   - Live location tracking (driver GPS every 3-4s)
   - Dynamic/surge pricing (supply-demand per H3 cell)
   - Trip lifecycle (state machine: request→match→pickup→in-progress→dropoff→payment→complete)
   - Payment processing (fare calc, tips, split payments)
   - Driver/rider rating (bidirectional post-trip)
   - Out-of-scope callout box
7. **Section 2 — Non-Functional Requirements**: stats cards + narrative for 6 constraints:
   - Latency: match p99 < 10s, location update p99 < 200ms
   - Scale: 20M rides/day, 5M concurrent drivers, 500K+ loc updates/sec
   - Availability: 99.99% (safety-critical — rider in car depends on system)
   - Consistency: strong for payments/trips, eventual for location
   - Durability: zero lost trip/payment records
   - Scalability: multi-region with geo-routing
   - Core architectural insight callout
8. **Section 3 — Core Entities**: 8 entities with `ent-block`, `ent-name`, `ent-story`, and `schema` blocks:
   - Rider, Driver, Vehicle, Trip, Location, Payment, SurgeZone, Rating
   - Database assignments as `db-grid` with 4 `db-card` blocks (PostgreSQL, Redis, Cassandra, Elasticsearch/DynamoDB)
9. **Section 4 — API Design**: REST endpoints grouped by domain (Ride, Trip, Location, Payment, Rating, Driver), deep dive on idempotent payment API with request/response shapes, cursor pagination for trip history
10. Add player blocks for sections 1-4 with correct IDs (`player-functional`, `pi-functional`, `ps-functional`, `pf-functional`, `tl-functional`, `sb-functional`, etc.)
11. Add placeholder `<div class="sec-ey">` + `<div class="sec-title">` + `<div class="sec-lead">` for sections 5-13 (stub content — will be filled in later phases)

**Test gate:**
- [ ] File opens in browser with no console errors
- [ ] Sidebar navigation works — clicking any section button shows the correct section
- [ ] Sections 1-4 display full content with correct styling (req-cards, stats, schemas, API rows)
- [ ] Mobile sidebar drawer works at 375px width (via guide-mobile.js)
- [ ] Player blocks render (dark bars with play/pause buttons) for sections 1-4

**Parallel**: no (this is the foundation)

---

## Phase 2: Architecture Diagram (Section 5) + Sequence Walkthrough (Section 5b)
**Scope**: Implement the architecture SVG diagram and the complete interactive sequence walkthrough with SVG, step pills, narration cards, walk controls, and failure paths.

**Files to modify:**
- `problems/ride-sharing.html` — populate sections 5 and 5b

**Tasks:**
1. **Section 5 — Architecture SVG** (viewBox="0 0 860 640"):
   - **Clients tier**: Rider App, Driver App (gray boxes)
   - **Edge tier**: CDN, API Gateway (gray/slate boxes)
   - **Services tier** (2 rows, blue boxes):
     - Row 1: Matching Service, Trip Service, Pricing Service, Location Service
     - Row 2: Payment Service, Notification Service, Rating Service
   - **Data tier**: PostgreSQL (green), Redis GEO (purple), Cassandra (green)
   - **Message Bus**: Apache Kafka (red, full-width) with topic labels: ride-requested, driver-matched, location-update, trip-completed, payment-processed
   - **Workers** (bottom): Surge Compute Worker, ETA Prediction Worker (amber, ML), Analytics Worker
   - **Connectors**: paths with fill="none", colored markers in `<defs>` (ah-blue, ah-red, ah-green, ah-gray, ah-purple)
   - **Legend**: colored squares with labels
   - Callout explaining the single-tier service design
2. **Section 5b — Sequence Walkthrough** ("Rider requests a ride in a surge zone during rush hour"):
   - **Sequence SVG** (viewBox="0 0 960 620") with 9 participants:
     - Rider App, API Gateway, Trip Service, Pricing Service, Matching Service, Redis GEO, Driver App, Kafka, Payment Service
     - Dashed lifelines, labeled boxes at top
   - **10 interactive steps** as `walk-arrow` groups with step badges:
     1. Rider App → API Gateway: POST /rides (ride request)
     2. API Gateway → Trip Service: auth + rate limit + forward
     3. Trip Service → Pricing Service: get fare estimate + surge multiplier
     4. Pricing Service → Redis: check surge zone (H3 cell lookup)
     5. Trip Service → Matching Service: find drivers (sync call, fast path)
     6. Matching Service → Redis GEO: GEORADIUS query for nearby available drivers
     7. Matching Service → Driver App: push ride offer (returns 200 to rider immediately here)
     8. Driver App → Kafka: driver-accepted event (async path begins)
     9. Kafka → Payment Service: pre-authorize payment hold
     10. Kafka → Rider App: real-time confirmation via WebSocket
   - **Step pills** (`.step-pills`): 10 numbered circles, clickable, with active/visited states
   - **Walk controls**: Prev / Next / Autoplay buttons
   - **10 narration cards** (`.narr-card`): eyebrow, serif title, 2-4 sentence WHY explanation, optional code blocks, optional interview tip callouts
   - **Failure paths** panel: 3 `.fail` blocks:
     - No drivers available within radius → expand radius, then queue with ETA
     - Driver accepts but then cancels → re-dispatch to next-best driver, rider penalty flag
     - Payment pre-auth fails → graceful degradation: proceed with trip, charge post-ride
   - Timing annotations on the SVG (latency hints)
3. Add player blocks for sections 5 and 5b (section 5 gets standard player; 5b uses per-step audio via walkthrough scripts — no standard player)

**Test gate:**
- [ ] Architecture SVG renders correctly, all boxes/arrows visible, viewBox="0 0 860 640"
- [ ] No negative x values in SVG
- [ ] All connectors have fill="none"
- [ ] Sequence SVG renders with all 10 steps visible
- [ ] Clicking step pills highlights the corresponding arrow and shows the narration card
- [ ] Prev/Next buttons navigate between steps
- [ ] Autoplay cycles through steps every 6 seconds
- [ ] Failure paths display below the walkthrough
- [ ] All SVG marker IDs are unique (no conflicts)

**Parallel**: no (depends on Phase 1 for the HTML shell)

---

## Phase 3: Deep Dives (Section 6) + Caching (Section 7) + Async Pipeline (Section 8)
**Scope**: Implement the three most content-heavy backend sections — deep dives with accordion stories, caching strategy table, and Kafka pipeline.

**Files to modify:**
- `problems/ride-sharing.html` — populate sections 6, 7, 8

**Tasks:**
1. **Section 6 — Deep Dives** (8 accordion `.dive` blocks + tradeoffs table):
   - **Dive 1: Geo-spatial matching with H3 hexagons** (tag: SCALING)
     - Scene: naive lat/lon bounding box misses drivers near boundaries
     - Why breaks: square grid cells have variable area at different latitudes, edge effects miss drivers
     - Fix: H3 hexagonal grid — uniform area, 6 neighbors always equidistant, resolution 9 (~175m) for matching
     - Code: H3 cell lookup + k-ring neighbor search
     - Why not GeoHash: prefix-based discontinuities at cell boundaries
   - **Dive 2: Surge pricing algorithm** (tag: PERFORMANCE)
     - Scene: Friday 5pm, downtown — 200 riders, 30 drivers
     - Fix: supply/demand ratio per H3 cell, smoothed across neighbors, multiplier = max(1.0, demand/supply × 1.5)
     - Anti-gaming: surge based on request origin cell, not current position; can't cheat by moving 100m
     - 30-second computation window, Redis cache with 60s TTL
   - **Dive 3: Driver dispatch — nearest vs ETA-optimized vs batch** (tag: CONCURRENCY)
     - Scene: nearest driver is 5 min away but stuck in traffic; farther driver has 3 min ETA
     - Fix: ETA-optimized dispatch considering real-time traffic, not just distance
     - Advanced: batch matching with Hungarian algorithm for multi-rider assignment (every 5s window)
     - Code: simplified dispatch scoring function
   - **Dive 4: Trip state machine** (tag: RECOVERY)
     - Scene: driver crashes app mid-trip, payment fails after dropoff
     - 8 states: REQUESTED → MATCHED → DRIVER_EN_ROUTE → ARRIVED → IN_PROGRESS → COMPLETED → PAYMENT_PROCESSING → DONE
     - Distributed state in PostgreSQL + Redis (hot state for active trips)
     - Timeout transitions: 30s no driver-accept → re-dispatch, 5min no pickup → auto-cancel
     - Code: state transition table with guards
   - **Dive 5: Payment saga** (tag: DATABASE)
     - Scene: ride ends, payment fails — can't roll back a physical trip
     - Fix: saga pattern — hold → ride → capture → tip → settle
     - Idempotency keys on every charge (UUID per trip phase)
     - Split payments: coordinator service holds multiple pre-auths
     - Refund: reverse saga with compensation events
     - Code: saga step definitions with compensating actions
   - **Dive 6: Location ingestion at 1.25M writes/sec** (tag: SCALING)
     - Scene: 5M drivers, GPS every 4 seconds = 1.25M writes/sec
     - Why MySQL breaks: write amplification from B-tree updates, lock contention on spatial index
     - Fix: Redis GEO (GEOADD) for hot data, Cassandra for cold history
     - Connection multiplexing: drivers connect via WebSocket, gateway batches updates
     - Dead reckoning for GPS gaps
   - **Dive 7: ETA prediction** (tag: PERFORMANCE)
     - Scene: Google Maps says 15 min, actual is 25 min because of live event traffic
     - Fix: base graph routing (Dijkstra/A*) + ML correction from historical trip data
     - Real-time traffic from driver GPS streams (speed on road segments)
     - Feedback loop: actual trip duration trains the model
   - **Dive 8: Why not just PostgreSQL + PostGIS?** (tag: DATABASE)
     - At 1.25M spatial writes/sec, PostGIS collapses — GiST index rebuild is O(n log n)
     - Read amplification: GEORADIUS on Redis is O(N+log(N)) vs PostGIS O(log N) but with much higher constant
     - Redis GEO is in-memory, sub-millisecond; PostGIS is disk-bound, 5-50ms
     - Tradeoff: Redis lacks persistence guarantees — use PostGIS for trip records, Redis for live location
   - **Tradeoffs table** (`.tt`): 6-8 rows covering all major decisions
2. **Section 7 — Caching Strategy** (table + invalidation narrative):
   - Cache key table (`.tt`): 6+ keys
     - `driver:loc:{driver_id}` — Redis GEO, no TTL (overwritten every 4s), GEOADD
     - `surge:{h3_cell}` — Hash, 60s TTL, Surge Worker, on-miss: compute from recent data
     - `trip:{trip_id}:state` — Hash, 30min TTL, Trip Service (write-through), on-miss: query PostgreSQL
     - `driver:{id}:available` — Bitmap, no TTL (toggled), Matching Service
     - `eta:{origin_h3}:{dest_h3}` — String, 5min TTL, ETA Service, on-miss: compute route
     - `rider:{id}:session` — Hash, 1hr TTL, API Gateway, on-miss: query PostgreSQL
   - Invalidation strategies narrative
   - Cache-aside vs write-through decision callout
3. **Section 8 — Async Pipeline** (Kafka topics table + partition key rationale + crash recovery):
   - 5 Kafka topics in `.tt` table:
     - `ride-requested`: Trip Service, rider_id, Matching CG + Analytics CG
     - `driver-matched`: Matching Service, trip_id, Trip CG + Notification CG
     - `location-update`: Location Service, driver_id, ETA CG + Surge CG + Analytics CG
     - `trip-completed`: Trip Service, trip_id, Payment CG + Rating CG + Analytics CG
     - `payment-processed`: Payment Service, trip_id, Trip CG (state update) + Notification CG
   - Why these partition keys (narrative)
   - Crash recovery: offset commit + idempotent writes (code block)
   - Why Kafka callout
4. Add player blocks for sections 6, 7, 8

**Test gate:**
- [ ] All 8 deep dive accordions expand/collapse correctly (click `.dive-head` toggles parent `.dive` open class)
- [ ] Tradeoffs table renders with proper styling
- [ ] Code blocks inside deep dives display with syntax coloring
- [ ] Caching table shows all 6+ cache keys
- [ ] Async table shows all 5 Kafka topics
- [ ] No console errors

**Parallel**: no (depends on Phase 1 shell)

---

## Phase 4: Capacity (Section 9) + Security (Section 10) + Monitoring (Section 11)
**Scope**: Implement the three operational sections with consistent arithmetic, security model, and SLO framework.

**Files to modify:**
- `problems/ride-sharing.html` — populate sections 9, 10, 11

**Tasks:**
1. **Section 9 — Capacity Estimation** (all arithmetic shown explicitly):
   - **Storage** (`.code` blocks):
     - Trips (PostgreSQL): 20M/day x 2KB = 40GB/day, x3 replication = 120GB/day, x365 = 43.8TB/year
     - Location history (Cassandra): 5M drivers x 21,600 updates/day (1 per 4s) x 50B = 5.4TB/day, x3 = 16.2TB/day, 90-day retention = 1.46PB
     - Payments (PostgreSQL): 20M/day x 1KB = 20GB/day
     - Riders + Drivers (PostgreSQL): 100M riders x 1KB + 10M drivers x 2KB = 120GB (static)
     - Ratings: 20M/day x 200B = 4GB/day
   - **Cache Memory (Redis)** (`.code` blocks):
     - Driver locations (GEO): 5M x 100B = 500MB
     - Active trip state: 500K concurrent trips x 500B = 250MB
     - Surge zones: 1M H3 cells x 50B = 50MB
     - ETA cache: 10M popular routes x 100B = 1GB
     - Driver availability bitmap: 5M bits = ~625KB
     - **Total: ~2GB active, ~6GB with replicas**
   - **Bandwidth** (`.code` blocks):
     - Inbound: 1.25M location updates/sec x 100B = 125MB/s
     - Outbound: rider app location polling (500K active riders x 1 update/2s x 200B) = 50MB/s
   - **QPS** (`.stats` cards):
     - 1.25M location writes/sec (to Redis)
     - 231 trip creates/sec (average), burst 2K/sec
     - 20K ride requests/min (peak hours)
     - 500K WebSocket connections (active riders watching driver location)
2. **Section 10 — Security & Auth**:
   - Authentication: OAuth 2.0 + JWT for riders (1hr access, 30-day refresh); driver identity verification (license, photo match)
   - Rate limits table (`.tt`): ride request (5/min per rider), location update (1/3s per driver), payment (10/min per rider), rating (1/trip)
   - PCI-DSS: tokenized card storage, no raw card numbers in system, payment processed via Stripe/Adyen
   - Geo-fencing: drivers must be within licensed region; riders can only request in service areas
   - Transport: TLS 1.3, certificate pinning mobile, HSTS
   - Data protection: PII encrypted at rest (AES-256-GCM), GDPR deletion within 72hr
3. **Section 11 — Monitoring**:
   - SLOs table (`.tt`): match time (p50 <3s, p95 <8s, p99 <10s), location freshness (p99 <200ms), payment success (>99.5%), ETA accuracy (within 20% of actual)
   - Key metrics per service (narrative)
   - Alert thresholds table (`.tt`): CRITICAL vs WARNING
   - Distributed tracing: trace_id per trip, follows from request → match → location → payment
   - Key metric callout: "match time is the heartbeat"
4. Add player blocks for sections 9, 10, 11

**Test gate:**
- [ ] Capacity numbers are internally consistent (e.g., 5M drivers x 1 update/4s = 1.25M/sec used consistently)
- [ ] Storage calculations match: daily × retention = total
- [ ] Stats cards render with correct numbers
- [ ] Security rate limits table displays properly
- [ ] SLO table has all required columns (p50/p95/p99/SLO)
- [ ] All numbers from capacity section reappear consistently in monitoring SLOs

**Parallel**: yes (independent of Phase 3 content, only needs Phase 1 shell)

---

## Phase 5: Revision (Section 12) + Cheat Sheet (Section 13) + Print PDF + Audio Scripts
**Scope**: Complete the revision section with flashcards and reference grids, the visible Section 13 cheat sheet, the hidden print layout, and all 14 audio scripts.

**Files to modify:**
- `problems/ride-sharing.html` — populate sections 12, 13, print region, and SCRIPTS object

**Tasks:**
1. **Section 12 — Revision Notes**:
   - One-sentence summary callout
   - **9 flashcards** (`.flashcard-grid` with `.flashcard` 3D flip cards):
     1. How do you match riders to drivers efficiently? (H3 + Redis GEO + ETA-optimized dispatch)
     2. How does surge pricing work? (supply/demand per H3 cell, 30s window, anti-gaming)
     3. How do you handle 1.25M location updates/sec? (Redis GEO, WebSocket batching, Cassandra cold storage)
     4. What's the trip state machine? (8 states, timeout transitions, distributed state in PG + Redis)
     5. How do you handle payment failure after a completed trip? (saga pattern, hold → capture, compensation events)
     6. Why H3 hexagons instead of GeoHash? (uniform area, no boundary discontinuities, 6 equidistant neighbors)
     7. How do you predict accurate ETAs? (graph routing + ML correction from historical GPS data)
     8. Why Redis GEO instead of PostGIS? (1.25M writes/sec in-memory vs disk-bound B-tree)
     9. How do you handle driver cancellation mid-trip? (state machine timeout, auto re-dispatch, driver penalty)
   - **4 reference grids** (`.rev-grid` with `.rev-card`):
     - Databases: PostgreSQL → Rider/Driver/Vehicle/Payment; Redis → Location/SurgeZone; Cassandra → Trip/Rating/Location history
     - Cache keys: 6 entries with TTLs
     - Scale numbers: 20M rides/day, 1.25M loc writes/sec, 5M concurrent drivers, etc.
     - Kafka topics: 5 topics with partition keys
   - **Write path timeline** (`.timeline`): ride request → surge check → match → driver accept → payment hold → trip start → trip end → payment capture → rating
   - **Read path timeline** (`.timeline`): rider opens app → CDN → API Gateway → Redis GEO (nearby drivers) → surge cache → display map with drivers + surge
   - CTA button to cheat sheet section
2. **Section 13 — Quick Revision (visible)**:
   - Player block with `id="player-cheatsheet"` and all required sub-element IDs
   - **Functional/NFR two-column grid** (`.cs-sheet-top`): left = ordered list of 7 features, right = NFR `table.tt`
   - **Key numbers box** (`.cs-keybox` + `.cs-keygrid`): 9 cells with mono numbers + labels
   - **Entities → Database table** (`.tt`, not `.rev-list` with arrows): Entity | Primary DB | Why
   - **Architecture SVG** (duplicate of Section 5 but with **prefixed marker IDs**: `cs2-ah-blue` etc.) in overflow-x:auto wrapper
   - **Interview Q&A** (`.dive` accordions, 8-10 questions): same accToggle pattern as deep dives
   - **PDF CTA** (`.callout cb-blue` + Download PDF button calling `downloadCheatSheet()`)
3. **Print cheat sheet** (`#print-cheat-sheet`):
   - `.cs-print-root` container with header, 3-column grid, footer
   - **Col 1**: Functional list (numbered) + NFR table + Entities → DB + Key numbers table
   - **Col 2**: Architecture SVG (print-prefixed markers: `p-ah-blue` etc.), simplified for print
   - **Col 3**: API summary + Interview Q&A (abbreviated)
   - Page 2 (`.cs-print-page2`): Full interview Q&A in 3-column layout
   - Footer with timestamp span `#cs-print-date`
   - Print CSS: `@media print { body.printing-cheatsheet ... }` with `@page { size: A4 landscape; margin: 0.3in; }`
4. **Audio Scripts** — the complete `SCRIPTS` object with all 14 keys:
   - `functional`: ~500 words, conversational, opens with taxi-rank analogy
   - `nonfunctional`: ~550 words, each constraint forces a design decision
   - `entities`: ~500 words, the 8 nouns of the system
   - `api`: ~500 words, WebSocket for location, idempotent payments
   - `arch`: ~500 words, layered architecture walkthrough
   - `walkthrough`: object with `intro`, `steps` (1-10), `outro` — per-step segments, 30-60 words each
   - `deepdives`: ~800 words (complex section), hitting the highlights of all 8 dives
   - `caching`: ~500 words, driver location as the dominant cache
   - `async`: ~500 words, Kafka as the nervous system
   - `capacity`: ~700 words (complex), walking through the arithmetic
   - `security`: ~500 words, PCI-DSS and geo-fencing
   - `monitoring`: ~500 words, match time as the heartbeat metric
   - `revision`: ~400 words, one-minute recap
   - `cheatsheet`: ~500 words, how to use the cheat sheet in interview prep
5. **JavaScript section** (after SCRIPTS):
   - `window.SCRIPTS = SCRIPTS; window.IDS = IDS;`
   - `AudioPlayer.init(IDS);`
   - Walkthrough interaction functions: `goWalkStep(n)`, `walkPrev()`, `walkNext()`, `walkAutoplay()`
   - `downloadCheatSheet()` with `afterprint` cleanup and `requestAnimationFrame`
   - `flipCard(el)` for flashcards
   - Progress restore IIFE
6. Add `</main></div>` closing tags, shared script includes

**Test gate:**
- [ ] All 9 flashcards flip correctly (3D rotation)
- [ ] 4 reference grids display with correct data
- [ ] Write/read path timelines render with dots and labels
- [ ] Section 13 visible layout matches news-aggregator pattern (two-column grid, key numbers box, entity table, arch SVG, dive accordions)
- [ ] Section 13 arch SVG markers don't conflict with Section 5 (prefixed `cs2-*`)
- [ ] Print PDF: clicking "Download PDF" triggers print dialog; print preview shows landscape layout
- [ ] Print PDF: monochrome-safe, fits on 1-2 pages (documented if 2)
- [ ] All 14 SCRIPTS entries are present and are conversational prose (no bullet points)
- [ ] `SCRIPTS.walkthrough` has `intro`, `steps` (1-10), and `outro` keys
- [ ] Audio plays on click for any section (Web Speech API)

**Parallel**: no (depends on all previous phases for content to reference)

---

## Phase 6: Final Polish + problems.js Update
**Scope**: Update the problems registry, cross-check quality checklist, fix any issues.

**Files to modify:**
- `data/problems.js` — change ride-sharing status from `in-progress` to `complete`
- `problems/ride-sharing.html` — any fixes found during QA

**Tasks:**
1. Update `data/problems.js`: change `status: "in-progress"` to `status: "complete"` for the ride-sharing entry
2. Run through the full CLAUDE.md quality checklist:
   - All 13+1 sections present with correct IDs
   - Sidebar includes Section 13 (cheatsheet) and IDS includes 'cheatsheet'
   - Section 13 on-screen: functional/NFR layout, compact key numbers, `table.tt` for entities (not `rev-list` + arrows), arch SVG with distinct marker IDs
   - Print cheat sheet present with all 5 panels
   - Audio SCRIPTS for all 14 sections including cheatsheet
   - Architecture SVG readable at 860px, color-coded
   - Sequence walkthrough SVG interactive with step pills
   - 8 deep dives with story structure
   - 9 flashcards
   - Capacity numbers internally consistent
   - No console errors
   - Mobile sidebar works at 375px
   - Progress tracking (switching sections saves state)
   - PDF fits on landscape page(s), monochrome-safe
   - No product UI, no booking forms
3. Verify `accToggle` toggles parent `.dive` (not `el.classList.toggle` then `nextElementSibling`) — must match news-aggregator pattern: `el.parentElement.classList.toggle('open')`
4. Verify all player element IDs follow the pattern: `player-{id}`, `pi-{id}`, `ps-{id}`, `pf-{id}`, `tl-{id}`, `sb-{id}`
5. Verify `window.SCRIPTS = SCRIPTS` is set after the SCRIPTS object (const doesn't attach to window)

**Test gate:**
- [ ] `data/problems.js` shows ride-sharing as `status: "complete"`
- [ ] Opening `index.html` shows ride-sharing card with "Complete" badge
- [ ] Clicking the card navigates to `problems/ride-sharing.html`
- [ ] Full walkthrough of all 14 sections works without console errors
- [ ] Audio plays for at least 3 different sections
- [ ] Print PDF generates correctly

**Parallel**: no (final QA pass)

---

## Files Summary
**Create:**
- `problems/ride-sharing.html` — complete ~2,500 line system design study guide
- `docs/ride-sharing-plan.md` — this plan file

**Modify:**
- `data/problems.js` — change ride-sharing status to `complete`

## Estimated Size
The final HTML file should be approximately 2,400-2,600 lines (comparable to news-aggregator.html at 2,447 lines). Each phase produces roughly:
- Phase 1: ~700 lines (shell + 4 sections)
- Phase 2: ~500 lines (architecture + walkthrough SVGs + narration cards)
- Phase 3: ~500 lines (deep dives + caching + async)
- Phase 4: ~250 lines (capacity + security + monitoring)
- Phase 5: ~500 lines (revision + cheatsheet + print + scripts)
- Phase 6: ~0 new lines (polish + fixes)

## Risks
- **SVG complexity**: The architecture and sequence diagrams require precise coordinate math. Mitigation: follow the exact coordinate patterns from news-aggregator.html, adjusting only box labels and positions.
- **Capacity number consistency**: Numbers must be internally consistent across sections 2, 9, 11, 12, and 13. Mitigation: define all numbers upfront in this plan and cross-reference during implementation.
- **Audio script length**: Scripts must be 400-700 words (up to 900 for complex). Mitigation: write scripts last so they summarize finalized content.
- **Print PDF fitting**: Ride-sharing has 8 entities and 8 deep dives — more content than news-aggregator. Mitigation: use the 2-page documented variant if single page is too cramped.
- **Marker ID conflicts**: Section 5 and Section 13 SVGs both exist in the DOM simultaneously. Mitigation: use `ah-*` prefix for Section 5, `cs2-ah-*` for Section 13, `p-ah-*` for print, and `wa-*` for walkthrough.
