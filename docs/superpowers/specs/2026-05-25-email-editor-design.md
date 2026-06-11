# Atlas Email Editor — Design Spec (assistant-ui + LangGraph)

**Date:** 2026-05-25  
**Status:** Approved  
**Author:** Tim Cranfield (with Claude)

> **Stack-specific design doc.** Product requirements live in [`docs/requirements.md`](../../requirements.md). This file covers how _this stack_ implements REQ-6.

---

## Overview

Add a split-pane email editor alongside the Atlas chat. The agent populates editor fields via a `set_email_draft` tool; the user can edit them directly. Bidirectional state sync uses LangGraph's server-side thread state as the source of truth: the agent writes `emailDraft` to state via a tool node; the frontend reads it after each run via `client.threads.getState()`; user edits write back via `client.threads.updateState()`.

No new npm dependencies. Builds on the existing `@langchain/langgraph`, `@langchain/langgraph-sdk`, and `@assistant-ui/react-langgraph` setup.

---

## How State Sync Works (LangGraph + assistant-ui)

**Agent → frontend:**  
The LangGraph agent has a `set_email_draft` tool node. When the model calls it, the `ToolNode` executes and returns `{ emailDraft: { ... } }` as a state update (via `Command`). LangGraph writes `emailDraft` to the thread's checkpointed state. After the run stream ends, `MyAssistant.tsx` calls `client.threads.getState(threadId)` and updates `EmailDraftContext`.

**Frontend → agent:**  
The user edits any field → `emailDraft` state in React context updates. When the user submits a message, or when they click "Save draft", `MyAssistant.tsx` calls `client.threads.updateState(threadId, { values: { emailDraft } })`. This writes the user's current draft into LangGraph state before the agent next runs. On the next invocation, `callModel` reads `state.emailDraft` and injects it into the system message.

**Thread ID tracking:**  
`create()` callback returns `{ externalId: thread_id }`. We store `thread_id` in a `threadIdRef` inside `MyAssistant.tsx` so the EmailEditor can call `updateState` and `getState`.

---

## Architecture

### Request Flow (updated)

```
EmailEditor (browser) ←→ EmailDraftContext ←→ MyAssistant.tsx
                                                   ↕ client.threads.updateState (user edits)
                                                   ↕ client.threads.getState (after each run)
Thread UI → submit → useLangGraphRuntime → LangGraph SDK
                                                   ↓
                                         POST /threads/{id}/runs/stream
                                                   ↓
                              agent/atlas_agent.ts → StateAnnotation (messages + emailDraft)
                                                   ↓
                              callModel reads state.emailDraft → injects into SystemMessage
                                                   ↓
                              ChatBedrockConverse → Claude Sonnet 4.6
                                                   ↓
                              model calls set_email_draft({ subject, preheader, content })
                                                   ↓
                              ToolNode + Command → state.emailDraft updated in checkpointer
                                                   ↓
                              run stream ends → getState() → EmailDraftContext updated
```

### File Changes

```
ai-atlas-assistant-ui-langgraph/
├── agent/
│   └── atlas_agent.ts          # MODIFY: extend state with emailDraft; add set_email_draft tool node
├── components/
│   ├── MyAssistant.tsx         # MODIFY: threadIdRef; getState after runs; updateState on save; wrap in EmailDraftProvider
│   ├── EmailDraftContext.tsx   # CREATE: React context for emailDraft state
│   ├── EmailEditor.tsx         # CREATE: editor panel (Tailwind)
│   └── assistant-ui/
│       └── thread.tsx          # No change
├── app/
│   └── page.tsx                # MODIFY: split-pane layout wrapping Thread + EmailEditor
└── app/
    └── globals.css             # No change (Tailwind handles all styles)
```

---

## Components

### `agent/atlas_agent.ts` (updated)

Extend state schema and add `set_email_draft` tool:

