import { useState, useEffect, useRef } from "react";
import { Send, Loader2, Users, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";
import { useSocket } from "../hooks/useSocket";
import { chatService } from "../services/chatService";
import { useAuthStore } from "../stores/authStore";
import type { Message } from "../types";

const DEFAULT_ROOM = "general";
const MESSAGES_PER_PAGE = 10;

const Chat = () => {
  const socket = useSocket();
  const { user } = useAuthStore();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Infinite scroll state
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Load initial messages (most recent)
  useEffect(() => {
    loadMessages(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMessages = async (pageNum: number, isInitial: boolean = false) => {
    if (isInitial) {
      setIsInitialLoad(true);
    } else {
      setIsLoadingMore(true);
    }

    try {
      const response = await chatService.getMessages(DEFAULT_ROOM, {
        page: pageNum,
        limit: MESSAGES_PER_PAGE,
      });

      if (response.data) {
        // Backend returns newest first, so reverse to display oldest-to-newest
        // Also filter out messages with null/undefined sender
        const reversedMessages = [...response.data]
          .filter((m) => m && m.sender)
          .reverse();

        if (isInitial) {
          // Initial load: set messages and scroll to bottom
          setMessages(reversedMessages);
          setTimeout(() => scrollToBottom(false), 100);
        } else {
          // Loading older messages: prepend and maintain scroll position
          const scrollContainer = messagesContainerRef.current;
          const previousScrollHeight = scrollContainer?.scrollHeight || 0;

          // Filter out duplicates based on _id
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m._id));
            const newMessages = reversedMessages.filter(
              (m) => !existingIds.has(m._id)
            );
            return [...newMessages, ...prev];
          });

          // Maintain scroll position after prepending
          requestAnimationFrame(() => {
            if (scrollContainer) {
              const newScrollHeight = scrollContainer.scrollHeight;
              scrollContainer.scrollTop =
                newScrollHeight - previousScrollHeight;
            }
          });
        }

        setHasMore((response as any).pagination?.hasNextPage || false);
        setPage(pageNum);
      }
    } catch (error) {
      console.error("Error loading messages:", error);
      toast.error("Failed to load messages");
    } finally {
      setIsInitialLoad(false);
      setIsLoadingMore(false);
    }
  };

  // Infinite scroll: detect when user scrolls near top
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop } = container;

      // When user scrolls to within 100px of top
      if (scrollTop < 100 && hasMore && !isLoadingMore && !isInitialLoad) {
        loadMessages(page + 1, false);
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, hasMore, isLoadingMore, isInitialLoad]);

  // Socket.io for real-time messages
  useEffect(() => {
    if (socket) {
      socket.emit("joinRoom", DEFAULT_ROOM);

      socket.on("newMessage", (newMessage: Message) => {
        // Only add message if it has a valid sender
        if (newMessage && newMessage.sender) {
          setMessages((prev) => [...prev, newMessage]);
          // Only auto-scroll if user is near bottom
          if (messagesContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } =
              messagesContainerRef.current;
            const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
            if (isNearBottom) {
              setTimeout(() => scrollToBottom(true), 50);
            }
          }
        }
      });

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
    requestAnimationFrame(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({
          behavior: smooth ? "smooth" : "auto",
          block: "end",
        });
      }
    });
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!message.trim()) return;

    const messageContent = message.trim();
    setMessage("");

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
        socket.emit("newMessage", response.data);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
      setMessage(messageContent);
    }
  };

  const handleTyping = () => {
    if (!isTyping && socket) {
      setIsTyping(true);
      socket.emit("typing", { room: DEFAULT_ROOM, username: user?.username });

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
          <p className="text-gray-600 mt-2">
            Real-time messaging • {messages.length} messages loaded
          </p>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Users size={20} />
          <span className="text-sm">Room: {DEFAULT_ROOM}</span>
        </div>
      </div>

      {/* Chat Box */}
      <div className="card h-[600px] flex flex-col">
        {/* Messages Container */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-gray-50 rounded-lg"
        >
          {/* Load More Indicator at Top */}
          {isLoadingMore && (
            <div className="flex items-center justify-center py-3">
              <Loader2
                size={20}
                className="animate-spin text-primary-600 mr-2"
              />
              <span className="text-sm text-gray-600">
                Loading older messages...
              </span>
            </div>
          )}

          {!hasMore && messages.length > 0 && (
            <div className="text-center py-2">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-200 rounded-full text-xs text-gray-600">
                <ChevronUp size={14} />
                Beginning of conversation
              </div>
            </div>
          )}

          {/* Loading State */}
          {isInitialLoad ? (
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
              {/* Messages */}
              {messages
                .filter((msg) => msg && msg.sender) // Filter out messages with null sender
                .map((msg, index) => {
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
                            {msg.sender?.username || "Unknown User"}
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
            disabled={isInitialLoad}
          />
          <button
            type="submit"
            disabled={!message.trim() || isInitialLoad}
            className="btn-primary"
          >
            <Send size={20} />
          </button>
        </form>

        <p className="text-xs text-gray-500 mt-2 text-center">
          🔄 Real-time messaging • Scroll up to load older messages
        </p>
      </div>
    </div>
  );
};

export default Chat;
