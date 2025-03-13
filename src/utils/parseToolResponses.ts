import { Message } from "@langchain/langgraph-sdk";

// Define the structure of a search result
export interface SearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
  raw_content: string | null;
}

// Define the structure of a tool call
interface ToolCall {
  function?: {
    name?: string;
    arguments?: string;
  };
  name?: string;
  args?: any;
}

/**
 * Parse Tavily search results from a tool response
 * @param message The tool message containing Tavily search results
 * @returns An array of search results or null if parsing fails
 */
export const parseTavilySearchResults = (
  message: Message
): SearchResult[] | null => {
  if (message.type !== "tool") {
    return null;
  }

  // Check if this is a Tavily search result
  const toolName = (message as any).name;
  if (!toolName || !toolName.includes("tavily_search")) {
    return null;
  }

  try {
    // Parse the content as JSON
    const results = JSON.parse(message.content.toString());

    // Validate that it's an array of search results
    if (
      Array.isArray(results) &&
      results.length > 0 &&
      results[0].title &&
      results[0].url &&
      results[0].content
    ) {
      return results;
    }

    return null;
  } catch (error) {
    console.error("Failed to parse Tavily search results:", error);
    return null;
  }
};

/**
 * Check if a message is a Tavily search tool call
 * @param message The message to check
 * @returns True if the message is a Tavily search tool call
 */
export const isTavilySearchToolCall = (message: Message): boolean => {
  if (message.type !== "ai") {
    return false;
  }

  // Check if the message has tool calls
  const additionalKwargs = (message as any).additional_kwargs;
  const toolCalls = additionalKwargs?.tool_calls;

  if (!toolCalls || !Array.isArray(toolCalls) || toolCalls.length === 0) {
    return false;
  }

  // Check if any of the tool calls is a Tavily search
  return toolCalls.some((call: ToolCall) => {
    const functionName = call.function?.name;
    const callName = call.name;
    return (
      (functionName && functionName.includes("tavily_search")) ||
      (callName && callName.includes("tavily_search"))
    );
  });
};

/**
 * Get the Tavily search query from a tool call
 * @param message The AI message with a Tavily search tool call
 * @returns The search query or null if not found
 */
export const getTavilySearchQuery = (message: Message): string | null => {
  if (!isTavilySearchToolCall(message)) {
    return null;
  }

  try {
    const additionalKwargs = (message as any).additional_kwargs;
    const toolCalls = additionalKwargs?.tool_calls;

    if (!toolCalls || !Array.isArray(toolCalls)) {
      return null;
    }

    // Find the Tavily search tool call
    const tavilyCall = toolCalls.find((call: ToolCall) => {
      const functionName = call.function?.name;
      const callName = call.name;
      return (
        (functionName && functionName.includes("tavily_search")) ||
        (callName && callName.includes("tavily_search"))
      );
    });

    if (!tavilyCall) {
      return null;
    }

    // Parse the arguments
    let args;
    if (tavilyCall.function?.arguments) {
      args = JSON.parse(tavilyCall.function.arguments);
    } else {
      args = tavilyCall.args;
    }

    return args?.input || args?.query || null;
  } catch (error) {
    console.error("Failed to get Tavily search query:", error);
    return null;
  }
};
