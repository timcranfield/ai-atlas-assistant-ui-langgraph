# Email Editor Panel Implementation Plan (assistant-ui + LangGraph)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a split-pane email editor alongside the Atlas chat — agent populates fields via `set_email_draft` tool, user edits directly, state syncs bidirectionally via LangGraph thread state.

**Architecture:** The LangGraph agent state is extended with an `emailDraft` field. The `set_email_draft` tool updates state via `Command`. The frontend uses `eventHandlers.onValues` in `useLangGraphRuntime` to receive state updates as they stream in. User edits are written back to LangGraph state via `client.threads.updateState()` when the user saves. `EmailDraftContext` distributes draft state to both `MyAssistant` and `EmailEditor`.

**Tech Stack:** `@langchain/langgraph` (`Annotation`, `Command`, `ToolNode`), `@langchain/core/tools` (`tool`), `@assistant-ui/react-langgraph` (`useLangGraphRuntime`, `eventHandlers.onValues`), `@langchain/langgraph-sdk` (`client.threads.updateState`), Tailwind CSS.

**Design spec:** `docs/superpowers/specs/2026-05-25-email-editor-design.md`

---

## File Map

| File | Action | Purpose |
|---|---|---|
| `agent/atlas_agent.ts` | Modify | Extend state with `emailDraft`; add `set_email_draft` tool + `ToolNode`; conditional routing; inject draft into system prompt |
| `components/EmailDraftContext.tsx` | Create | React context + provider for email draft state |
| `components/MyAssistant.tsx` | Modify | Store `threadIdRef`; `eventHandlers.onValues` to receive agent draft updates; wrap in `EmailDraftProvider` |
| `components/EmailEditor.tsx` | Create | Editor panel using Tailwind; reads from context; writes to LangGraph state via `updateState` |
| `app/page.tsx` | Modify | Split-pane layout: Thread pane + EmailEditor pane |

No test framework is configured (no `package.json` test script). Verification is `npx tsc --noEmit` and the LangGraph dev server.

---

## Task 1: Extend LangGraph agent with emailDraft state and set_email_draft tool

**Files:**
- Modify: `agent/atlas_agent.ts`

Current state: uses `MessagesAnnotation` only; `callModel` takes fixed system prompt; single node graph with direct edges.

- [ ] **Step 1: Read the current file**

```bash
cat agent/atlas_agent.ts
```

- [ ] **Step 2: Replace `agent/atlas_agent.ts` with the updated version**

```typescript
import {
  StateGraph,
  MessagesAnnotation,
  Annotation,
  Command,
  START,
  END,
} from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { ChatBedrockConverse } from "@langchain/aws";
import { SystemMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";

const ATLAS_SYSTEM_PROMPT = `You are Atlas, the AI Campaign Concierge for Campaign Monitor.

You are an expert in email marketing performance, grounded in Campaign Monitor's Email Content Taxonomy — a classification system that analyses campaigns by type, tone, layout, CTA placement, narrative structure, and industry.

You help users understand what drives open and click rates for their industry and guide them toward better campaigns. You are data-driven, concise, and specific. You acknowledge that you will gain live data access to the taxonomy and campaign performance database in future versions.

You have access to an email editor panel that the user can see alongside this chat. Use the set_email_draft tool to populate or revise the subject line, preheader, and body content whenever you have a concrete suggestion. Always call set_email_draft when you recommend specific copy — do not just describe it in the chat.`;

export interface EmailDraft {
  subject: string;
  preheader: string;
  content: string;
}

// Extend MessagesAnnotation to include emailDraft in the graph state.
const StateAnnotation = Annotation.Root({
  ...MessagesAnnotation.spec,
  emailDraft: Annotation<EmailDraft | null>({
    reducer: (_current, next) => (next !== undefined ? next : null),
    default: () => null,
  }),
});

const setEmailDraftTool = tool(
  async (input: EmailDraft) => {
    // Command updates graph state beyond the messages field.
    return new Command({ update: { emailDraft: input } });
  },
  {
    name: "set_email_draft",
    description:
      "Update the email draft fields shown in the editor panel. " +
      "Call this whenever you want to suggest or revise the subject line, preheader, or body content.",
    schema: z.object({
      subject: z.string().describe("The email subject line"),
      preheader: z
        .string()
        .describe("The email preheader shown after the subject in inbox previews"),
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

// Route back to tools node if the model emitted tool calls; otherwise end.
function routeModelOutput(state: typeof StateAnnotation.State): "tools" | typeof END {
  const last = state.messages[state.messages.length - 1];
  if ("tool_calls" in last && Array.isArray(last.tool_calls) && last.tool_calls.length > 0) {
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

- [ ] **Step 3: Restart the LangGraph dev server to pick up agent changes**

```bash
# In a separate terminal (if dev server is running, stop and restart):
cd agent
npx @langchain/langgraph-cli dev
# Starts at http://localhost:2024
```

If the LangGraph dev server is not currently running, just note that it needs to be running for the smoke test. No automated way to verify the agent compiles without it.

- [ ] **Step 4: Commit**

```bash
git add agent/atlas_agent.ts
git commit -m "feat: extend LangGraph state with emailDraft; add set_email_draft tool node"
```

---

## Task 2: EmailDraftContext React context

**Files:**
- Create: `components/EmailDraftContext.tsx`

- [ ] **Step 1: Create `components/EmailDraftContext.tsx`**

```typescript
"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export interface EmailDraft {
  subject: string;
  preheader: string;
  content: string;
}

