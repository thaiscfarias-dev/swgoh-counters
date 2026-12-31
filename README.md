# SWGOH Counter Intel

A fan-made reference application for exploring squad counters in **Star Wars: Galaxy of Heroes (SWGOH)**.

The project is designed to make counter research faster: search for a character, find every registered squad that uses that character, and inspect the attacking squads categorized against a selected defensive squad.

The interface is in English and uses a tactical visual identity inspired by the charcoal, grey, red, and white palette of **Star Wars: The Bad Batch**.

> **Project status:** The frontend and its initial data model are implemented. The current records are illustrative preview data. Authentication, persistent storage, API integration, and AWS deployment are planned implementation stages and are not yet active.

## Product scope

- Search defensive squads by any character in the squad, not only the leader.
- Filter counters by **Grand Arena Championship (GAC)** and **Territory Wars (TW)**.
- Filter squads by **3v3** and **5v5** format.
- Display squad members in their original positions, with the leader in the first slot.
- Classify matchups as **Recommended** or **Avoid**.
- Maintain a searchable character and ship catalog for the administration workflow.
- Keep public counter research read-only; administrative changes will be restricted to an authenticated administrator.

This is a counter reference, not a battle tracker. It does not calculate win probabilities or record battle outcomes.

## Technology stack

### Implemented in the current frontend

| Technology | Purpose |
| --- | --- |
| React 18 | Component-based user interface |
| TypeScript | Typed domain models and application code |
| Vite | Development server and frontend build |
| CSS | Responsive interface and visual system |
| lucide-react | Interface icons |
| Browser Local Storage | Temporary client-side squad access counts |

### Planned AWS architecture

The target deployment is serverless and uses managed AWS services. No virtual machines or always-on application servers are planned.

| Layer | Planned service | Responsibility |
| --- | --- | --- |
| Static frontend | Amazon S3 | Store the production build in a private bucket |
| Content delivery | Amazon CloudFront | HTTPS delivery and caching, using Origin Access Control to reach the private S3 bucket |
| Authentication | Amazon Cognito User Pools (Lite) | Administrator sign-in and token issuance |
| API | Amazon API Gateway HTTP API | Expose application endpoints |
| Compute | AWS Lambda (Python) | Execute API business logic on demand |
| Database | Amazon DynamoDB | Persist catalog, teams, and counter records |
| Source control and CI/CD | GitHub + GitHub Actions | Version control, validation, and automated deployment |
| Infrastructure as Code | AWS SAM or Terraform (to be selected) | Reproducible infrastructure definitions |

**Security boundary:** the frontend will never contain an administrator password, AWS credentials, or other secrets. The browser will authenticate with Cognito and send its access token to the API. The backend will validate authorization before allowing administrative writes. The S3 origin will remain private.

**Cost approach:** prioritize services with always-free allowances or applicable free usage, use on-demand/serverless configurations, avoid NAT Gateways, EC2, RDS, load balancers, provisioned database capacity, and unnecessary paid monitoring features. Free allowances and eligibility vary by service, account age, Region, and AWS Free Tier plan. They are not a spending cap. Budgets, billing alerts, usage monitoring, and conservative service settings will be configured before production deployment. The project will not assume that a service is free simply because it is serverless.

## Repository structure

