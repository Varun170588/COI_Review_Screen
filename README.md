# COI Review App — Certificate of Insurance Workflow

A web-based prototype for reviewing **Certificates of Insurance (COI)** in an
insurance-compliance workflow. Reviewers triage incoming COI documents from a
queue, claim one, validate its extracted data against the source PDF on a
side-by-side review screen, and approve or reject it — with the outcome recorded
in a per-insured history log.

> Built as an MVP for **ACORD 25 (Certificate of Liability Insurance)**. The
> review screen is **form-type aware** (`FORM_CONFIG` registry) so additional
> forms (ACORD 24, ACORD 126, Canadian COIs) can be added later without
> re-architecting.

---

## Purpose

Insurance teams receive COI documents (PDFs) that must be checked for compliance
— correct insured, valid producer, sufficient coverage limits, required
additional-insured wording, and unexpired policies. Today this is manual and
slow.

This app demonstrates an **AI-assisted review experience**:

- Each document can carry an **extracted-data JSON** (simulating OCR/AI output).
- The review screen **auto-fills** the compliance form from that JSON and
  **color-codes every field by confidence** (green ≥ 95%, yellow 80–94%,
  red < 80%) so reviewers focus on low-confidence values.
- The **original PDF is shown beside the form** (thumbnail rail + main viewer)
  so the reviewer can verify extracted values against the source.

It is a **front-end-only prototype** — all data is in-memory sample data. There
is no backend, database, or authentication.

---

## Workflow Summary

```
┌──────────────┐   Claim    ┌────────────────────┐  Approve / Reject  ┌───────────┐
│ Review Queue │ ─────────► │ Compliance Review  │ ─────────────────► │  History  │
│  (triage)    │            │  (Review Screen)   │                    │  (record) │
└──────────────┘            └────────────────────┘                    └───────────┘
       ▲                              │                                     │
       └──────────── Back / Reject ───┴──────────── Back ───────────────────┘
```

1. **Review Queue** — Reviewer filters/triages pending COI documents and clicks
   **Claim** on one.
2. **Compliance Review (Review Screen)** — The claimed document opens with the
   source PDF on the left and the auto-filled, confidence-highlighted compliance
   form on the right. The reviewer validates the data.
3. **Approve / Reject**
   - **Approve** → document status becomes *Approved* and the reviewer is taken
     to **History**, where a new "Approved COI Review" entry appears.
   - **Reject** → document returns to the queue as *Pending Review* / unassigned.
4. **History** — Shows the insured's prior correspondence plus the newly recorded
   review outcome. **Back** returns to the queue.

> ⚠️ This business workflow (Queue → Claim → Review → Approve/Reject → History)
> is the core of the application and is intentionally kept unchanged.

---

## Screen Descriptions

### 1. Review Queue (`src/components/ReviewQueue.js`)
The landing screen — a filterable grid of incoming COI documents.

- **Filters:** Client Name, Queue/Status, Date Received range, JSON (Exist / Not Exist).
- **Columns:** Document ID, Document Name, AI Confidence, Compliance, JSON,
  Assigned, Status, Action, Assignee.
- **Actions:** Claim / Unclaim a document, assign a reviewer, multi-select rows.
- Live counts; filters apply instantly (no Apply button).

### 2. Compliance Review / "Review Screen" (`src/components/ComplianceReview.js`)
The main workspace, split into two panels.

- **Left — Document viewer:** when the document has a real PDF (`pdfUrl`), it
  renders a **thumbnail rail (~20%) + main PDF viewer (~80%)** using the
  browser's native PDF embed. Documents without a PDF fall back to a
  data-driven ACORD 25 rendering built from the extracted JSON.
- **Right — Compliance form:** a dense, collapsible accordion (OdsPro-style):
  *Insured Details, Cert Details, Companies, Wording,* and coverage sections
  *General / Auto / Workers Comp / Excess Liability.* Fields auto-fill from
  `extractedData` and are highlighted by confidence. Coverage limits are inline;
  optional endorsement checkboxes live in collapsible "Additional Coverages"
  menus.
