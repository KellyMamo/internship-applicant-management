"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import {
  ArrowLeft,
  Briefcase,
  CalendarDays,
  ExternalLink,
  Globe,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";

import StatusBadge from "@/components/applicants/StatusBadge";
import {
  getApplicantById,
  updateApplicantStatus,
  updateApplicantNotes,
} from "@/services/applicant.service";
import type { ApplicantDetails } from "@/types/applicant";

interface ApplicantDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ApplicantDetailsPage({
  params,
}: ApplicantDetailsPageProps) {
  const { id } = use(params);
  const router = useRouter();

  const [applicant, setApplicant] =
    useState<ApplicantDetails | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedStatus, setSelectedStatus] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState("");
const [notes, setNotes] = useState("");
const [isSavingNotes, setIsSavingNotes] = useState(false);
const [notesMessage, setNotesMessage] = useState("");
const [notesError, setNotesError] = useState("");
  useEffect(() => {
    async function loadApplicant() {
      setIsLoading(true);
      setError("");

      try {
        const data = await getApplicantById(id);

        setApplicant(data);
        setSelectedStatus(data.status);
        setNotes(data.notes ?? "");
      } catch (requestError) {
        if (axios.isAxiosError(requestError)) {
          if (requestError.response?.status === 401) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("currentUser");
            localStorage.removeItem("tokenExpiresAt");

            router.push("/login?session=expired");
            return;
          }

          setError(
            requestError.response?.data?.message ||
              "Unable to load applicant details."
          );
        } else {
          setError("Something went wrong.");
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadApplicant();
  }, [id, router]);

  const handleStatusUpdate = async () => {
    if (!applicant || selectedStatus === applicant.status) {
      return;
    }

    setIsUpdatingStatus(true);
    setStatusMessage("");
    setStatusError("");

    try {
      const updatedApplicant = await updateApplicantStatus(
        applicant.id,
        selectedStatus
      );

      setApplicant((currentApplicant) =>
        currentApplicant
          ? {
              ...currentApplicant,
              status: updatedApplicant.status || selectedStatus,
            }
          : currentApplicant
      );

      setStatusMessage("Applicant status updated successfully.");
    } catch (requestError) {
      if (axios.isAxiosError(requestError)) {
        if (requestError.response?.status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("currentUser");
          localStorage.removeItem("tokenExpiresAt");

          router.push("/login?session=expired");
          return;
        }

        setStatusError(
          requestError.response?.data?.message ||
            "Unable to update applicant status."
        );
      } else {
        setStatusError("Something went wrong.");
      }
    } finally {
      setIsUpdatingStatus(false);
    }
  };
const handleSaveNotes = async () => {
  if (!applicant) return;

  setIsSavingNotes(true);
  setNotesMessage("");
  setNotesError("");

  try {
    await updateApplicantNotes(applicant.id, notes);

    setApplicant({
      ...applicant,
      notes,
    });

    setNotesMessage("Notes saved successfully.");
  } catch (err) {
    if (axios.isAxiosError(err)) {
      setNotesError(
        err.response?.data?.message ??
          "Unable to save notes."
      );
    } else {
      setNotesError("Something went wrong.");
    }
  } finally {
    setIsSavingNotes(false);
  }
};
  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(date));
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-slate-950 p-8">
        <div className="mx-auto max-w-5xl">
          <div className="h-10 w-40 animate-pulse rounded-lg bg-slate-800" />

          <div className="mt-8 space-y-6">
            <div className="h-52 animate-pulse rounded-2xl bg-slate-900" />
            <div className="h-80 animate-pulse rounded-2xl bg-slate-900" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !applicant) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
        <div className="max-w-md rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center">
          <h1 className="text-xl font-semibold text-white">
            Unable to load applicant
          </h1>

          <p className="mt-3 text-sm text-red-200">
            {error || "Applicant not found."}
          </p>

          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-500"
          >
            Return to dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <ProtectedRoute>
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </button>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600">
                <User className="h-7 w-7" />
              </div>

              <div>
                <h1 className="text-2xl font-bold">
                  {applicant.fullName}
                </h1>

                <p className="mt-1 text-slate-400">
                  {applicant.email}
                </p>

                <div className="mt-3">
                  <StatusBadge status={applicant.status} />
                </div>
              </div>
            </div>

            <p className="flex items-center gap-2 text-sm text-slate-400">
              <CalendarDays className="h-4 w-4" />
              Applied {formatDate(applicant.applicationDate)}
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <label
                htmlFor="applicant-status"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Applicant status
              </label>

              <select
                id="applicant-status"
                value={selectedStatus}
                onChange={(event) => {
                  setSelectedStatus(event.target.value);
                  setStatusMessage("");
                  setStatusError("");
                }}
                disabled={isUpdatingStatus}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-60"
              >
                <option value="pending">Pending</option>
                <option value="reviewing">Reviewing</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="interview">Interview</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleStatusUpdate}
              disabled={
                isUpdatingStatus ||
                !selectedStatus ||
                selectedStatus === applicant.status
              }
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdatingStatus && (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              )}

              {isUpdatingStatus ? "Updating..." : "Update status"}
            </button>
          </div>

          {statusMessage && (
            <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {statusMessage}
            </div>
          )}

          {statusError && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {statusError}
            </div>
          )}
        </section>
