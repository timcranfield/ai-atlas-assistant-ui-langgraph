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