interface EmailDraftContextValue {
  draft: EmailDraft;
  setDraft: (draft: EmailDraft) => void;
}

const EMPTY_DRAFT: EmailDraft = { subject: "", preheader: "", content: "" };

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

export function useEmailDraft(): EmailDraftContextValue {
  return useContext(EmailDraftContext);
}
```

- [ ] **Step 2: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/EmailDraftContext.tsx
git commit -m "feat: add EmailDraftContext for sharing email draft state"
```

---

## Task 3: Update MyAssistant.tsx — threadIdRef, onValues handler, EmailDraftProvider

**Files:**
- Modify: `components/MyAssistant.tsx`

Current state: `MyAssistant` creates threads, loads messages, wraps `<Thread />` in `AssistantRuntimeProvider`. No email draft awareness.

- [ ] **Step 1: Read the current file**

```bash
cat components/MyAssistant.tsx
```

- [ ] **Step 2: Replace `components/MyAssistant.tsx`**

```typescript
"use client";

import { useMemo, useRef } from "react";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import {
  unstable_createLangGraphStream,
  useLangGraphRuntime,
  type LangChainMessage,
} from "@assistant-ui/react-langgraph";
import { Thread } from "@/components/assistant-ui/thread";
import { EmailEditor } from "@/components/EmailEditor";
import {
  EmailDraftProvider,
  useEmailDraft,
  type EmailDraft,
} from "@/components/EmailDraftContext";
import { createClient } from "@/lib/chatApi";

const ASSISTANT_ID = process.env["NEXT_PUBLIC_LANGGRAPH_ASSISTANT_ID"]!;

// Inner component has access to EmailDraftContext (provider is in MyAssistant below)
function AtlasInner() {
  const client = useMemo(() => createClient(), []);
  const threadIdRef = useRef<string | null>(null);
  const { setDraft } = useEmailDraft();

  const stream = useMemo(
    () => unstable_createLangGraphStream({ client, assistantId: ASSISTANT_ID }),
    [client],
  );

  const runtime = useLangGraphRuntime({
    unstable_allowCancellation: true,
    stream,
    create: async () => {
      const { thread_id } = await client.threads.create();
      threadIdRef.current = thread_id;
      return { externalId: thread_id };
    },
    load: async (externalId: string) => {
      threadIdRef.current = externalId;
      const state = await client.threads.getState<{
        messages: LangChainMessage[];
        emailDraft?: EmailDraft | null;
      }>(externalId);
      if (state.values.emailDraft) {
        setDraft(state.values.emailDraft);
      }
      return {
        messages: state.values.messages,
        interrupts: state.tasks[0]?.interrupts,
      };
    },
    eventHandlers: {
      // Fires on each LangGraph state values event during streaming.
      // This is how we detect when the agent has updated emailDraft via set_email_draft.
      onValues: (values) => {
        const state = values as { emailDraft?: EmailDraft | null };
        if (state.emailDraft) {
          setDraft(state.emailDraft);
        }
      },
    },
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div style={{ display: "flex", flex: 1, minHeight: 0, overflow: "hidden" }}>
        <main style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
          <Thread />
        </main>
        <aside style={{ width: "380px", flexShrink: 0 }}>
          <EmailEditor threadIdRef={threadIdRef} client={client} />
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

- [ ] **Step 3: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors. If `@/components/EmailEditor` import fails, that's expected — Task 4 creates it.

- [ ] **Step 4: Commit**

```bash
git add components/MyAssistant.tsx
git commit -m "feat: update MyAssistant with threadIdRef, onValues draft sync, EmailDraftProvider"
```

---

## Task 4: EmailEditor component

**Files:**
- Create: `components/EmailEditor.tsx`

- [ ] **Step 1: Create `components/EmailEditor.tsx`**

```typescript
"use client";

import { useEffect, useRef } from "react";
import type { Client } from "@langchain/langgraph-sdk";
import { useEmailDraft, type EmailDraft } from "@/components/EmailDraftContext";

const STORAGE_KEY = "atlas_email_draft";

interface Props {
  threadIdRef: React.RefObject<string | null>;
  client: Client;
}