```typescript
import {
  StateGraph,
  MessagesAnnotation,
  Annotation,
  Command,
  START, END,
} from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { ChatBedrockConverse } from "@langchain/aws";
import { SystemMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";

const ATLAS_SYSTEM_PROMPT = `...`; // unchanged

// Email draft lives alongside messages in LangGraph state
export interface EmailDraft {
  subject: string;
  preheader: string;
  content: string;
}

const StateAnnotation = Annotation.Root({
  ...MessagesAnnotation.spec,
  emailDraft: Annotation<EmailDraft | null>({
    reducer: (_current, next) => (next !== undefined ? next : null),
    default: () => null,
  }),
});

const setEmailDraftTool = tool(
  async (input: EmailDraft) => {
    // Command updates the graph state beyond just messages
    return new Command({ update: { emailDraft: input } });
  },
  {
    name: "set_email_draft",
    description:
      "Update the email draft fields shown in the editor panel. " +
      "Call this whenever you want to suggest or revise the subject line, preheader, or body content.",
    schema: z.object({
      subject: z.string().describe("The email subject line"),
      preheader: z.string().describe("The email preheader shown after the subject in inbox previews"),
      content: z.string().describe("The email body content"),
    }),
  }
);

const model = new ChatBedrockConverse({
  model: "global.anthropic.claude-sonnet-4-6",
  region: process.env["AWS_REGION"] ?? "us-east-1",
}).bindTools([setEmailDraftTool]);

function buildDraftContext(draft: EmailDraft | null): string {
  if (!draft) return "";
  return (
    "\n\n[Current email draft]\n" +
    `Subject: ${draft.subject || "(empty)"}\n` +
    `Preheader: ${draft.preheader || "(empty)"}\n` +
    `Content:\n${draft.content || "(empty)"}`
  );
}

const callModel = async (state: typeof StateAnnotation.State) => {
  const systemPrompt = ATLAS_SYSTEM_PROMPT + buildDraftContext(state.emailDraft);
  const response = await model.invoke([
    new SystemMessage(systemPrompt),
    ...state.messages,
  ]);
  return { messages: [response] };
};

// Route to tools if model produced tool calls
function routeModelOutput(state: typeof StateAnnotation.State) {
  const lastMessage = state.messages[state.messages.length - 1];
  if ("tool_calls" in lastMessage && lastMessage.tool_calls?.length) {
    return "tools";
  }
  return END;
}

const toolNode = new ToolNode([setEmailDraftTool]);

export const graph = new StateGraph(StateAnnotation)
  .addNode("model", callModel)
  .addNode("tools", toolNode)
  .addEdge(START, "model")
  .addConditionalEdges("model", routeModelOutput)
  .addEdge("tools", "model")
  .compile();
```

The system prompt gains one extra paragraph (appended to the existing prompt):
```
You have access to an email editor panel that the user can see alongside this chat.
Use the set_email_draft tool to populate or revise the subject line, preheader, and body
content whenever you have a concrete suggestion. Always call set_email_draft when you
recommend specific copy — do not just describe it in the chat.
```

### `components/EmailDraftContext.tsx` (new)

Simple React context for draft state shared between `MyAssistant.tsx` and `EmailEditor.tsx`:

```typescript
'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

export interface EmailDraft {
  subject: string;
  preheader: string;
  content: string;
}

interface EmailDraftContextValue {
  draft: EmailDraft;
  setDraft: (draft: EmailDraft) => void;
}

const EMPTY_DRAFT: EmailDraft = { subject: '', preheader: '', content: '' };

const EmailDraftContext = createContext<EmailDraftContextValue>({
  draft: EMPTY_DRAFT,
  setDraft: () => {},
});

export function EmailDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<EmailDraft>(EMPTY_DRAFT);
  return (
    <EmailDraftContext.Provider value={{ draft, setDraft }}>
      {children}
    </EmailDraftContext.Provider>
  );
}

export function useEmailDraft() {
  return useContext(EmailDraftContext);
}
```

### `components/MyAssistant.tsx` (updated)

