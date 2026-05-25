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
