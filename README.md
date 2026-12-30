# SWGOH Counter Intel

A simple reference tool for Star Wars: Galaxy of Heroes squad counters.

The interface is in English and uses a tactical visual theme inspired by the charcoal, grey, red, and white palette of **Star Wars: The Bad Batch**.

## Current status

**Phase 1: frontend foundation and separated data model**

- React + TypeScript + Vite.
- Responsive squad search interface.
- Search by any character in a registered squad.
- GAC / TW and 3v3 / 5v5 filters.
- Squad thumbnails with leader emphasis.
- Character alignment borders: blue (Light Side), red (Dark Side), white (Neutral), yellow (Galactic Legend).
- Character name and role shown on hover.
- Counter categories: **Recommended** and **Avoid**.
- Character, team, and counter data are separated from the UI in `src/data.ts`, with shared types in `src/types.ts`.

The current squad and counter records are **illustrative preview data only**. They are not verified counter recommendations and are not connected to a backend yet.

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

## Data model

The application uses three simple entities:

### Character

- `id`
- `name`
- `short` (thumbnail abbreviation)
- `alignment` (`light`, `dark`, `neutral`)
- `role` (`Support`, `Tank`, `Attacker`, `Healer`)
- `galacticLegend` (optional boolean)

### Team

- `id`
- `name`
- `mode` (`GAC` or `TW`)
- `format` (`3v3` or `5v5`)
- `characterIds`: ordered character IDs; the first character is the leader.

### Counter

- `id`
- `defensiveTeamId`
- `attackingTeamId`
- `category` (`Recommended` or `Avoid`)

A counter record simply connects one attacking team to one defensive team and assigns a manually curated category. **Recommended does not mean guaranteed victory.** There is no battle history, win/loss tracking, probability, or performance statistics.

## Planned architecture

- Frontend: React + TypeScript + Vite.
- Static hosting: Amazon S3 + CloudFront.
- API: Amazon API Gateway HTTP API.
- Backend: AWS Lambda with Python.
- Database: Amazon DynamoDB.
- Admin secret: AWS Systems Manager Parameter Store Standard.
- Public read-only counter lookup; restricted admin-only create, edit, and delete operations.
- GitHub for source control and project documentation.

No AWS resources or credentials are included in this repository at this stage.

## Product decisions

- The application is a simple counter reference, not a battle tracker or statistics platform.
- Public read-only counter lookup; no public user accounts.
- A separate restricted admin area will maintain characters, teams, and counters.
- Search for a character and list every registered team containing that character, regardless of its position in the team.
- Modes: Grand Arena Championship (GAC) and Territory Wars (TW).
- Formats: GAC 3v3 and 5v5; TW 5v5.
- Counter categories: **Recommended** and **Avoid**.
- Teams preserve character positions, with the leader in slot one.
- No relic levels, Omicrons, Zetas, or Datacrons in the initial data model.
- No battle outcomes, dates, notes, win/loss counts, probabilities, or performance metrics.

## Visual identity

The interface uses charcoal, grey, red, and white as its primary palette, with blue and yellow reserved for the agreed character portrait borders.

## Disclaimer

This is an unofficial fan-made project. It is not affiliated with, endorsed by, or sponsored by Electronic Arts, Lucasfilm, or Disney. Star Wars and related properties are trademarks of their respective owners.
