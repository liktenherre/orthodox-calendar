import React, { useState, useRef } from "react";
import { View, SafeAreaView, TouchableOpacity, ScrollView } from "react-native";
import { H2, P, Small } from "@/components/ui/typography";
import ChatInterface, {
  ChatInterfaceRef,
} from "@/components/tools/ChatInterface";
import { Card, CardContent } from "@/components/ui/card";
import { Ionicons } from "@expo/vector-icons";
import { AiIntentActionView } from "~/modules/ai-intent-action";

// Available AI models
const AI_MODELS = [
  { id: "claude", name: "Claude" },
  { id: "gpt4", name: "GPT-4" },
  { id: "gemini", name: "Gemini" },
];

// Example prompts
const EXAMPLE_PROMPTS = [
  "What can you help me with?",
  "Write a short story about a robot learning to paint.",
  "Explain quantum computing in simple terms.",
  "Help me debug a React component that's not rendering correctly.",
];

const ChatScreen = () => {
  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0]);
  const [showModelSelector, setShowModelSelector] = useState(false);
  const [showExamples, setShowExamples] = useState(true);
  const chatRef = useRef<ChatInterfaceRef>(null);

  const handleSendMessage = (message: string) => {
    // In a real implementation, this would send the message to the AI backend
    console.log(`Message sent to ${selectedModel.name}:`, message);
    // Hide examples after first message
    setShowExamples(false);
  };

  const handleSelectModel = (model: (typeof AI_MODELS)[0]) => {
    setSelectedModel(model);
    setShowModelSelector(false);
  };

  const handleExamplePrompt = (prompt: string) => {
    if (chatRef.current) {
      chatRef.current.sendMessage(prompt);
      setShowExamples(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1">
        {/* Header */}
        <View className="p-4 border-b border-border flex-row justify-between items-center">
          <H2 className="text-xl border-none pb-0">AI Assistant</H2>
          <TouchableOpacity
            onPress={() => setShowModelSelector(!showModelSelector)}
            className="flex-row items-center"
          >
            <Small className="mr-1 text-primary">{selectedModel.name}</Small>
            <Ionicons
              name={showModelSelector ? "chevron-up" : "chevron-down"}
              size={16}
              color="#0284c7"
            />
          </TouchableOpacity>
        </View>

        {/* Model selector dropdown */}
        {showModelSelector && (
          <View className="border-b border-border bg-card shadow-sm">
            {AI_MODELS.map((model) => (
              <TouchableOpacity
                key={model.id}
                onPress={() => handleSelectModel(model)}
                className={`p-3 ${
                  selectedModel.id === model.id ? "bg-muted" : ""
                }`}
              >
                <P>{model.name}</P>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <AiIntentActionView
          url="https://www.google.com"
          onLoad={() => {}}
          style={{
            width: 100,
            height: 100,
            backgroundColor: "red",
          }}
        />
        {/* Example prompts - shown only when chat is empty */}
        {showExamples && (
          <View className="px-4 py-3">
            <Small className="text-muted-foreground mb-2">Try asking:</Small>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {EXAMPLE_PROMPTS.map((prompt, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleExamplePrompt(prompt)}
                  className="mr-2"
                >
                  <Card className="bg-muted">
                    <CardContent className="py-2 px-3">
                      <Small className="text-foreground">{prompt}</Small>
                    </CardContent>
                  </Card>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Chat interface */}
        <ChatInterface
          ref={chatRef}
          onSendMessage={handleSendMessage}
          aiModel={selectedModel.name}
        />
      </View>
    </SafeAreaView>
  );
};

export default ChatScreen;
