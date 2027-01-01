"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HowItWorksRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
  }, [router]);
  return (
    <main className="flex min-h-[40vh] items-center justify-center px-6 py-16 text-center">
      <p className="text-sm text-gray-600">Redirecting...</p>
    </main>
  );
}
