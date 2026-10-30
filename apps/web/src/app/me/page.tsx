"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { getCurrentUser, getToken } from "@/lib/auth";

export default function MePage() {
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/auth/login");
      return;
    }

    const localUser = getCurrentUser();
    if (localUser?.username) {
      router.replace(`/profile/${localUser.username}`);
      return;
    }

    (async () => {
      try {
        const data = await apiFetch<{ profile: { username?: string; user?: { username: string } } }>("/profiles/me");
        const username = data.profile?.username || data.profile?.user?.username || localUser?.username;
        if (username) {
          router.replace(`/profile/${username}`);
        } else {
          router.replace("/feed");
        }
      } catch {
        router.replace("/auth/login");
      }
    })();
  }, [router]);

  return (
    <div className="flex h-[70vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-pink-500" />
    </div>
  );
}