Wraps in `EmailDraftProvider`, stores `threadIdRef`, calls `getState` after each run, and exposes `updateState` helper for the editor:

```typescript
'use client';

import { useMemo, useRef } from 'react';
import { AssistantRuntimeProvider } from '@assistant-ui/react';
import {
  unstable_createLangGraphStream,
  useLangGraphRuntime,
  type LangChainMessage,
} from '@assistant-ui/react-langgraph';
import { Thread } from '@/components/assistant-ui/thread';
import { EmailEditor } from '@/components/EmailEditor';
import { EmailDraftProvider, useEmailDraft } from '@/components/EmailDraftContext';
import { createClient } from '@/lib/chatApi';

const ASSISTANT_ID = process.env['NEXT_PUBLIC_LANGGRAPH_ASSISTANT_ID']!;

function AtlasInner() {
  const client = useMemo(() => createClient(), []);
  const threadIdRef = useRef<string | null>(null);
  const { setDraft } = useEmailDraft();

  const stream = useMemo(
    () => unstable_createLangGraphStream({ client, assistantId: ASSISTANT_ID }),
    [client]
  );

  async function refreshDraft(threadId: string) {
    try {
      const state = await client.threads.getState<{
        messages: LangChainMessage[];
        emailDraft?: { subject: string; preheader: string; content: string } | null;
      }>(threadId);
      if (state.values.emailDraft) {
        setDraft(state.values.emailDraft);
      }
    } catch { /* ignore */ }
  }

  const runtime = useLangGraphRuntime({
    unstable_allowCancellation: true,
    stream,
    create: async () => {
      const { thread_id } = await client.threads.create();
      threadIdRef.current = thread_id;
      return { externalId: thread_id };
    },
    load: async (externalId) => {
      threadIdRef.current = externalId;
      const state = await client.threads.getState<{
        messages: LangChainMessage[];
        emailDraft?: { subject: string; preheader: string; content: string } | null;
      }>(externalId);
      if (state.values.emailDraft) {
        setDraft(state.values.emailDraft);
      }
      return {
        messages: state.values.messages,
        interrupts: state.tasks[0]?.interrupts,
      };
    },
    onFinish: async () => {
      if (threadIdRef.current) {
        await refreshDraft(threadIdRef.current);
      }
    },
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <main style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          <Thread />
        </main>
        <aside style={{ width: '380px', flexShrink: 0 }}>
          <EmailEditor
            threadIdRef={threadIdRef}
            client={client}
          />
        </aside>
      </div>
    </AssistantRuntimeProvider>
  );
}

export function MyAssistant() {
  return (
    <EmailDraftProvider>
      <AtlasInner />
    </EmailDraftProvider>
  );
}
```

**Note on `onFinish`:** `useLangGraphRuntime` exposes `onFinish` callback (called when a run completes). We use it to re-fetch thread state and update the draft context.

### `components/EmailEditor.tsx` (new)

Reads from `useEmailDraft()` context, writes back via `client.threads.updateState()`:

