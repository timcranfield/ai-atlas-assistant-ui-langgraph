# Atlas Chat App — Design Spec (assistant-ui + LangGraph)

**Date:** 2026-05-23  
**Status:** Approved  
**Author:** Tim Cranfield (with Claude)

> **Stack-specific design doc.** Product requirements (persona, functional scope, out-of-scope) live in [`docs/requirements.md`](./docs/requirements.md). This file covers how _this stack_ implements those requirements.

---

## Overview

Bootstrap the Atlas AI Campaign Concierge as a simple chat app using Next.js 15 (App Router), assistant-ui for the frontend chat components and LangGraph runtime adapter, and a LangGraph TypeScript agent as the execution layer backed by Claude Sonnet 4.6 on Amazon Bedrock.

This is v1 — a working end-to-end chat with the Atlas persona. No live database tools yet. The architecture is designed so that taxonomy tools, MJML generation, and pgvector queries can be added to the LangGraph agent as new nodes/tools in subsequent slices without touching the frontend or assistant-ui layer.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | 15.x |
| Frontend chat UI | `@assistant-ui/react` | latest |
| LangGraph runtime adapter | `@assistant-ui/react-langgraph` | latest |
| LangGraph SDK (client) | `@langchain/langgraph-sdk` | latest |
| Agent framework | `@langchain/langgraph` | latest |
| LLM integration | `@langchain/aws` | latest |
| LLM | Claude Sonnet 4.6 via Amazon Bedrock | `global.anthropic.claude-sonnet-4-6` |
| Language | TypeScript | 5.x |
| Runtime | Node.js | 20+ |

---

## Architecture

### Request Flow

```
Thread (browser)
  → useLangGraphRuntime → LangGraph SDK Client
  → (dev)  NEXT_PUBLIC_LANGGRAPH_API_URL    → LangGraph dev server (langgraph dev)
  → (prod) /api/[...path] proxy             → LangGraph Cloud + LANGCHAIN_API_KEY
  ← SSE streaming response                  ← Atlas LangGraph agent → Bedrock → Claude Sonnet 4.6
  ← messages rendered in Thread             ←
```

### File Structure

```
ai-atlas/
├── app/
│   ├── layout.tsx                   # Root layout
│   ├── page.tsx                     # Main chat page
│   └── api/
│       └── [...path]/
│           └── route.ts             # LangGraph API proxy (production)
├── components/
│   ├── assistant-ui/
│   │   └── thread.tsx               # Thread component (added via assistant-ui CLI)
│   └── MyAssistant.tsx              # useLangGraphRuntime provider component
├── lib/
│   └── chatApi.ts                   # LangGraph SDK client factory
├── agent/
│   ├── atlas_agent.ts               # LangGraph agent graph
│   └── langgraph.json               # LangGraph server config
├── .env.local                       # API URL + assistant ID (gitignored)
├── .env.example                     # Template for required env vars
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Components

### `app/layout.tsx`

Standard Next.js root layout. No special provider wrapping at this level — `AssistantRuntimeProvider` lives in `MyAssistant`.

### `app/page.tsx`

Renders `<MyAssistant />` full-height.

```tsx
import { MyAssistant } from "@/components/MyAssistant";

export default function Home() {
  return (
    <div className="h-screen">
      <MyAssistant />
    </div>
  );
}
```

### `components/MyAssistant.tsx`

The core runtime component. Initialises the LangGraph runtime, creates threads, loads state, and wraps the `Thread` UI in `AssistantRuntimeProvider`.

```tsx
"use client";

import { useMemo } from "react";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import {
  unstable_createLangGraphStream,
  useLangGraphRuntime,
  type LangChainMessage,
} from "@assistant-ui/react-langgraph";
import { Thread } from "@/components/assistant-ui/thread";
import { createClient } from "@/lib/chatApi";

