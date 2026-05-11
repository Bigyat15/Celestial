"use client";

import { useEffect, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { MessageCircle, X, BellRing, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Notification {
  id: string;
  senderName: string;
  content: string;
  roomId: number;
  timestamp: Date;
}

export default function AdminNotificationHandler() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  useEffect(() => {
    const socketInitializer = async () => {
      // Initialize socket
      await fetch("/api/socket/io");
      const newSocket = io({
        path: "/api/socket/io",
      });

      newSocket.on("connect", () => {
        console.log("Admin socket connected");
        newSocket.emit("join_room", "admin");
      });

      newSocket.on("new_customer_message", (data: any) => {
        const id = Math.random().toString(36).substring(7);
        const newNotif: Notification = {
          id,
          senderName: data.senderName || "Guest Customer",
          content: data.content,
          roomId: data.roomId,
          timestamp: new Date(),
        };

        setNotifications((prev) => [newNotif, ...prev]);

        // Auto remove after 10 seconds
        setTimeout(() => removeNotification(id), 10000);

        // Play sound if possible
        try {
          const audio = new Audio("/assets/notification.mp3");
          audio.play().catch(() => {}); // Play might fail due to browser policy
        } catch (e) {}
      });

      setSocket(newSocket);
    };

    socketInitializer();

    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-4 max-w-sm w-full pointer-events-none">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className="pointer-events-auto bg-white border border-gray-100 rounded-2xl shadow-2xl overflow-hidden transition-all duration-500 animate-in slide-in-from-right-full"
        >
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-600">
                  <MessageCircle size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900">
                    {notif.senderName}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                    New Message Received
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeNotification(notif.id)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <X size={16} />
              </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
              <p className="text-sm text-gray-600 line-clamp-2 italic">
                "{notif.content}"
              </p>
            </div>

            <Link
              href={`/admin/chat?roomId=${notif.roomId}`}
              onClick={() => removeNotification(notif.id)}
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-stone-800 text-white rounded-xl text-sm font-bold hover:bg-stone-900 transition-all group"
            >
              Go to chat
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="h-1 bg-stone-500 animate-shrink-width" />
        </div>
      ))}
      <style jsx>{`
        @keyframes shrink-width {
          from { width: 100%; }
          to { width: 0%; }
        }
        .animate-shrink-width {
          animation: shrink-width 10000ms linear forwards;
        }
      `}</style>
    </div>
  );
}
