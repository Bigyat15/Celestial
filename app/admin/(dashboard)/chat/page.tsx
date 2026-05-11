"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { Send, UserCircle, MessageCircle, ChevronLeft } from "lucide-react";

interface Message {
  id?: number;
  content: string;
  sender_type: string;
  created_at?: string;
}

interface ChatRoom {
  id: number;
  user_id: number;
  user: {
    name: string;
    email: string;
  };
  messages: Message[];
}

export default function AdminChat() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          Loading Chat...
        </div>
      }
    >
      <AdminChatContent />
    </Suspense>
  );
}

function AdminChatContent() {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const searchParams = useSearchParams();
  const urlRoomId = searchParams?.get("roomId");

  // Auto-select room from URL param
  useEffect(() => {
    if (urlRoomId && rooms.length > 0) {
      const room = rooms.find((r) => r.id === Number(urlRoomId));
      if (room) {
        setActiveRoom(room);
        setMobileView("chat");
      }
    }
  }, [urlRoomId, rooms]);

  // Fetch all chat rooms on mount
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await fetch("/api/admin/chat");
        if (response.ok) {
          const data = await response.json();
          setRooms(data.rooms || []);
        }
      } catch (err) {
        console.error("Failed to load chat rooms", err);
      }
    };
    fetchRooms();
  }, []);

  useEffect(() => {
    if (!activeRoom) return;

    setMessages(activeRoom.messages || []);

    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }

    let isMounted = true;

    const socketInitializer = async () => {
      try {
        await fetch("/api/socket/io");
        const newSocket = io({ path: "/api/socket/io" });

        newSocket.on("connect", () => {
          newSocket.emit("join_room", activeRoom.id.toString());
        });

        newSocket.on(
          "receive_message",
          (msg: {
            content: string;
            senderType?: string;
            sender_type?: string;
          }) => {
            if (!isMounted) return;

            const normalized: Message = {
              content: msg.content,
              sender_type: msg.sender_type ?? msg.senderType ?? "Customer",
            };
            setMessages((prev) => {
              // Avoid duplicating the last optimistic update
              const last = prev[prev.length - 1];
              if (
                last &&
                last.content === normalized.content &&
                last.sender_type === normalized.sender_type &&
                !last.id // optimistic messages have no id
              ) {
                return [...prev.slice(0, -1), normalized];
              }
              return [...prev, normalized];
            });
          },
        );

        if (isMounted) {
          socketRef.current = newSocket;
        } else {
          newSocket.disconnect();
        }
      } catch (err) {
        console.error("Socket initialization failed", err);
      }
    };

    socketInitializer();

    const pollInterval = setInterval(() => {
      fetch("/api/admin/chat")
        .then((res) => res.json())
        .then((data) => {
          if (!isMounted) return;
          if (data.rooms) {
            const currentRoom = data.rooms.find(
              (r: ChatRoom) => r.id === activeRoom.id,
            );
            if (currentRoom?.messages) {
              setMessages(currentRoom.messages);
            }
          }
        })
        .catch(() => {});
    }, 3000);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [activeRoom]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeRoom) return;

    const content = newMessage.trim();
    const messageData = {
      roomId: activeRoom.id,
      content,
      senderType: "Admin",
    };

    // Optimistic UI update (no id so we can identify it later)
    setMessages((prev) => [
      ...prev,
      {
        content,
        sender_type: "Admin",
        created_at: new Date().toISOString(),
      },
    ]);

    setNewMessage("");

    if (socketRef.current) {
      socketRef.current.emit("send_message", messageData);
    }

    await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(messageData),
    });
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mt-6 relative">
      <div
        className={`w-full md:w-1/3 border-r border-gray-300 bg-gray-50 overflow-y-auto ${
          mobileView === "chat" ? "hidden md:block" : "block"
        }`}
      >
        <div className="p-4 bg-white border-b border-gray-100 sticky top-0">
          <h2 className="font-semibold text-gray-800">Active Conversations</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {rooms.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-500 mt-4">
              No active conversations.
            </div>
          ) : (
            rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => {
                  setActiveRoom(room);
                  setMobileView("chat");
                }}
                className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                  activeRoom?.id === room.id
                    ? "bg-stone-500 text-white"
                    : "hover:bg-gray-100 text-gray-800"
                }`}
              >
                <div
                  className={`p-2 rounded-full ${
                    activeRoom?.id === room.id ? "bg-stone-600" : "bg-gray-200"
                  }`}
                >
                  <UserCircle
                    size={24}
                    className={
                      activeRoom?.id === room.id
                        ? "text-gray-200"
                        : "text-gray-500"
                    }
                  />
                </div>
                <div>
                  <div className="font-medium text-sm">
                    {room.user?.name || "Customer"}
                  </div>
                  <div
                    className={`text-xs ${
                      activeRoom?.id === room.id
                        ? "text-gray-400"
                        : "text-gray-500"
                    }`}
                  >
                    {room.user?.email || `User #${room.user_id}`}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <div
        className={`flex-1 flex flex-col bg-white ${
          mobileView === "list" ? "hidden md:flex" : "flex"
        }`}
      >
        {activeRoom ? (
          <>
            <div className="p-4 border-b border-gray-200 flex items-center gap-3 bg-white shadow-xl">
              <button
                onClick={() => setMobileView("list")}
                className="p-1 -ml-1 md:hidden text-gray-400 hover:text-gray-600"
              >
                <ChevronLeft size={24} />
              </button>
              <UserCircle size={24} className="text-gray-400" />
              <div>
                <h3 className="font-semibold text-gray-800">
                  {activeRoom.user?.name || `Customer #${activeRoom.user_id}`}
                </h3>
                <p className="text-xs text-green-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block"></span>
                  Connected
                </p>
              </div>
            </div>

            <div
              ref={chatContainerRef}
              className="flex-1 p-6 overflow-y-auto bg-gray-50 space-y-4 scroll-smooth"
            >
              {messages.length === 0 ? (
                <div className="text-center text-gray-400 text-sm mt-10">
                  No messages yet. Send a message to start the conversation.
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isAdmin = msg.sender_type === "Admin";
                  return (
                    <div
                      key={index}
                      className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-5 py-2.5 text-sm shadow-sm ${
                          isAdmin
                            ? "bg-stone-500 text-white rounded-br-none"
                            : "bg-white border border-gray-200 text-gray-800 rounded-bl-none"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 bg-white border-t border-gray-100 shadow-xl">
              <form onSubmit={sendMessage} className="flex gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a response..."
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-stone-500 text-white px-6 py-2.5 rounded-full flex items-center gap-2 hover:bg-stone-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
                >
                  <span>Send</span>
                  <Send size={16} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center flex-col text-gray-400">
            <MessageCircle size={48} className="mb-4 opacity-20" />
            <p className="font-medium text-gray-500">Select a conversation</p>
            <p className="text-sm">
              Choose a customer from the left sidebar to start chatting
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
