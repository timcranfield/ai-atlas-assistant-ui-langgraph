"use client";

import {
  ThreadPrimitive,
  MessagePrimitive,
  ComposerPrimitive,
} from "@assistant-ui/react";

export function Thread() {
  return (
    <ThreadPrimitive.Root className="flex flex-col h-full bg-white">
      <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto p-4 space-y-4">
        <ThreadPrimitive.Empty>
          <div className="flex items-start p-4">
            <div className="max-w-[75%] rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm" style={{ background: '#f5f6f8', color: '#2a2941' }}>
              <p className="m-0 mb-2">Hi! I&apos;m Atlas, your AI Campaign Concierge. I help you create better email campaigns based on what actually works for marketers in your industry.</p>
              <p className="m-0">What kind of campaign are you working on?</p>
            </div>
          </div>
        </ThreadPrimitive.Empty>

        <ThreadPrimitive.Messages
          components={{
            UserMessage,
            AssistantMessage,
          }}
        />
      </ThreadPrimitive.Viewport>

      <div className="border-t border-[#e9ebef] p-4">
        <ComposerPrimitive.Root className="flex items-end gap-2 rounded-xl border border-[#d2d7df] bg-white px-3 py-2 focus-within:border-[#509cf6] focus-within:ring-1 focus-within:ring-[#509cf6]">
          <ComposerPrimitive.Input
            className="flex-1 resize-none bg-transparent text-sm text-[#2a2941] placeholder:text-[#bcc3ce] focus:outline-none min-h-[24px] max-h-[160px]"
            placeholder="Ask Atlas about your campaigns…"
            rows={1}
          />
          <ComposerPrimitive.Send className="shrink-0 rounded-lg bg-[#61962b] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#4d7a21] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            Send
          </ComposerPrimitive.Send>
        </ComposerPrimitive.Root>
      </div>
    </ThreadPrimitive.Root>
  );
}

function UserMessage() {
  return (
    <MessagePrimitive.Root className="flex justify-end">
      <div className="max-w-[75%] rounded-2xl rounded-br-sm bg-[#2a2941] px-4 py-2.5 text-sm text-white">
        <MessagePrimitive.Content />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantMessage() {
  return (
    <MessagePrimitive.Root className="flex justify-start">
      <div className="max-w-[75%] rounded-2xl rounded-bl-sm bg-[#f5f6f8] px-4 py-2.5 text-sm text-[#2a2941]">
        <MessagePrimitive.Content />
      </div>
    </MessagePrimitive.Root>
  );
}