```text
swgoh-counters/
├── public/
│   └── images/
│       └── icons/             # Local character and ship portrait assets
├── src/
│   ├── components/
│   │   ├── CharacterTooltip.tsx  # Shared character information tooltip
│   │   └── UnitImage.tsx         # Shared image component with fallback
│   ├── AdminPanel.tsx         # Admin catalog, team, and counter interface
│   ├── App.tsx                # Public search and counter experience
│   ├── catalog.ts             # Character and ship catalog data
│   ├── data.ts                # Initial team and counter records
│   ├── main.tsx               # React application entry point
│   ├── styles.css             # Application and responsive styles
│   ├── types.ts               # Shared domain types
│   └── utils.ts               # Search normalization and shared helpers
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

## Application design

### Separation of concerns

- **Catalog:** `src/catalog.ts` contains the character and ship catalogs, including stable IDs and portrait paths.
- **Application data:** `src/data.ts` contains the initial team and counter records, separately from presentation code.
- **Domain types:** `src/types.ts` defines the shared TypeScript contracts for characters, ships, teams, and counters.
- **Public interface:** `src/App.tsx` handles search, filters, squad selection, and counter presentation.
- **Administration interface:** `src/AdminPanel.tsx` provides the current management UI for catalog entries, teams, and counters.
- **Reusable components:** `UnitImage` centralizes portrait rendering and fallback behavior; `CharacterTooltip` centralizes unit details.
- **Utilities:** `src/utils.ts` contains accent-insensitive search normalization, team-member resolution, and local access-count helpers.

The catalog and domain types are shared across the public and administration interfaces to avoid duplicating character and ship definitions.

### Domain model

The current TypeScript model has four main entities:

**Character**
- `id`: stable character identifier.
- `name`: display name.
- `short`: fallback abbreviation.
- `image`: optional local portrait path.
- `alignment`: Light Side, Dark Side, Neutral, or Unknown.
- `role`: Support, Tank, Attacker, Healer, or Unclassified.
- `galacticLegend`: optional Galactic Legend flag.
- `factions`: optional faction/tag list.

**Ship**
- `id`, `name`, `short`, and optional `image`.
- `capitalShip`: identifies capital ships.
- Optional alignment, role, and faction metadata.

**Team**
- `id`: stable team identifier.
- `format`: `3v3` or `5v5`.
- `characterIds`: ordered character IDs. The first ID is the leader.

Game mode is intentionally not a property of a team. The same squad can be used in different game modes; mode-specific matchup classification belongs to the counter record.

**Counter**
- `id`: stable counter identifier.
- `defensiveTeamId`: the squad being countered.
- `attackingTeamId`: the attacking squad.
- `mode`: `GAC` or `TW`.
- `category`: `Recommended` or `Avoid`.

A counter connects an attacking team to a defensive team for a specific game mode and category. **Recommended does not guarantee victory.** The application does not currently model Omicrons, Zetas, Datacrons, relic levels, battle outcomes, or win rates.

## Current limitations and next milestones

The project is being developed in stages:

1. **Frontend foundation:** responsive search interface, filters, unit catalog, squad display, and counter categories.
2. **Administrator authentication:** Cognito-based sign-in and protected admin routes. No shared password embedded in the frontend.
3. **Serverless persistence:** API Gateway, Lambda, and DynamoDB integration so catalog, team, and counter changes persist beyond the current browser session.
4. **AWS deployment:** private S3 origin behind CloudFront, automated deployment from GitHub, and cost monitoring.
5. **Validation:** production build, API authorization tests, and end-to-end checks for public read access and administrator-only write access.

### Important current behavior

- The current admin interface is a frontend preview. Changes are held in React state and are not persisted to a backend or shared with other visitors.
- Initial team and counter records are illustrative sample data, not verified gameplay recommendations.
- Squad access counts are stored in the visitor's browser Local Storage. They are local to that browser and are not global analytics.
- No authentication or production authorization is active yet.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

To validate a production build:

```bash
npm run build
npm run preview
```

## Cost and deployment principles

The AWS implementation will be designed around low and irregular traffic:

- Prefer on-demand billing and managed services that scale to zero where possible.
- Keep the S3 bucket private and serve assets through CloudFront.
- Use Cognito's basic password-based authentication tier, subject to its current free-tier terms.
- Use Lambda only for API requests; avoid continuously running compute.
- Use DynamoDB on-demand initially only after checking its current free allowance and pricing in the selected Region.
- Avoid NAT Gateway, EC2, RDS, Application Load Balancer, paid WAF, and unnecessary always-on resources.
- Set AWS Budgets and billing alerts, and review Cost Explorer and Free Tier usage regularly.
- Treat any free-tier quota as a limit to monitor, not a guarantee that the bill will be zero.

No AWS resources, credentials, passwords, or environment-specific secrets are stored in this repository.

## Disclaimer

This is an unofficial fan-made project. It is not affiliated with, endorsed by, or sponsored by Electronic Arts, Lucasfilm, or Disney. Star Wars and related properties are trademarks of their respective owners.