- **Actions:** Approve, Reject, Back; collapse/expand all sections.

### 3. History (`src/components/HistoryScreen.js`)
A classic record-log view for the insured.

- Insured information card, "Search History" filter bar, and a grid of past
  correspondence. The most recent **Approved COI Review** row is badged **NEW**.
- **Back** returns to the Review Queue.

---

## Tech Stack

| Layer            | Choice                                             |
|------------------|----------------------------------------------------|
| UI library       | React 18 (`react`, `react-dom` ^18.2)              |
| Tooling / build  | Create React App (`react-scripts` 5.0.1, Webpack)  |
| Styling          | Inline style objects (no CSS framework)            |
| Global CSS       | `src/index.css` (resets, scrollbars, base font)    |
| Fonts            | Google Fonts — Inter (loaded via CDN in `index.html`) |
| PDF rendering    | Browser-native `<embed>` (no PDF.js dependency)    |
| Routing          | **State-based** screen switching (no react-router) |
| Backend / DB     | **None** — in-memory sample data only              |
| State management | React `useState` + props/callbacks (no Redux/Context) |

---

## Installation

**Prerequisites:** Node.js 16+ and npm.

```bash
# from the project root
npm install
```

This installs React and `react-scripts` as declared in `package.json`.

---

## Run Locally

```bash
npm start
```

- Starts the CRA dev server on **http://localhost:3000**.
- Hot-reloads on source changes.

---

## Build (Production)

```bash
npm run build
```

- Produces an optimized, minified static bundle in **`build/`**.
- Current size: ~66 kB gzipped JS + ~0.3 kB CSS.
- The `build/` folder is fully static and can be served by any web server.

Preview the production build locally:

```bash
npx serve -s build
```

---

## Deployment

The app is a **fully static, client-side SPA** — deploy the `build/` folder to
any static host. Because navigation is state-based (not URL-routed), **no SPA
redirect/rewrite rules are required**.

**Option A — Netlify**
```bash
npm run build
npx netlify deploy --prod --dir=build
# (first run: `npx netlify login` to authenticate)
```
Or drag-and-drop the `build/` folder onto https://app.netlify.com/drop.

**Option B — Vercel**
```bash
npm run build
npx vercel --prod        # framework preset: Create React App
# (first run: `npx vercel login` to authenticate)
```

**Option C — Any static host**
Upload the contents of `build/` to S3 + CloudFront, Azure Static Web Apps,
GitHub Pages, or an Nginx/Apache root.

> **Note:** generating a *public* deployed URL requires authenticating with the
> hosting provider (an interactive, account-specific login). The build artifact
> in `build/` is ready to deploy the moment you log in.

---

## Project Architecture

### Pages / Screens (state-driven, switched in `App.js`)
| `currentScreen` value | Component            | Role                        |
|-----------------------|----------------------|-----------------------------|
| `queue`               | `ReviewQueue`        | Document triage grid        |
| `review`              | `ComplianceReview`   | Side-by-side review screen  |
| `history`             | `HistoryScreen`      | Per-insured outcome log     |

`App.js` also renders the persistent **top bar** and a **left sidebar** that can
minimize to an icon rail for more screen space.

### Components
```
App                       // shell: top bar, sidebar, screen router, global state
├── ReviewQueue           // queue grid, filters, claim/assign actions
├── ComplianceReview      // PDF viewer + compliance form (approve/reject)
│   ├── SectionCollapsible // accordion section wrapper
│   ├── SectionTitle       // sub-section heading
│   ├── FI / FS / CB       // reusable Field Input / Field Select / Checkbox
│   └── CovHeader/CovTopRow // coverage-section building blocks
└── HistoryScreen         // insured info card + history grid
```