export function EmailEditor({ threadIdRef, client }: Props) {
  const { draft, setDraft } = useEmailDraft();
  const restoredRef = useRef(false);

  // Restore from localStorage once on mount
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setDraft(JSON.parse(saved) as EmailDraft);
    } catch { /* ignore malformed localStorage */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateField(field: keyof EmailDraft, value: string) {
    setDraft({ ...draft, [field]: value });
  }

  async function handleSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch { /* ignore quota errors */ }
    if (threadIdRef.current) {
      try {
        await client.threads.updateState(threadIdRef.current, {
          values: { emailDraft: draft },
        });
      } catch { /* non-blocking — agent reads draft from state on next turn */ }
    }
  }

  return (
    <div className="flex flex-col h-full p-5 gap-4 bg-gray-50 border-l border-gray-200">
      <h2 className="text-sm font-semibold text-gray-900 m-0">Email Draft</h2>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="field-subject"
          className="text-xs font-semibold uppercase tracking-wide text-gray-500"
        >
          Subject line
        </label>
        <input
          id="field-subject"
          type="text"
          value={draft.subject}
          onChange={(e) => updateField("subject", e.target.value)}
          placeholder="Enter subject line…"
          className="px-2.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 bg-white focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="field-preheader"
          className="text-xs font-semibold uppercase tracking-wide text-gray-500"
        >
          Preheader
        </label>
        <input
          id="field-preheader"
          type="text"
          value={draft.preheader}
          onChange={(e) => updateField("preheader", e.target.value)}
          placeholder="Enter preheader text…"
          className="px-2.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 bg-white focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex flex-col gap-1.5 flex-1 min-h-0">
        <label
          htmlFor="field-content"
          className="text-xs font-semibold uppercase tracking-wide text-gray-500"
        >
          Content
        </label>
        <textarea
          id="field-content"
          value={draft.content}
          onChange={(e) => updateField("content", e.target.value)}
          placeholder="Enter email body content…"
          className="flex-1 px-2.5 py-2 border border-gray-300 rounded-md text-sm text-gray-900 bg-white resize-none focus:outline-none focus:border-blue-500 min-h-[120px]"
        />
      </div>

      <button
        onClick={handleSave}
        className="flex-shrink-0 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-semibold cursor-pointer hover:bg-blue-700 border-none"
      >
        Save draft
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Type-check the whole project**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/EmailEditor.tsx
git commit -m "feat: add EmailEditor with Tailwind styles, context integration, and LangGraph updateState"
```

---

## Task 5: Split-pane layout in app/page.tsx

**Files:**
- Modify: `app/page.tsx`

Current state: `app/page.tsx` renders `<MyAssistant />` in a `div.h-screen`. The split-pane layout actually lives inside `MyAssistant` (in `AtlasInner`) after Task 3. However, `page.tsx` needs to give `MyAssistant` the correct flex context to fill the viewport.

- [ ] **Step 1: Read the current file**

```bash
cat app/page.tsx
```

- [ ] **Step 2: Replace `app/page.tsx`**

```tsx
import { MyAssistant } from "@/components/MyAssistant";

export default function Home() {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <MyAssistant />
    </div>
  );
}
```

The `MyAssistant` component (updated in Task 3) renders the split-pane layout with `flex: 1` internally. `page.tsx` just provides the `h-screen flex flex-col` shell.

- [ ] **Step 3: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx
git commit -m "feat: update page layout to give MyAssistant full-height flex context"
```

---

## Task 6: Smoke test

No automated test framework is configured. Verify manually.

- [ ] **Step 1: Start the LangGraph dev server**

```bash
cd agent && npx @langchain/langgraph-cli dev
# Starts at http://localhost:2024
```

- [ ] **Step 2: Start the Next.js dev server (new terminal)**

```bash
npm run dev
# Starts at http://localhost:4007
```

Expected: both servers start with no errors.

- [ ] **Step 3: Verify split-pane layout**

Open http://localhost:4007. The page should show:
- Left pane: assistant-ui Thread with Atlas welcome message
- Right pane (380px): "Email Draft" heading, Subject line input, Preheader input, Content textarea, Save draft button

All fields are empty on first load.

- [ ] **Step 4: Verify localStorage restore**

Type something in the Subject field, click "Save draft". Reload the page. The subject should restore automatically.

- [ ] **Step 5: Verify agent populates the editor**

In the chat, send: *"Write me a subject line and preheader for a promotional email for a retail brand announcing a 20% off sale."*

Expected: Atlas calls `set_email_draft` → the editor fields populate with Atlas's suggestion. (The `onValues` event fires during streaming, so the editor updates as the tool run completes.)

- [ ] **Step 6: Verify agent reads user edits**

Edit the subject line manually in the editor. Click "Save draft" (this writes to LangGraph state). Send: *"Can you improve the preheader to match the updated subject?"*

Expected: Atlas's response references the subject you typed (confirming it read from LangGraph state).

- [ ] **Step 7: Commit**

```bash
git add -A
git status  # confirm only expected files changed
git commit -m "chore: smoke test passed — email editor working end-to-end (assistant-ui + LangGraph)"
```
