# SWGOH Counter Intel

A serverless web application to find and manage Star Wars: Galaxy of Heroes team counters.

The interface is built in English and uses a tactical visual theme inspired by the charcoal, grey, red, and white palette of **Star Wars: The Bad Batch**.

## Current status

**Phase 1: frontend foundation**

- React + TypeScript + Vite.
- Responsive squad search interface.
- Search by any character in a registered squad.
- GAC / TW and 3v3 / 5v5 filters.
- Squad thumbnails with leader emphasis.
- Character alignment borders: blue (Light Side), red (Dark Side), white (Neutral), yellow (Galactic Legend).
- Character name and role shown on hover.
- Counter sections: High Confidence and Avoid.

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

## Planned architecture

- Frontend: React + TypeScript + Vite.
- Static hosting: Amazon S3 + CloudFront.
- API: Amazon API Gateway HTTP API.
- Backend: AWS Lambda with Python.
- Database: Amazon DynamoDB.
- Admin secret: AWS Systems Manager Parameter Store Standard.
- Admin-only write operations; public read-only counter search.
- GitHub for source control and project documentation.

No AWS resources or credentials are included in this repository at this stage.

## Product decisions

- Public read-only counter lookup; no public user accounts.
- Separate restricted admin area for maintaining characters, squads, counters, and battle outcomes.
- Search for a character and list every registered squad containing that character, regardless of its position in the squad.
- Modes: Grand Arena Championship (GAC) and Territory Wars (TW).
- Formats: GAC 3v3 and 5v5; TW 5v5.
- Counter labels: **High Confidence** and **Avoid**.
- Squad members are stored individually, preserving the leader in slot one.
- No relic levels, Omicrons, Zetas, or Datacrons in the initial data model.
- Battle outcomes are recorded as wins or losses, without dates or notes.

## Visual identity

The interface uses charcoal, grey, red, and white as its primary palette, with blue and yellow reserved for the agreed character portrait borders.

## Disclaimer

This is an unofficial fan-made project. It is not affiliated with, endorsed by, or sponsored by Electronic Arts, Lucasfilm, or Disney. Star Wars and related properties are trademarks of their respective owners.
