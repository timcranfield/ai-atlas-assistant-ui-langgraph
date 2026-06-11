# Atlas — AI Campaign Concierge

Chat UI for the Atlas AI Campaign Concierge, built with Next.js 15, [assistant-ui](https://github.com/assistant-ui/assistant-ui), and a LangGraph TypeScript agent backed by Claude Sonnet 4.6 on Amazon Bedrock.

## What it does

Atlas is a conversational agent that helps Campaign Monitor customers build better email campaigns. It is grounded in Campaign Monitor's Email Content Taxonomy — a classification of 100k+ campaigns by type, tone, layout, CTA placement, industry, and more — and surfaces the patterns that actually drive open and click rates.

This repo contains the chat UI and the LangGraph agent. Live taxonomy database tools (pgvector similarity search, MJML generation) are added as agent nodes in subsequent slices without touching the frontend.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Chat UI | `@assistant-ui/react` + `@assistant-ui/react-langgraph` |
| Agent framework | `@langchain/langgraph` |
| LLM | Claude Sonnet 4.6 via Amazon Bedrock |
| Language | TypeScript 5 |

## Project structure

```
├── app/
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Main chat page
│   └── api/[...path]/route.ts   # LangGraph API proxy (production)
├── components/
│   ├── assistant-ui/thread.tsx  # Thread UI component
│   ├── MyAssistant.tsx          # LangGraph runtime provider
│   ├── EmailEditor.tsx          # Email draft editor panel
│   └── EmailDraftContext.tsx    # Shared email draft state
├── lib/
│   └── chatApi.ts               # LangGraph SDK client factory
├── agent/
│   ├── atlas_agent.ts           # LangGraph agent graph
│   └── instrumentation.ts       # OpenTelemetry setup
├── langgraph.json               # LangGraph server config
└── .env.example                 # Required env vars template
```

## Prerequisites

- Node.js 20+
- AWS account with Bedrock access enabled for `global.anthropic.claude-sonnet-4-6`
  (AWS Console → Bedrock → Model access → Cross-region inference)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

   Key variables:
   ```bash
   NEXT_PUBLIC_LANGGRAPH_API_URL=http://localhost:2024
   NEXT_PUBLIC_LANGGRAPH_ASSISTANT_ID=atlas
   AWS_REGION=ap-southeast-2
   AWS_ACCESS_KEY_ID=your_key_id
   AWS_SECRET_ACCESS_KEY=your_secret_key
   ```

3. Start the LangGraph dev server (runs the agent locally):
   ```bash
   npx @langchain/langgraph-cli dev
   # Starts at http://localhost:2024
   ```

4. In a separate terminal, start the Next.js app:
   ```bash
   npm run dev
   # Starts at http://localhost:4007
   ```

## Production deployment

Point the production env vars at a LangGraph Cloud deployment — no frontend changes needed:

```bash
LANGCHAIN_API_KEY=your_langsmith_api_key
LANGGRAPH_API_URL=https://your-deployment.langchain.com
```

The Next.js API proxy at `/api/[...path]` forwards requests to LangGraph Cloud with the API key injected server-side.

## Adding agent tools

Register new tools on the LangGraph agent in `agent/atlas_agent.ts` and wire new graph nodes. The frontend and assistant-ui layer require no changes.

## Architecture

```
Browser
  → useLangGraphRuntime
  → LangGraph SDK Client
  → (dev)  NEXT_PUBLIC_LANGGRAPH_API_URL  → LangGraph dev server
  → (prod) /api/[...path] proxy           → LangGraph Cloud
  ← SSE streaming response ← Atlas agent → Bedrock → Claude Sonnet 4.6
```
