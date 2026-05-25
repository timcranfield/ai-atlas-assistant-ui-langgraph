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
