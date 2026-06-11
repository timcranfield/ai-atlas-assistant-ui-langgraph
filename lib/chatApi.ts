import { Client } from "@langchain/langgraph-sdk";

export const createClient = () => {
  const envUrl = process.env["NEXT_PUBLIC_LANGGRAPH_API_URL"];
  // LangGraph SDK requires an absolute URL — resolve relative "/api" against origin in the browser
  const apiUrl =
    envUrl ??
    (typeof window !== "undefined" ? `${window.location.origin}/api` : "/api");
  return new Client({ apiUrl });
};
