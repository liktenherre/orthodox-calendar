## Technologies

The application is built using the following technologies:

- **React Native**: Cross-platform mobile application framework
- **Expo**: Platform for making universal native apps
- **TypeScript**: Typed superset of JavaScript
- **tRPC**: End-to-end typesafe API layer
- **React Query**: Data fetching and state management
- **NativeWind/Tailwind CSS**: Utility-first CSS framework for styling
- **Expo Router**: File-based routing for Expo apps
- **Jest & Testing library**: integration tests adapted for Expo Router

## Installation

Follow these steps to set up the project locally:

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd orthodox-calendar
   ```

2. **Install dependencies**

   ```bash
   bun install
   ```

3. **Start the development server**

   ```bash
   bun run start
   ```

4. **Run on a device or emulator**
   - Press `i` to run on iOS simulator
   - Press `a` to run on Android emulator
   - Or scan the QR code with the Expo Go app on your physical device

## Testing

Run the tests with:

```bash
bun run test
```

# AI Chat Interface

This project implements a modern, well-designed chat interface for LLM interactions (like Claude AI or ChatGPT) in a React Native application.

## Features

- Clean, modern UI with a responsive design
- Support for different message types (user, AI, system, error)
- Typing indicators
- Model selector dropdown
- Example prompts for quick interactions
- Timestamp display for messages
- Auto-scrolling to the latest messages

## Components

### ChatInterface

The main component that handles the chat functionality. It includes:

- Message list with different styling for each message type
- Input field for typing messages
- Send button
- Typing indicator
- Auto-scrolling

#### Props

- `onSendMessage`: Callback function that receives the message text when a message is sent
- `aiModel`: String representing the name of the AI model being used

#### Ref Methods

The component exposes a ref with the following methods:

- `sendMessage(text: string)`: Programmatically send a message

### ChatScreen

A screen component that uses the ChatInterface and adds:

- Header with model selector
- Model selection dropdown
- Example prompts that can be clicked to start a conversation

## Usage

```tsx
import ChatInterface from "@/components/tools/ChatInterface";

// Basic usage
<ChatInterface onSendMessage={(message) => console.log(message)} />

// With model name
<ChatInterface
  onSendMessage={(message) => console.log(message)}
  aiModel="Claude 3 Opus"
/>

// Using the ref to programmatically send messages
const chatRef = useRef<ChatInterfaceRef>(null);

// Later in your code:
chatRef.current?.sendMessage("Hello, AI!");

<ChatInterface
  ref={chatRef}
  onSendMessage={(message) => console.log(message)}
/>
```

## Implementation Notes

This is currently a mock implementation with simulated responses. To connect to a real AI backend:

1. Replace the mock response in the `handleSendMessage` method with an actual API call
2. Update the `ChatScreen` component to handle the real API responses
3. Implement proper error handling for API failures

## Customization

The interface uses the existing theme from the application, leveraging components like:

- Typography components (H2, P, Small, Muted)
- Card components
- Button components

To customize the appearance, modify the className strings which use NativeWind/Tailwind CSS classes.

TODO:

- fix fonts,
- better header
-
