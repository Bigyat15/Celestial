"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        
        setIsLoggingOut(true);
        try {
            const res = await fetch("/api/account/signout", {
                method: "POST",
            });

            if (res.ok) {
                router.push("/admin/login");
                router.refresh();
            } else {
                console.error("Logout failed");
                alert("Failed to log out. Please try again.");
            }
        } catch (error) {
            console.error("Logout error:", error);
            alert("An error occurred during logout.");
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <button 
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={`text-gray-400 hover:text-red-500 transition-colors ${isLoggingOut ? 'opacity-50 cursor-not-allowed' : ''}`}
            title="Logout"
        >
            <LogOut size={18} />
        </button>
    );
}
