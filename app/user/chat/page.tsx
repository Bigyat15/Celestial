"use client";

import React, { useState, useEffect, useRef } from "react";
import UserDashboardNav from "@/components/user-dashboard/UserDashboardNav";
import { io, Socket } from "socket.io-client";
import { Send, UserCircle } from "lucide-react";

interface Message {
  id?: number;
  content: string;
  sender_type: string;
  created_at?: string;
}

export default function UserChatPage() {
  const [user, setUser] = useState<{
    id: number;
    name?: string;
    role: string;
  } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [roomId, setRoomId] = useState<number | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch((err) => console.error("Error fetching profile:", err));
  }, []);

  useEffect(() => {
    let pollInterval: NodeJS.Timeout;
    if (user?.id && !roomId) {
      fetch("/api/chat")
        .then((res) => res.json())
        .then((data) => {
          if (data.chatRoom) {
            setRoomId(data.chatRoom.id);
            setMessages(data.chatRoom.messages || []);
          }
        })
        .catch((err) => console.error("Error fetching chat room:", err));
    }

    if (roomId) {
      pollInterval = setInterval(() => {
        fetch("/api/chat")
          .then((res) => res.json())
          .then((data) => {
            if (data.chatRoom?.messages) {
              setMessages(data.chatRoom.messages);
            }
          })
          .catch(() => { });
      }, 3000);
    }

    return () => clearInterval(pollInterval);
  }, [user, roomId]);

  useEffect(() => {
    if (roomId) {
      const socketInitializer = async () => {
        await fetch("/api/socket/io");
        const newSocket = io({
          path: "/api/socket/io",
        });

        newSocket.on("connect", () => {
          newSocket.emit("join_room", roomId.toString());
        });

        newSocket.on("receive_message", (msg: Message) => {
          setMessages((prev) => {
            if (
              prev.some(
                (m) =>
                  m.content === msg.content &&
                  m.sender_type === msg.sender_type,
              )
            )
              return prev;
            return [...prev, msg];
          });
        });

        setSocket(newSocket);
      };

      socketInitializer();

      return () => {
        if (socket) {
          socket.disconnect();
        }
      };
    }
  }, [roomId]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !roomId) return;

    const messageData = {
      roomId,
      content: newMessage,
      senderType: "Customer",
    };

    // Optimistic UI update
    setMessages((prev) => [
      ...prev,
      {
        content: newMessage,
        sender_type: "Customer",
        created_at: new Date().toISOString(),
      },
    ]);

    setNewMessage("");

    if (socket) {
      socket.emit("send_message", messageData);
    }

    await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(messageData),
    });
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] px-6 py-12 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12">
        <UserDashboardNav />
        <main className="flex-grow flex flex-col bg-white shadow-sm border border-gray-100 rounded-xl h-[600px] overflow-hidden">
          <div className="bg-stone-500 text-white p-5 flex items-center gap-4">
            <UserCircle size={32} className="text-gray-200" />
            <div>
              <h2 className="font-serif text-lg leading-tight">
                Admin Support
              </h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-gray-300">
                  Online and ready to help
                </span>
              </div>
            </div>
          </div>

          <div
            ref={chatContainerRef}
            className="flex-1 p-6 overflow-y-auto bg-gray-50 flex flex-col gap-4 scroll-smooth"
          >
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 text-sm mt-10">
                Send a message to start chatting with support!
              </div>
            ) : (
              messages.map((msg, index) => {
                const isCustomer = msg.sender_type === "Customer";
                return (
                  <div
                    key={index}
                    className={`flex ${isCustomer ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] md:max-w-[60%] rounded-2xl px-5 py-3 text-sm shadow-sm ${isCustomer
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

          <div className="p-5 bg-white border-t border-gray-100 shadow-xl">
            <form onSubmit={sendMessage} className="flex gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-stone-500 focus:border-transparent transition-all"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="bg-stone-600 text-white rounded-full px-6 py-3 flex items-center gap-2 hover:bg-stone-700 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale disabled:pointer-events-none shadow-md hover:shadow-lg"
              >
                <span className="font-medium hidden sm:inline">Send</span>
                <Send size={18} />
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
