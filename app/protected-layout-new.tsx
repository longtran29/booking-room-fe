"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";

interface ProtectedLayoutProps {
    children: React.ReactNode;
    requireAuth?: boolean;
    requireStaff?: boolean;
}

export default function ProtectedLayout({
    children,
    requireAuth = true,
    requireStaff = false
}: ProtectedLayoutProps) {
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        if (!requireAuth) return;

        const token = localStorage.getItem("access_token");

        if (!token) {
            router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
            return;
        }

        // Check staff permission if required
        if (requireStaff) {
            const isStaff = localStorage.getItem("is_staff") === "true";
            if (!isStaff) {
                toast.error("Access denied. Staff permissions required.");
                router.replace("/room/listing");
            }
        }
    }, [router, pathname, requireAuth, requireStaff]);

    return <>{children}</>;
}