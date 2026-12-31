# SWGOH Counters API

Python 3.12 backend for AWS Lambda Function URL (HTTP API payload format v2).

## Current status

This is the initial backend foundation. `/api/health` is implemented. Public data routes and authenticated write routes deliberately return `501 Not Implemented` until the DynamoDB repository and domain services are added. Do not deploy this as the production API yet.

## Local setup

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m unittest discover -s tests -v
```

Required environment variables for authenticated routes:

- `COGNITO_REGION=sa-east-1`
- `COGNITO_USER_POOL_ID=sa-east-1_VNykibb9T`
- `COGNITO_APP_CLIENT_ID=4jj07lh6hbs1a6urt3umvgad3g`
- `ALLOWED_ORIGIN` set to the exact frontend origin; use the local Vite origin only during local development.

`AWS_REGION` defaults to `us-east-1`. No AWS credentials or passwords belong in this repository.

## HTTP contract

All paths are under `/api`.

| Method | Path | Access | Planned behavior |
| --- | --- | --- | --- |
| GET | `/health` | Public | Health response |
| GET | `/catalog` | Public | Return `{ characters, ships }` |
| GET | `/teams` | Public | Return teams |
| GET | `/counters` | Public | Return counters; support `defensiveTeamId` and `mode` filters |
| POST | `/characters` | Cognito `Admins` | Create character |
| PUT | `/characters/{id}` | Cognito `Admins` | Replace/update character |
| DELETE | `/characters/{id}` | Cognito `Admins` | Delete only when no references remain, unless a later explicit cascade policy is adopted |
| POST | `/ships` | Cognito `Admins` | Create ship |
| PUT | `/ships/{id}` | Cognito `Admins` | Replace/update ship |
| DELETE | `/ships/{id}` | Cognito `Admins` | Delete ship |
| POST | `/teams` | Cognito `Admins` | Create team |
| PUT | `/teams/{id}` | Cognito `Admins` | Replace/update team |
| DELETE | `/teams/{id}` | Cognito `Admins` | Reject deletion while counters reference the team |
| POST | `/counters` | Cognito `Admins` | Create counter |
| PUT | `/counters/{id}` | Cognito `Admins` | Update counter |
| DELETE | `/counters/{id}` | Cognito `Admins` | Delete counter |

The browser must send the Cognito **access token**, not the ID token, as `Authorization: Bearer <token>`. The Lambda verifies the RS256 signature against the User Pool JWKS, issuer, expiration, `token_use=access`, app-client ID, and the `Admins` group for every write. The frontend is not an authorization boundary.

## Domain invariants

- Character and ship IDs are stable; names are unique after Unicode normalization and case folding.
- A team contains 3 or 5 distinct character IDs according to its `format`; the first ID is the leader and order is preserved.
- Every team member ID must exist in the character catalog.
- A counter references existing defensive and attacking teams.
- Duplicate matchup keys are rejected for the same defensive team, attacking team, and game mode.
- Deletion must not leave dangling team/counter references.
- Optional catalog fields remain optional; omitted fields are not silently replaced with empty strings or invented values.

## Planned DynamoDB key design

Single table: `swgoh-counters`, in `us-east-1`, Standard table class. Initial provisioned capacity is a proposal and must be checked against the account's actual free-tier eligibility and expected traffic before creation.

- Character: `PK=CHARACTER`, `SK={characterId}`
- Ship: `PK=SHIP`, `SK={shipId}`
- Team: `PK=TEAM`, `SK={teamId}`
- Counter: `PK=COUNTER#{defensiveTeamId}`, `SK=MODE#{mode}#ATTACK#{attackingTeamId}`
- GSI1 for global counter listing: `GSI1PK=COUNTERS`, `GSI1SK={defensiveTeamId}#{mode}#{attackingTeamId}`

The GSI is eventually consistent. Writes that need uniqueness or referential integrity must use conditional writes and, where multiple records must change together, DynamoDB transactions. The global GSI partition is acceptable only while traffic and dataset remain small; revisit partitioning before scale. A table scan is not the normal read path.

## Security and deployment notes

- Configure CORS for the exact frontend origin, not `*` with credentials.
- The current handler verifies Cognito tokens for mutation routes but intentionally performs no writes yet.
- Restrict direct Function URL access at the infrastructure layer before production. A simple custom header is not a security boundary. Evaluate CloudFront Origin Access Control with Lambda Function URL `AWS_IAM` authentication and request signing before choosing the final origin configuration.
- Keep public reads separate from administrator writes. Do not trust a role/group value supplied by the browser.
- Add rate limiting/abuse controls and structured operational logging before public launch.