const ASSISTANT_ID = process.env["NEXT_PUBLIC_LANGGRAPH_ASSISTANT_ID"]!;

export function MyAssistant() {
  const client = useMemo(() => createClient(), []);

  const stream = useMemo(
    () => unstable_createLangGraphStream({ client, assistantId: ASSISTANT_ID }),
    [client],
  );

  const runtime = useLangGraphRuntime({
    unstable_allowCancellation: true,
    stream,
    create: async () => {
      const { thread_id } = await client.threads.create();
      return { externalId: thread_id };
    },
    load: async (externalId) => {
      const state = await client.threads.getState<{
        messages: LangChainMessage[];
      }>(externalId);
      return {
        messages: state.values.messages,
        interrupts: state.tasks[0]?.interrupts,
      };
    },
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <Thread />
    </AssistantRuntimeProvider>
  );
}
```

### `lib/chatApi.ts`

LangGraph SDK client factory. In development, points directly at the local LangGraph dev server (no API key needed). In production, points at the Next.js proxy (`/api`), which forwards to LangGraph Cloud with the API key server-side.

```typescript
import { Client } from "@langchain/langgraph-sdk";

export const createClient = () => {
  const apiUrl = process.env["NEXT_PUBLIC_LANGGRAPH_API_URL"] ?? "/api";
  return new Client({ apiUrl });
};
```

### `app/api/[...path]/route.ts`

Production proxy. Forwards all requests to LangGraph Cloud with `LANGCHAIN_API_KEY` injected server-side so the key is never exposed to the browser. Not used in development.

```typescript
import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

function getCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "*",
  };
}