### Data Models
**Document** (array `INITIAL_DOCUMENTS` in `App.js`):
```js
{
  id, insured, documentName, formType,        // identity
  businessUnit, type, aiConfidence, compliance,
  assigned, status, timeInQueue, action, assignee,
  hasJson,                                     // does extracted JSON exist?
  pdfUrl,                                       // optional: real PDF in /public
  extractedData                                 // optional: see below
}
```

**Extracted data** (simulated AI/OCR output that drives auto-fill):
```js
{
  formType: 'ACORD_25',
  formVersion: '2016/03',
  fields: {
    insuredName: { value: 'OSBT Services LLC', confidence: 96 },
    glPolicy:    { value: 'ZLP 41N04039',       confidence: 97 },
    // ...one entry per ACORD field, each with value + confidence
  }
}
```

**Form-type registry** (`FORM_CONFIG` in `ComplianceReview.js`) — maps a
`formType` key to its label/description/version, making the review screen
extensible to future COI forms.

### State Management
- **No external state library.** Plain React `useState`, data flows down via
  props and up via callbacks.
- **`App.js` (source of truth):** `currentScreen`, `documents`, `selectedDoc`,
  `sidebarCollapsed`. Handlers: `handleClaim`, `handleUnclaim`, `handleApprove`,
  `handleReject`, `handleAssign`.
- **`ReviewQueue`:** local `filters`, `selectedIds`, `rowAssignees`.
- **`ComplianceReview`:** `openSections`, `openAdditional`, `docVisible`, and
  `formData` (initialized from the document's `extractedData`).

### Reusable Modules / Helpers
| Name              | Location            | Purpose                                          |
|-------------------|---------------------|--------------------------------------------------|
| `FI`, `FS`, `CB`  | ComplianceReview.js | Field Input / Select / Checkbox primitives       |
| `SectionCollapsible`, `SectionTitle` | ComplianceReview.js | Accordion + heading primitives |
| `CovHeader`, `CovTopRow` | ComplianceReview.js | Coverage-section layout blocks          |
| `pf(field, fallback)` | ComplianceReview.js | Reads extracted value or falls back         |
| `confStyle(field)`| ComplianceReview.js | Confidence → background color mapping             |
| `CONF`            | ComplianceReview.js | Per-field confidence derived from `extractedData` |

---

## Folder Structure

```
New Review screen/
├── public/
│   ├── index.html          # HTML shell (loads Inter font, #root mount)
│   └── 70113242.pdf        # sample ACORD 25 certificate (served to PDF viewer)
├── src/
│   ├── index.js            # React entry point (mounts <App/>)
│   ├── index.css           # global resets / base styles
│   ├── App.js              # app shell, screen routing, sample data, state
│   └── components/
│       ├── ReviewQueue.js      # Screen 1 — queue grid
│       ├── ComplianceReview.js # Screen 2 — review screen
│       └── HistoryScreen.js    # Screen 3 — history log
├── sample-data/
│   ├── 70113242.json       # raw extracted JSON behind the OSBT sample doc
│   └── 70113242.pdf        # copy of the sample certificate (reference)
├── .claude/
│   └── launch.json         # local dev-server launch config (port 3000)
├── package.json
├── package-lock.json
└── README.md
```

---

## Environment Variables

**None.** This application uses no environment variables, secrets, API keys, or
`.env` files. It is fully client-side with in-memory sample data.

---

## Sample Data

The headline demo document (`70113242`, *OSBT Services LLC / JMS Insurance
Agency*) is driven by a real-world ACORD 25 certificate and its extracted JSON:

- `public/70113242.pdf` — the certificate shown in the review screen's PDF viewer.
- `sample-data/70113242.json` — the raw extracted JSON. Its uppercase keys
  (e.g. `GL_EA_OCCURRENCE_AMT`, `INSURED_NAME1`) are mapped to the form's
  camelCase fields (`glEo`, `insuredName`) inside `App.js`.

Additional sample documents (Apex Roofing, Anchor Marine, etc.) are defined
in-line in `INITIAL_DOCUMENTS` to populate the queue.
