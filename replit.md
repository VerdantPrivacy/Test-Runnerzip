# Test-Runner - Solana DeFi Trading Platform

## Overview
A Solana DeFi trading strategy platform with AI-powered analysis. Users can create, manage, and backtest trading strategies using Anthropic Claude for AI analysis and trade signal generation. Features a 3D React frontend with Three.js and a Node.js/Express backend.

## Project Architecture
- **Frontend**: React 18 + TypeScript, Three.js/R3F for 3D scenes, TailwindCSS, Radix UI components
- **Backend**: Express.js with TypeScript (tsx), serves on port 5000
- **Database**: PostgreSQL with Drizzle ORM
- **AI**: Anthropic Claude via Replit AI Integrations (no API key needed)
- **Auth**: Solana wallet-based authentication (Phantom, Solflare)

## Key Directories
```
client/          - React frontend (Vite)
  src/components/  - UI components (dashboard, sections, three, ui)
  src/pages/       - Page components
  src/lib/         - Utilities, API client, stores
  src/hooks/       - Custom React hooks
server/          - Express backend
  ai.ts            - Anthropic AI integration for strategy analysis
  routes.ts        - API routes
  db.ts            - Database connection
  storage.ts       - Data access layer
  trading.ts       - Trading logic
  replit_integrations/ - Replit AI integration helpers
shared/          - Shared types and schema
  schema.ts        - Drizzle database schema
  models/          - Shared data models
```

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-configured)
- `AI_INTEGRATIONS_ANTHROPIC_API_KEY` - Anthropic API key (via Replit AI Integrations)
- `AI_INTEGRATIONS_ANTHROPIC_BASE_URL` - Anthropic base URL (via Replit AI Integrations)

## Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes

## Recent Changes
- 2026-02-21: Moved project from Test-Runner/ subdirectory to root, installed dependencies, set up PostgreSQL database, configured Anthropic AI integration