async function handleRequest(req: NextRequest, method: string) {
  try {
    const path = req.nextUrl.pathname.replace(/^\/?api\//, "");
    const url = new URL(req.url);
    const searchParams = new URLSearchParams(url.search);
    searchParams.delete("_path");
    searchParams.delete("nxtP_path");
    const queryString = searchParams.toString() ? `?${searchParams.toString()}` : "";

    const options: RequestInit = {
      method,
      headers: { "x-api-key": process.env["LANGCHAIN_API_KEY"] ?? "" },
      signal: req.signal,
    };
    if (["POST", "PUT", "PATCH"].includes(method)) {
      options.body = await req.text();
    }

    const res = await fetch(
      `${process.env["LANGGRAPH_API_URL"]}/${path}${queryString}`,
      options,
    );
    const headers = new Headers(res.headers);
    headers.delete("content-encoding");
    headers.delete("content-length");
    headers.delete("transfer-encoding");
    for (const [key, value] of Object.entries(getCorsHeaders())) {
      headers.set(key, value);
    }
    return new NextResponse(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
  } catch (e: unknown) {
    if (e instanceof Error) {
      const err = e as Error & { status?: number };
      return NextResponse.json({ error: err.message }, { status: err.status ?? 500 });
    }
    return NextResponse.json({ error: "Unknown error" }, { status: 500 });
  }
}

export const GET = (req: NextRequest) => handleRequest(req, "GET");
export const POST = (req: NextRequest) => handleRequest(req, "POST");
export const PUT = (req: NextRequest) => handleRequest(req, "PUT");
export const PATCH = (req: NextRequest) => handleRequest(req, "PATCH");
export const DELETE = (req: NextRequest) => handleRequest(req, "DELETE");
export const OPTIONS = () =>
  new NextResponse(null, { status: 204, headers: getCorsHeaders() });
```

### `agent/atlas_agent.ts`

The Atlas LangGraph agent. A minimal single-node graph that routes all messages through Claude Sonnet 4.6 on Amazon Bedrock. The graph name `atlas` matches `NEXT_PUBLIC_LANGGRAPH_ASSISTANT_ID`.

```typescript
import { StateGraph, StateSchema, MessagesValue, START, END } from "@langchain/langgraph";
import { ChatBedrockConverse } from "@langchain/aws";
import { SystemMessage } from "@langchain/core/messages";

const ATLAS_SYSTEM_PROMPT = `You are Atlas, the AI Campaign Concierge for Campaign Monitor.

You are an expert in email marketing performance, grounded in Campaign Monitor's Email Content Taxonomy — a classification system that analyses campaigns by type, tone, layout, CTA placement, narrative structure, and industry.

You help users understand what drives open and click rates for their industry and guide them toward better campaigns. You are data-driven, concise, and specific. You acknowledge that you will gain live data access to the taxonomy and campaign performance database in future versions.`;

const State = new StateSchema({
  messages: MessagesValue,
});

const model = new ChatBedrockConverse({
  model: "global.anthropic.claude-sonnet-4-6",
  region: process.env["AWS_REGION"] ?? "us-east-1",
});

const callModel = async (state: typeof State.State) => {
  const response = await model.invoke([
    new SystemMessage(ATLAS_SYSTEM_PROMPT),
    ...state.messages,
  ]);
  return { messages: [response] };
};

export const graph = new StateGraph(State)
  .addNode("model", callModel)
  .addEdge(START, "model")
  .addEdge("model", END)
  .compile();
```

### `agent/langgraph.json`

LangGraph server configuration. Registers the `atlas` graph and points to the compiled agent file.

```json
{
  "dependencies": ["."],
  "graphs": {
    "atlas": "./atlas_agent.ts:graph"
  },
  "env": ".env"
}
```

---

## Environment Variables

```bash
# .env.local (gitignored)

# Development — point directly at local LangGraph dev server (no API key needed)
NEXT_PUBLIC_LANGGRAPH_API_URL=http://localhost:2024
NEXT_PUBLIC_LANGGRAPH_ASSISTANT_ID=atlas

# Agent — Amazon Bedrock credentials
AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=your_key_id
AWS_SECRET_ACCESS_KEY=your_secret_key

# Production only — LangGraph Cloud (not needed for local dev)
# LANGCHAIN_API_KEY=your_langsmith_api_key
# LANGGRAPH_API_URL=https://your-deployment.langchain.com
```

Amazon Bedrock model access for `global.anthropic.claude-sonnet-4-6` must be enabled via the AWS Console (Bedrock → Model access → Cross-region inference).

---

## Development Setup

1. **Install frontend deps:**
   ```bash
   npm install
   npx assistant-ui@latest add thread   # scaffolds components/assistant-ui/thread.tsx
   ```

2. **Start the LangGraph dev server** (runs the agent locally):
   ```bash
   cd agent && npx @langchain/langgraph-cli dev
   # Starts at http://localhost:2024
   ```

3. **Start the Next.js app:**
   ```bash
   npm run dev
   # Starts at http://localhost:3000
   ```

---

## Error Handling

- **Missing Bedrock credentials:** `ChatBedrockConverse` throws on first invocation; LangGraph surfaces the error through the stream — visible in the Thread UI.
- **Bedrock throttle / timeout:** Same path — error surfaced in the chat UI.
- **LangGraph dev server not running:** `createClient()` fails on first thread creation; Thread displays an error state.

No retry logic in v1. Errors are visible immediately.

---

## Out of Scope (v1)

- Authentication / session management
- Taxonomy database tools (`get_insights`, `find_similar_accounts`)
- MJML generation tools
- Custom UI styling / Atlas design system
- Conversation history persistence across sessions
- LangGraph Cloud deployment configuration

---

## What This Unlocks

Once this chat app works end-to-end:
- **Add Atlas tools** by registering tools on the LangGraph agent in `agent/atlas_agent.ts` and wiring new graph nodes — no frontend or assistant-ui changes needed
- **Add shared state** (email draft, taxonomy insights panel) using assistant-ui's context hooks or LangGraph generative UI (`ui_message`)
- **Deploy to LangGraph Cloud** by pointing the production env vars at a LangSmith deployment — zero frontend changes
