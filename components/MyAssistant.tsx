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