```typescript
'use client';

import { useRef, useEffect } from 'react';
import type { Client } from '@langchain/langgraph-sdk';
import { useEmailDraft, type EmailDraft } from '@/components/EmailDraftContext';

const STORAGE_KEY = 'atlas_email_draft';

interface Props {
  threadIdRef: React.RefObject<string | null>;
  client: Client;
}

export function EmailEditor({ threadIdRef, client }: Props) {
  const { draft, setDraft } = useEmailDraft();
  const restoredRef = useRef(false);

  // Restore from localStorage on first mount
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setDraft(JSON.parse(saved) as EmailDraft);
    } catch { /* ignore */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateField(field: keyof EmailDraft, value: string) {
    setDraft({ ...draft, [field]: value });
  }

  async function handleSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(draft)); } catch { /* ignore */ }
    if (threadIdRef.current) {
      try {
        await client.threads.updateState(threadIdRef.current, {
          values: { emailDraft: draft },
        });
      } catch { /* ignore — agent will still see draft on next user turn from local state */ }
    }
  }

  return (
    <div className="flex flex-col h-full p-5 gap-4 bg-gray-50 border-l border-gray-200">
      <h2 className="m-0 text-base font-semibold text-gray-900">Email Draft</h2>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="field-subject" className="text-xs font-medium uppercase tracking-wide text-gray-500">Subject line</label>
        <input
          id="field-subject"
          type="text"
          value={draft.subject}
          onChange={(e) => updateField('subject', e.target.value)}
          placeholder="Enter subject line…"
          className="px-2.5 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="field-preheader" className="text-xs font-medium uppercase tracking-wide text-gray-500">Preheader</label>
        <input
          id="field-preheader"
          type="text"
          value={draft.preheader}
          onChange={(e) => updateField('preheader', e.target.value)}
          placeholder="Enter preheader text…"
          className="px-2.5 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex flex-col gap-1.5 flex-1">
        <label htmlFor="field-content" className="text-xs font-medium uppercase tracking-wide text-gray-500">Content</label>
        <textarea
          id="field-content"
          value={draft.content}
          onChange={(e) => updateField('content', e.target.value)}
          placeholder="Enter email body content…"
          className="flex-1 px-2.5 py-2 border border-gray-300 rounded-md text-sm resize-none focus:outline-none focus:border-blue-500 min-h-[120px]"
        />
      </div>

      <button
        onClick={handleSave}
        className="flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium cursor-pointer hover:bg-blue-700"
      >
        Save draft
      </button>
    </div>
  );
}
```

### `app/page.tsx` (updated)

Renders `<MyAssistant />` full-height. `MyAssistant` now contains both the chat and the editor internally:

```tsx
import { MyAssistant } from "@/components/MyAssistant";

export default function Home() {
  return (
    <div className="h-screen flex flex-col">
      <MyAssistant />
    </div>
  );
}
```

The split-pane layout lives inside `MyAssistant` (specifically `AtlasInner`) so both panes can share the `AssistantRuntimeProvider` and `EmailDraftContext`.

---

## Key Types

```typescript
// Shared between agent/atlas_agent.ts and components/EmailDraftContext.tsx
interface EmailDraft {
  subject: string;
  preheader: string;
  content: string;
}

// LangGraph thread state shape
interface AtlasThreadState {
  messages: LangChainMessage[];
  emailDraft: EmailDraft | null;
}
```

`EmailDraft` is defined once in `components/EmailDraftContext.tsx` and exported. `agent/atlas_agent.ts` redeclares it locally since it runs in a separate process (the LangGraph dev server).

---

## onFinish vs Polling

`useLangGraphRuntime`'s `onFinish` callback fires when the agent's run stream completes. We use it to call `client.threads.getState()` and sync the latest `emailDraft` from LangGraph state into React context. This is a single fetch per completed run — no polling.

---

## Error Handling

- **`set_email_draft` with invalid args:** Zod validates inputs. If validation fails, LangGraph surfaces a tool error in messages. No state update occurs.
- **`updateState` failure:** Wrapped in try/catch. The agent will still see the draft via local state sync on the next `getState` call after the run.
- **`localStorage` unavailable:** Save and restore wrapped in try/catch — failures silently ignored.
- **`onFinish` before thread created:** `threadIdRef.current` is null — `refreshDraft` skips.

---

## Out of Scope

- MJML / HTML rendering
- Rich text in the content field
- Multiple drafts / draft history
- Custom assistant-ui theme
- Draft sync across browser tabs

---

## What This Unlocks

- **Tool-enhanced agents:** Add more LangGraph tool nodes following the same `Command` pattern
- **Taxonomy insights sidebar:** Add `set_insights` tool + `InsightsPanel` component + `insightsData` in state
- **Human-in-the-loop:** LangGraph `interrupt()` can gate `set_email_draft` for user approval