<section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
  <h2 className="text-lg font-semibold">
    Internal Notes
  </h2>

  <textarea
    rows={6}
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder="Write notes about this applicant..."
    className="mt-4 w-full rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-white outline-none focus:border-blue-500"
  />

  <div className="mt-4 flex items-center gap-4">
    <button
      type="button"
      onClick={handleSaveNotes}
      disabled={isSavingNotes}
      className="rounded-xl bg-blue-600 px-5 py-2 text-white hover:bg-blue-500 disabled:opacity-60"
    >
      {isSavingNotes ? "Saving..." : "Save Notes"}
    </button>

    {notesMessage && (
      <p className="text-sm text-green-400">
        {notesMessage}
      </p>
    )}

    {notesError && (
      <p className="text-sm text-red-400">
        {notesError}
      </p>
    )}
  </div>
</section>
        <section className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">
              Contact information
            </h2>

            <div className="mt-5 space-y-4 text-sm">
              <DetailRow
                icon={<Mail className="h-4 w-4" />}
                label="Email"
                value={applicant.email}
              />

              <DetailRow
                icon={<Phone className="h-4 w-4" />}
                label="Phone"
                value={applicant.phoneNumber || "Not provided"}
              />

              <DetailRow
                icon={<MapPin className="h-4 w-4" />}
                label="Country"
                value={applicant.country}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">
              Application information
            </h2>

            <div className="mt-5 space-y-4 text-sm">
              <DetailRow
                icon={<Briefcase className="h-4 w-4" />}
                label="Track"
                value={applicant.track}
              />

              <DetailRow
                icon={<Globe className="h-4 w-4" />}
                label="Experience"
                value={applicant.experienceLevel || "Not provided"}
              />

              <DetailRow
                icon={<CalendarDays className="h-4 w-4" />}
                label="Application date"
                value={formatDate(applicant.applicationDate)}
              />
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold">Skills</h2>

          <div className="mt-4 flex flex-wrap gap-2">
            {applicant.skills?.length ? (
              applicant.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-sm text-blue-300"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-slate-400">
                No skills provided.
              </p>
            )}
          </div>
        </section>

        {applicant.motivation && (
          <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold">Motivation</h2>

            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-300">
              {applicant.motivation}
            </p>
          </section>
        )}

        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold">Links</h2>

          <div className="mt-4 flex flex-wrap gap-3">
            <ExternalLinkButton
              label="Portfolio"
              href={applicant.portfolioUrl}
            />

            <ExternalLinkButton
              label="GitHub"
              href={applicant.githubUrl}
            />

            <ExternalLinkButton
              label="LinkedIn"
              href={applicant.linkedInUrl}
            />

            {!applicant.portfolioUrl &&
              !applicant.githubUrl &&
              !applicant.linkedInUrl && (
                <p className="text-sm text-slate-400">
                  No links provided.
                </p>
              )}
          </div>
        </section>
      </div>
    </main>
    </ProtectedRoute>
  );
}

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailRow({ icon, label, value }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-blue-400">{icon}</span>

      <div>
        <p className="text-slate-500">{label}</p>
        <p className="mt-1 text-slate-200">{value}</p>
      </div>
    </div>
  );
}

interface ExternalLinkButtonProps {
  label: string;
  href?: string;
}

function ExternalLinkButton({
  label,
  href,
}: ExternalLinkButtonProps) {
  if (!href) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-300"
    >
      {label}
      <ExternalLink className="h-4 w-4" />
    </a>
  );
}