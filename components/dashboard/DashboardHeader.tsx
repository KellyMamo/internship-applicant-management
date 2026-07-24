"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function DashboardHeader() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("tokenExpiresAt");

    router.push("/login");
  };

  return (
    <header className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-medium text-blue-400">
          INFNOVA Technologies
        </p>

        <h1 className="mt-1 text-4xl font-bold text-white">
          Applicant Dashboard
        </h1>
      </div>

      <button
        onClick={handleLogout}
        className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-white transition hover:bg-slate-800"
      >
        <LogOut size={18} />
        Log out
      </button>
    </header>
  );
}