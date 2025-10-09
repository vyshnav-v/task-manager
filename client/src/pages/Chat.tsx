import { useState, useEffect, useRef } from "react";
import { Send, Loader2, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useSocket } from "../hooks/useSocket";
import { chatService } from "../services/chatService";
import { useAuthStore } from "../stores/authStore";
import { useFetch } from "../hooks";
import type { Message } from "../types";

const DEFAULT_ROOM = "general";

const Chat = () => {
  const socket = useSocket();
  const { user } = useAuthStore();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: fetchedMessages, isLoading } = useFetch<Message[]>({
    fetchFn: () => chatService.getMessages(DEFAULT_ROOM),
    dependencies: [],
    showErrorToast: true,
  });

  // Set messages once when data is fetched and scroll to bottom
  useEffect(() => {
    if (fetchedMessages && fetchedMessages.length > 0) {
      setMessages(fetchedMessages);
      // Use multiple methods to ensure scroll happens
      setTimeout(() => {
        scrollToBottom(false); // Instant scroll on load
      }, 50);
      setTimeout(() => {
        scrollToBottom(false); // Second attempt to ensure it worked
      }, 200);
    }
  }, [fetchedMessages]);

  useEffect(() => {
    if (socket) {
      // Join room
      socket.emit("joinRoom", DEFAULT_ROOM);

      // Listen for new messages
      socket.on("newMessage", (newMessage: Message) => {
        setMessages((prev) => [...prev, newMessage]);
        scrollToBottom();
      });

      // Listen for typing indicators
      socket.on("userTyping", (data: { username: string }) => {
        setTypingUsers((prev) =>
          prev.includes(data.username) ? prev : [...prev, data.username]
        );
      });

      socket.on("userStopTyping", (data: { username: string }) => {
        setTypingUsers((prev) => prev.filter((u) => u !== data.username));
      });

      return () => {
        socket.emit("leaveRoom", DEFAULT_ROOM);
        socket.off("newMessage");
        socket.off("userTyping");
        socket.off("userStopTyping");
      };
    }
  }, [socket]);

  const scrollToBottom = (smooth = true) => {
    // Use requestAnimationFrame to ensure DOM is updated
    requestAnimationFrame(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({
          behavior: smooth ? "smooth" : "auto",
          block: "end",
        });
      }
    });
  };

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom(true);
    }
  }, [messages.length]); // Only when count changes, not content

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!message.trim()) return;

    const messageContent = message.trim();
    setMessage("");

    // Stop typing indicator
    if (socket) {
      socket.emit("stopTyping", {
        room: DEFAULT_ROOM,
        username: user?.username,
      });
    }

    try {
      const response = await chatService.sendMessage({
        room: DEFAULT_ROOM,
        content: messageContent,
      });

      if (response.data && socket) {
        // Emit socket event for real-time update
        socket.emit("newMessage", response.data);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
      setMessage(messageContent); // Restore message on error
    }
  };

  const handleTyping = () => {
    if (!isTyping && socket) {
      setIsTyping(true);
      socket.emit("typing", { room: DEFAULT_ROOM, username: user?.username });

      // Stop typing after 3 seconds of inactivity
      setTimeout(() => {
        setIsTyping(false);
        socket.emit("stopTyping", {
          room: DEFAULT_ROOM,
          username: user?.username,
        });
      }, 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Chat</h1>
          <p className="text-gray-600 mt-2">Real-time messaging</p>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Users size={20} />
          <span className="text-sm">Room: {DEFAULT_ROOM}</span>
        </div>
      </div>

      {/* Chat Box */}
      <div className="card h-[600px] flex flex-col">
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-gray-50 rounded-lg">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 size={48} className="animate-spin text-primary-600" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500">
                No messages yet. Start a conversation!
              </p>
            </div>
          ) : (
            <>
              {messages.map((msg, index) => {
                // Backend returns populated sender with _id, frontend user has id
                const senderId = (msg.sender as any)._id || msg.sender.id;
                const isMine = senderId === user?.id;
                return (
                  <div
                    key={msg._id || index}
                    className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                        isMine
                          ? "bg-primary-600 text-white"
                          : "bg-white border border-gray-200"
                      }`}
                    >
                      {!isMine && (
                        <p className="font-semibold text-sm mb-1 text-gray-700">
                          {msg.sender.username}
                        </p>
                      )}
                      <p className={isMine ? "text-white" : "text-gray-900"}>
                        {msg.content}
                      </p>
                      <p
                        className={`text-xs mt-1 ${
                          isMine ? "text-primary-100" : "text-gray-500"
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}

          {/* Typing Indicator */}
          {typingUsers.length > 0 && (
            <div className="flex items-center gap-2 text-gray-500 text-sm italic">
              <Loader2 size={16} className="animate-spin" />
              {typingUsers.join(", ")} {typingUsers.length > 1 ? "are" : "is"}{" "}
              typing...
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              handleTyping();
            }}
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message..."
            className="input-field"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!message.trim() || isLoading}
            className="btn-primary"
          >
            <Send size={20} />
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-2 text-center">
          🔄 Real-time messaging powered by Socket.io
        </p>
      </div>
    </div>
  );
};

export default Chat;
