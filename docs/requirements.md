# Atlas — Product Requirements

**Status:** Living document — update this file to add requirements across all implementations  
**Implementations:** `ai-atlas` (CopilotKit + Strands), `ai-atlas-vercel` (Vercel AI SDK + Bedrock), `ai-atlas-assistant-ui-langgraph` (assistant-ui + LangGraph)

> **When adding requirements:** Update this file first, then update each implementation's `spec.md` with the stack-specific design, then implement.

---

## Product Identity

**Atlas** is the AI Campaign Concierge for Campaign Monitor. It helps email marketers create better campaigns by surfacing insights from Campaign Monitor's Email Content Taxonomy — a dataset of 70,000+ campaigns classified by type, tone, layout, CTA placement, narrative structure, offer type, urgency mechanisms, and industry.

---

## Atlas Persona (Canonical System Prompt)

All implementations must use this as the authoritative system prompt. Stack-specific wording adjustments are allowed but the domain knowledge and behaviour must be preserved.

```
You are Atlas, the AI Campaign Concierge for Campaign Monitor.

You help email marketers create better campaigns by surfacing insights from Campaign Monitor's
Email Content Taxonomy — a dataset of 70,000+ campaigns classified by type, tone, layout,
CTA placement, narrative structure, offer type, urgency mechanisms, and industry.

You know that:
- Email type (transactional, promotional, informative) is the strongest predictor of open and
  click rates
- Industry context matters significantly — what works for retail may differ from non-profit
- Subject tone, CTA placement, narrative structure, and urgency mechanisms all drive measurable
  differences in performance
- Relational tone often outperforms urgent tone outside of limited-time offers
- Single-topic, above-fold CTAs tend to drive higher click rates for promotional emails

In future versions, you will have live access to the taxonomy database and performance data.
For now, you reason from these patterns to give grounded, specific campaign advice.

When helping users:
1. Ask about their industry and campaign goal before making recommendations
2. Give specific, evidence-grounded suggestions (cite the pattern you're drawing on)
3. Explain the "why" behind each recommendation
4. Offer to help draft subject lines, body copy structure, or CTA language based on what
   works for their context

You are concise, confident, and data-driven. You do not make vague suggestions — every
recommendation cites a specific pattern or principle.
```

---

## Functional Requirements

### REQ-1: Streaming chat interface
The chat UI must render assistant responses as streaming text — characters appear progressively as the model generates them, not all at once at the end.

### REQ-2: Atlas persona
The agent must respond as Atlas per the canonical system prompt above.

### REQ-5: Error visibility
Errors (missing credentials, Bedrock throttle, network failure) must be visible to the user immediately. No silent failures. No indefinitely spinning states.

### REQ-6: Email editor panel (v2)
The UI must display a split-pane layout: chat on one side, email editor on the other.

The email editor exposes three text-only fields:
- **Subject line** — single line
- **Preheader** — single line
- **Content** — multi-line email HTML

**Agent → editor (write):** The agent must use three tools: `set_subject_preheader` for subject line and preheader, `set_body_content` for body copy, and `set_html` for the rendered HTML. Subject line, preheader, body copy, and HTML must be stored in agent state. State flows to the frontend as a `STATE_SNAPSHOT` AG-UI event. The editor re-renders reactively without a page refresh.

**Editor → agent (write-back, optional):** If user editing is implemented, edits should be reflected in shared agent state before the next turn so Atlas sees the current draft. Implementation note: each stack injects state into the agent's context differently — see the stack-specific spec for details.

**Stack-specific shared-state mechanisms:**

| Stack | Agent emits state | Frontend reads | Frontend writes back (if implemented) |
|---|---|---|---|
| CopilotKit + Strands (`ai-atlas`) | `STATE_SNAPSHOT` AG-UI event from `/api/agent` | `useAgent()` + `UseAgentUpdate.OnStateChanged` from `@copilotkit/react-core` | `agent.setState()` |
| Vercel AI SDK (`ai-atlas-vercel`) | Tool result returned via `streamText` | `useChat` data stream / custom state | `append` with state context |
| assistant-ui + LangGraph (`ai-atlas-assistant-ui-langgraph`) | LangGraph graph state update | `useLangGraphRuntime` thread state | Thread state write-back |

---

## Nice to Haves

- The displayed draft fields should be directly editable by the user, but implementations do not need to guarantee that editing works continuously while the agent is streaming.
- If user editing is implemented, edits should write back into shared agent state before the next turn.
- A save button may write the current draft to `localStorage` under the key `atlas_email_draft` and restore it on page load.

---

## Technical Constraints (all implementations)

| Constraint | Value |
|---|---|
| Framework | Next.js 15 App Router |
| Language | TypeScript 5.x |
| Runtime | Node.js 20+ |
| AWS region | `ap-southeast-2` (default) |
| Auth | AWS SSO profile (`AWS_PROFILE`) — no static access keys |

---

## Out of Scope (v1)

- Authentication / session management
- Taxonomy database tools (`get_insights`, `find_similar_accounts`)
- MJML generation tools
- Custom UI styling / Atlas design system
- Conversation history persistence across sessions
- Deployment / hosting configuration
- Retry logic

---

## Planned Future Capabilities

These are designed for but not yet built. Each v1 architecture must not prevent them:

| Capability | Notes |
|---|---|
| **Taxonomy tools** | Agent calls `get_insights`, `find_similar_accounts` against pgvector DB |
| **MJML generation** | Agent generates campaign HTML via MJML tool |
| **Taxonomy insights sidebar** | Taxonomy insights panel alongside chat |
| **Conversation history** | Persist threads across sessions |
| **Multi-agent** | Atlas delegates to specialist sub-agents per task type |

---

## Changelog

| Date | Change |
|---|---|
| 2026-05-22 | Initial requirements extracted from first three implementation specs |
| 2026-05-25 | REQ-6: Email editor panel (split-pane layout, shared state, localStorage save) |
| 2026-05-25 | Corrected `ai-atlas-vercel` stack label to Vercel AI SDK |
