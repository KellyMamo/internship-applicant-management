"use client";

import { useEffect, useState } from "react";
import axios from "axios";

import SummaryCard from "./SummaryCard";
import { getDashboardSummary } from "@/services/dashboard.service";
import type { DashboardSummary } from "@/types/dashboard";

export default function DashboardStats() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSummary = async () => {
    setIsLoading(true);
    setError("");

    try {
      const data = await getDashboardSummary();
      setSummary(data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Unable to load dashboard statistics."
        );
      } else {
        setError("Something went wrong.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (isLoading) {
    return (
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900"
          />
        ))}
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6">
        <h2 className="font-semibold text-red-300">
          Unable to load statistics
        </h2>

        <p className="mt-2 text-sm text-red-200">
          {error}
        </p>

        <button
          type="button"
          onClick={loadSummary}
          className="mt-4 rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-400"
        >
          Try again
        </button>
      </section>
    );
  }

  const statuses = summary?.byStatus ?? {};

  return (
    <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        title="Total Applicants"
        value={summary?.totalApplicants ?? 0}
      />

      <SummaryCard
        title="Pending"
        value={statuses.pending ?? 0}
      />

      <SummaryCard
        title="Interview"
        value={statuses.interview ?? 0}
      />

      <SummaryCard
        title="Accepted"
        value={statuses.accepted ?? 0}
      />
    </section>
  );
}