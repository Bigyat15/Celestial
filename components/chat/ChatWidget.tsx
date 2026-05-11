"use client";

import { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { MessageCircle, X, Send } from "lucide-react";

interface Message {
  id?: number;
  content: string;
  sender_type: string;
  created_at?: string;
}

export default function ChatWidget() {
  const [user, setUser] = useState<{ id: number; name: string; role: string } | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [socket, setSocket] = useState<Socket | null>(null);
  const [roomId, setRoomId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.location.pathname === "/user/chat") {
      setIsOpen(true);
    }
  }, []);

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
    if (isOpen && user?.id && !roomId) {
      // Fetch chat room and history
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
  }, [isOpen, user, roomId]);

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
          setMessages((prev) => [...prev, msg]);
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
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !roomId || !socket || !user) return;

    const messageData = {
      roomId,
      content: newMessage,
      senderType: "Customer",
      senderName: user.name,
    };

    // Emit via socket
    socket.emit("send_message", messageData);

    // Save to DB
    await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(messageData),
    });

    setNewMessage("");
  };

  if (
    !user ||
    user?.role === "Admin" ||
    window.location.pathname === "/user/chat"
  )
    return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="bg-white rounded-2xl shadow-2xl w-80 sm:w-96 flex flex-col h-[500px] border border-gray-100 overflow-hidden">
          <div className="bg-stone-500 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <h3 className="font-semibold px-1">Admin</h3>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-300 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-3">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 text-sm mt-10">
                Send a message to start chatting with us!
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
                      className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                        isCustomer
                          ? "bg-stone-500 text-white rounded-br-none"
                          : "bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-white border-t border-gray-100">
            <form onSubmit={sendMessage} className="flex gap-2 relative">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-gray-50 border border-gray-200 rounded-full pl-4 pr-12 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="absolute right-1 top-1 bottom-1 w-9 h-9 bg-stone-500 text-white rounded-full flex items-center justify-center hover:bg-stone-600 transition-colors disabled:opacity-50"
              >
                <Send size={16} className="ml-0.5" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-stone-500 hover:bg-stone-600 text-white rounded-full p-4 shadow-lg transition-transform hover:scale-105 flex items-center justify-center"
        >
          <MessageCircle size={28} />
        </button>
      )}
    </div>
  );
}
