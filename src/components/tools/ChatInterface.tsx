import React, {
  useState,
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  View,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { P, Small, Muted } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Ionicons } from "@expo/vector-icons";
import { Message } from "@langchain/langgraph-sdk";
import { useStream } from "@langchain/langgraph-sdk/react";
import Markdown from "react-native-markdown-display";
import TavilySearchResults from "./tavily/TavilySearchResults";
import {
  parseTavilySearchResults,
  isTavilySearchToolCall,
  getTavilySearchQuery,
} from "@/utils/parseToolResponses";

// Add this export interface for the ref
export interface ChatInterfaceRef {
  sendMessage: (text: string) => void;
}

interface ChatInterfaceProps {
  onSendMessage?: (message: string) => void;
  aiModel?: string;
}

const ChatInterface = forwardRef<ChatInterfaceRef, ChatInterfaceProps>(
  ({ onSendMessage, aiModel = "AI Assistant" }, ref) => {
    const { submit, messages, isLoading, error, interrupt } = useStream<
      {
        messages: Message[];
      },
      {}
    >({
      apiUrl: process.env.EXPO_PUBLIC_LANGCHAIN_URL,
      assistantId: "agent",
      messagesKey: "messages",
    });

    console.log({
      messages: JSON.stringify(messages, null, 2),
      isLoading,
      interrupt: JSON.stringify(interrupt, null, 2),
    });

    const [inputText, setInputText] = useState("");
    const scrollViewRef = useRef<ScrollView>(null);

    // Function to handle sending a message
    const handleSendMessage = () => {
      if (inputText.trim() === "") return;
      sendMessage(inputText);
      setInputText("");
    };

    // Expose the sendMessage method via ref
    const sendMessage = (text: string) => {
      submit({ messages: [{ type: "human", content: text }] });

      // Call the onSendMessage prop if provided
      if (onSendMessage) {
        onSendMessage(text);
      }
    };

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
      sendMessage,
    }));

    // Auto-scroll when messages change
    useEffect(() => {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }, [messages, isLoading]);

    // Format timestamp
    const formatTime = (date: Date) => {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    // Get message style based on sender
    const getMessageStyle = (sender: Message["type"]) => {
      switch (sender) {
        case "human":
          return {
            container: "items-end",
            card: "bg-primary",
            text: "text-primary-foreground",
          };
        case "ai":
          return {
            container: "items-start",
            card: "bg-card",
            text: "text-card-foreground",
          };
        case "system":
          return {
            container: "items-center",
            card: "bg-muted border-dashed",
            text: "text-muted-foreground text-sm",
          };
        case "tool":
          return {
            container: "items-start w-full",
            card: "bg-muted w-full",
            text: "text-muted-foreground text-sm",
          };
        default:
          return {
            container: "items-start",
            card: "bg-card",
            text: "text-card-foreground",
          };
      }
    };

    // Find the associated tool call for a tool response
    const findAssociatedToolCall = (
      toolMessage: Message
    ): Message | undefined => {
      if (toolMessage.type !== "tool") return undefined;

      const toolCallId = (toolMessage as any).tool_call_id;
      if (!toolCallId) return undefined;

      // Look for the AI message that made this tool call
      return messages.find((msg) => {
        if (msg.type !== "ai") return false;

        const toolCalls = (msg as any).additional_kwargs?.tool_calls;
        if (!toolCalls || !Array.isArray(toolCalls)) return false;

        return toolCalls.some((call: any) => call.id === toolCallId);
      });
    };

    // Render a message based on its type and content
    const renderMessageContent = (message: Message) => {
      // Check if this is a Tavily search result
      const searchResults = parseTavilySearchResults(message);
      if (searchResults) {
        // Find the associated tool call to get the query
        const toolCallMessage = findAssociatedToolCall(message);
        const query = toolCallMessage
          ? getTavilySearchQuery(toolCallMessage)
          : undefined;

        return <TavilySearchResults results={searchResults} query={query} />;
      }

      // Check if this is a Tavily search tool call
      if (isTavilySearchToolCall(message)) {
        const query = getTavilySearchQuery(message);
        return (
          <View className="flex-row items-center">
            <Ionicons name="search" size={16} color="#6366f1" />
            <Small className="ml-2 text-muted-foreground">
              Searching for: {query || "information"}
            </Small>
          </View>
        );
      }

      // Render AI messages with markdown
      if (message.type === "ai") {
        return (
          <Markdown style={markdownStyles}>
            {message.content.toString()}
          </Markdown>
        );
      }

      // Default rendering for other message types
      return (
        <P className={getMessageStyle(message.type).text}>
          {message.content.toString()}
        </P>
      );
    };

    // Markdown style configuration

    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="flex-1 bg-background">
          {/* Chat messages */}
          <ScrollView
            ref={scrollViewRef}
            className="flex-1 px-4"
            contentContainerStyle={{ paddingVertical: 16 }}
            onContentSizeChange={() =>
              scrollViewRef.current?.scrollToEnd({ animated: true })
            }
          >
            {messages.map((message) => {
              const style = getMessageStyle(message.type);

              return (
                <View key={message.id} className={cn("mb-4", style.container)}>
                  <Card className={cn("max-w-[80%]", style.card)}>
                    <CardContent className="p-3">
                      {renderMessageContent(message)}
                    </CardContent>
                  </Card>
                  {message.type !== "system" && message.type !== "tool" && (
                    <Muted className="mt-1 px-2">
                      {message.type === "ai" ? aiModel : "You"} •{" "}
                      {new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Muted>
                  )}
                </View>
              );
            })}

            {/* Typing indicator */}
            {isLoading && (
              <View className="mb-4 items-start">
                <Card className="bg-card max-w-[80%]">
                  <CardContent className="p-3 flex-row items-center">
                    <ActivityIndicator size="small" color="#666" />
                    <Small className="ml-2 text-muted-foreground">
                      {aiModel} is typing...
                    </Small>
                  </CardContent>
                </Card>
              </View>
            )}
          </ScrollView>

          {/* Input area */}
          <View className="border-t border-border p-4 bg-background">
            <View className="flex-row items-center">
              <View className="flex-1 mr-2 bg-muted rounded-md border border-input">
                <TextInput
                  className="p-3 text-foreground"
                  placeholder="Type a message..."
                  placeholderTextColor="hsl(var(--muted-foreground))"
                  value={inputText}
                  onChangeText={setInputText}
                  multiline
                  onSubmitEditing={handleSendMessage}
                  returnKeyType="send"
                />
              </View>
              <Button
                variant="default"
                size="icon"
                onPress={handleSendMessage}
                className="h-12 w-12 rounded-full"
              >
                <Ionicons name="send" size={20} color="white" />
              </Button>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }
);

export default ChatInterface;
const markdownStyles = {
  body: {
    color: "inherit",
  },
  heading1: {
    fontSize: 24,
    marginTop: 12,
    marginBottom: 8,
    fontWeight: "bold",
  },
  heading2: {
    fontSize: 20,
    marginTop: 10,
    marginBottom: 8,
    fontWeight: "bold",
  },
  heading3: {
    fontSize: 18,
    marginTop: 8,
    marginBottom: 6,
    fontWeight: "bold",
  },
  paragraph: {
    marginTop: 4,
    marginBottom: 8,
    lineHeight: 22,
  },
  code_block: {
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    padding: 12,
    borderRadius: 6,
    marginTop: 8,
    marginBottom: 8,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    fontSize: 14,
  },
  code_inline: {
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    padding: 4,
    borderRadius: 4,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    fontSize: 14,
  },
};
