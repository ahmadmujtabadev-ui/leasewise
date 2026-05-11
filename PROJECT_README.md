# AI-Lease Frontend

Frontend application for the AI-Lease platform, built with Next.js and TypeScript. The app handles lease workflows, LOIs, evictions, estoppels, assignments, billing, dashboards, and related document flows.

## Tech Stack

- Next.js 15 (`pages` router)
- React 19
- TypeScript 5
- Redux Toolkit + React Redux
- Formik + Yup
- Tailwind CSS 4
- Axios
- SVGR for SVG imports
- `docx`, `jspdf`, and `html2canvas` for document export/generation

## Local Setup

### Requirements

- Node.js 18+
- npm

### Install

```bash
npm install
```

### Environment

The app uses `NEXT_PUBLIC_STAGE` to choose the API environment in [src/config/index.ts](/d:/AI_Lease/Ai-final/AI-Lease-FE/src/config/index.ts:1).

Supported values:

- `local`
- `dev`
- `stag`
- `prod`

Example local run:

```powershell
$env:NEXT_PUBLIC_STAGE="local"
npm run dev
```

The local app starts on `http://localhost:3000`.

### Useful Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Deploy Process

Deployment is handled by GitHub Actions in [.github/workflows/deploy.yml](/d:/AI_Lease/Ai-final/AI-Lease-FE/.github/workflows/deploy.yml:1).

- Push to `main`: deploys to production
- Push to `fix-issues-25`: deploys to staging
- The workflow builds a Docker image
- The image is exported, compressed, and copied to EC2 over SSH
- The EC2 host loads the image and runs the container on port `3000`

## Docker

The repo includes a [Dockerfile](/d:/AI_Lease/Ai-final/AI-Lease-FE/Dockerfile:1) for containerized builds:

```bash
docker build -t ai-lease-fe .
docker run -p 3000:3000 ai-lease-fe
```

## Project Notes

- The frontend reads its API base URL from `src/config/index.ts`
- Static assets live in `public/`
- Main application code lives in `src/`
