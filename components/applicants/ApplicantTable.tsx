"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  AlertTriangle,
  ArrowUpDown,
  Eye,
  Search,
  Users,
} from "lucide-react";

import {
  getCountries,
  getExperienceLevels,
  getStatuses,
  getTracks,
} from "@/services/reference.service";

import ApplicantPagination from "./ApplicantPagination";
import StatusBadge from "./StatusBadge";
import { getApplicants } from "@/services/applicant.service";

import type {
  Applicant,
  ApplicantsResponse,
} from "@/types/applicant";

const PAGE_SIZE = 10;

function normalizeReferenceData(data: unknown): string[] {
  if (Array.isArray(data)) {
    return data.map((item) => {
      if (typeof item === "string") {
        return item;
      }

      if (typeof item === "object" && item !== null) {
        const objectItem = item as Record<string, unknown>;

        return String(
          objectItem.name ??
            objectItem.label ??
            objectItem.value ??
            objectItem.title ??
            ""
        );
      }

      return String(item);
    }).filter(Boolean);
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "data" in data
  ) {
    const nestedData = (data as { data: unknown }).data;

    return normalizeReferenceData(nestedData);
  }

  return [];
}

export default function ApplicantTable() {
  const [applicants, setApplicants] = useState<Applicant[]>([]);

  const [meta, setMeta] = useState<ApplicantsResponse["meta"]>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  // Applicant query states
  const [page, setPage] = useState(1);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");
  const [track, setTrack] = useState("");
  const [country, setCountry] = useState("");
  const [experienceLevel, setExperienceLevel] =
    useState("");

  const [sortBy, setSortBy] =
    useState("applicationDate");

  const [sortOrder, setSortOrder] =
    useState<"asc" | "desc">("desc");

  // Reference data
  const [statuses, setStatuses] = useState<string[]>([]);
  const [tracks, setTracks] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [experienceLevels, setExperienceLevels] =
    useState<string[]>([]);

  // UI state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  /*
   * Load reference/filter data
   */
  useEffect(() => {
    async function loadReferenceData() {
      try {
        const [
          statusesResponse,
          tracksResponse,
          countriesResponse,
          experienceResponse,
        ] = await Promise.all([
          getStatuses(),
          getTracks(),
          getCountries(),
          getExperienceLevels(),
        ]);

        setStatuses(
          normalizeReferenceData(statusesResponse)
        );

        setTracks(
          normalizeReferenceData(tracksResponse)
        );

        setCountries(
          normalizeReferenceData(countriesResponse)
        );

        setExperienceLevels(
          normalizeReferenceData(experienceResponse)
        );
      } catch (error) {
        console.error(
          "Unable to load reference data:",
          error
        );
      }
    }

    loadReferenceData();
  }, []);

  /*
   * Load applicants
   */
  const loadApplicants = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getApplicants({
        page,
        limit: PAGE_SIZE,

        search:
          search || undefined,

        status:
          status || undefined,

        track:
          track || undefined,

        country:
          country || undefined,

        experienceLevel:
          experienceLevel || undefined,

        sortBy,
        sortOrder,
      });

      setApplicants(response.data);
      setMeta(response.meta);
    } catch (requestError) {
      if (axios.isAxiosError(requestError)) {
        if (requestError.response?.status === 401) {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("currentUser");
          localStorage.removeItem("tokenExpiresAt");

          window.location.href =
            "/login?session=expired";

          return;
        }

        setError(
          requestError.response?.data?.message ||
            "Unable to load applicants."
        );
      } else {
        setError(
          "Something went wrong while loading applicants."
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [
    page,
    search,
    status,
    track,
    country,
    experienceLevel,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  /*
   * Debounced search
   */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  /*
   * Sorting
   */
  const toggleSortOrder = () => {
    setSortOrder((current) =>
      current === "asc" ? "desc" : "asc"
    );

    setPage(1);
  };

  /*
   * Clear every filter
   */
  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setTrack("");
    setCountry("");
    setExperienceLevel("");
    setPage(1);
  };

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(date));
  };

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      {/* Header */}
      <div className="border-b border-slate-800 p-5">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Applicants
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Search, filter, sort and review internship
              applications.
            </p>
          </div>

          {(search ||
            status ||
            track ||
            country ||
            experienceLevel) && (
            <button
              type="button"
              onClick={clearFilters}
              className="self-start rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Search + Filters */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {/* Search */}
          <div className="relative sm:col-span-2 lg:col-span-3 xl:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              type="search"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              placeholder="Search name or email"
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Status */}
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-200 outline-none transition focus:border-blue-500"
          >
            <option value="">
              All statuses
            </option>

            {statuses.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>

          {/* Track */}
          <select
            value={track}
            onChange={(event) => {
              setTrack(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-200 outline-none transition focus:border-blue-500"
          >
            <option value="">
              All tracks
            </option>

            {tracks.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>

          {/* Country */}
          <select
            value={country}
            onChange={(event) => {
              setCountry(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-200 outline-none transition focus:border-blue-500"
          >
            <option value="">
              All countries
            </option>

            {countries.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>

          {/* Experience */}
          <select
            value={experienceLevel}
            onChange={(event) => {
              setExperienceLevel(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-200 outline-none transition focus:border-blue-500"
          >
            <option value="">
              All experience
            </option>

            {experienceLevels.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting */}
        <div className="mt-3 flex">
          <select
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value);
              setPage(1);
            }}
            className="h-10 rounded-l-xl border border-r-0 border-slate-700 bg-slate-950 px-4 text-sm text-slate-200 outline-none transition focus:border-blue-500"
          >
            <option value="applicationDate">
              Application date
            </option>

            <option value="fullName">
              Name
            </option>

            <option value="email">
              Email
            </option>

            <option value="country">
              Country
            </option>

            <option value="track">
              Track
            </option>

            <option value="status">
              Status
            </option>
          </select>

          <button
            type="button"
            onClick={toggleSortOrder}
            title={
              sortOrder === "asc"
                ? "Change to descending"
                : "Change to ascending"
            }
            className="flex h-10 items-center justify-center rounded-r-xl border border-slate-700 bg-slate-950 px-3 text-slate-300 transition hover:bg-slate-800"
          >
            <ArrowUpDown className="h-4 w-4" />

            <span className="ml-2 text-xs">
              {sortOrder === "asc"
                ? "Ascending"
                : "Descending"}
            </span>
          </button>
        </div>
      </div>

      {/* Loading */}
      {isLoading ? (
        <ApplicantTableSkeleton />
      ) : error ? (
        /* Error */
        <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
            <AlertTriangle className="h-6 w-6 text-red-400" />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-white">
            Unable to load applicants
          </h3>

          <p className="mt-2 max-w-md text-sm text-slate-400">
            {error}
          </p>

          <button
            type="button"
            onClick={loadApplicants}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Try again
          </button>
        </div>
      ) : applicants.length === 0 ? (
        /* Empty */
        <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800">
            <Users className="h-6 w-6 text-slate-400" />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-white">
            No applicants found
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Try changing your search term or selected
            filters.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-950/60">
                <tr className="border-b border-slate-800">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Applicant
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Track
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Country
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Application date
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {applicants.map((applicant) => (
                  <tr
                    key={applicant.id}
                    className="border-b border-slate-800/80 transition last:border-b-0 hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">
                        {applicant.fullName}
                      </p>

                      <p className="mt-1 text-sm text-slate-400">
                        {applicant.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {applicant.track}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {applicant.country}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {formatDate(
                        applicant.applicationDate
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge
                        status={applicant.status}
                      />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          window.location.href =
                            `/applicants/${applicant.id}`;
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-300"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 p-4 md:hidden">
            {applicants.map((applicant) => (
              <article
                key={applicant.id}
                className="rounded-xl border border-slate-800 bg-slate-950/50 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-white">
                      {applicant.fullName}
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {applicant.email}
                    </p>
                  </div>

                  <StatusBadge
                    status={applicant.status}
                  />
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-500">
                      Track
                    </p>

                    <p className="mt-1 text-slate-300">
                      {applicant.track}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">
                      Country
                    </p>

                    <p className="mt-1 text-slate-300">
                      {applicant.country}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="text-slate-500">
                      Applied
                    </p>

                    <p className="mt-1 text-slate-300">
                      {formatDate(
                        applicant.applicationDate
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    window.location.href =
                      `/applicants/${applicant.id}`;
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-blue-500 hover:bg-blue-500/10 hover:text-blue-300"
                >
                  <Eye className="h-4 w-4" />
                  View Applicant
                </button>
              </article>
            ))}
          </div>

          <ApplicantPagination
            currentPage={meta.page}
            totalPages={meta.totalPages}
            totalApplicants={meta.total}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  );
}

function ApplicantTableSkeleton() {
  return (
    <>
      {/* Desktop skeleton */}
      <div className="hidden overflow-x-auto md:block">
        <div className="min-w-[900px]">
          <div className="grid grid-cols-6 gap-5 border-b border-slate-800 bg-slate-950/60 px-5 py-4">
            {Array.from({ length: 6 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-3 animate-pulse rounded bg-slate-800"
                />
              )
            )}
          </div>

          {Array.from({ length: 6 }).map(
            (_, rowIndex) => (
              <div
                key={rowIndex}
                className="grid grid-cols-6 gap-5 border-b border-slate-800 px-5 py-5 last:border-0"
              >
                {Array.from({ length: 6 }).map(
                  (_, cellIndex) => (
                    <div
                      key={cellIndex}
                      className="h-5 animate-pulse rounded bg-slate-800"
                    />
                  )
                )}
              </div>
            )
          )}
        </div>
      </div>

      {/* Mobile skeleton */}
      <div className="space-y-3 p-4 md:hidden">
        {Array.from({ length: 4 }).map(
          (_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-xl bg-slate-800"
            />
          )
        )}
      </div>
    </>
  );
}