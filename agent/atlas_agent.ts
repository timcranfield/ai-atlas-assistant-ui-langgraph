import { StateGraph, MessagesAnnotation, START, END } from "@langchain/langgraph";
import { ChatBedrockConverse } from "@langchain/aws";
import { SystemMessage } from "@langchain/core/messages";

const ATLAS_SYSTEM_PROMPT = `You are Atlas, the AI Campaign Concierge for Campaign Monitor.

You are an expert in email marketing performance, grounded in Campaign Monitor's Email Content Taxonomy — a classification system that analyses campaigns by type, tone, layout, CTA placement, narrative structure, and industry.

You help users understand what drives open and click rates for their industry and guide them toward better campaigns. You are data-driven, concise, and specific. You acknowledge that you will gain live data access to the taxonomy and campaign performance database in future versions.`;

const model = new ChatBedrockConverse({
  model: "global.anthropic.claude-sonnet-4-6",
  region: process.env["AWS_REGION"] ?? "us-east-1",
});

const callModel = async (state: typeof MessagesAnnotation.State) => {
  const response = await model.invoke([
    new SystemMessage(ATLAS_SYSTEM_PROMPT),
    ...state.messages,
  ]);
  return { messages: [response] };
};

export const graph = new StateGraph(MessagesAnnotation)
  .addNode("model", callModel)
  .addEdge(START, "model")
  .addEdge("model", END)
  .compile();
