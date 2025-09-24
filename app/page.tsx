"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

type ApplicationRow = {
  id: number;
  company: string;
  contactName: string;
  contactRole: string;
  contactLinkedin: string | null;
  dateContacted: string | Date;
  response: string;
  followUpDate: string | Date | null;
  notes: string | null;
};

const RESPONSE_OPTIONS = ["All", "Pending", "Replied", "Interview", "Accepted", "Rejected"] as const;

type ResponseFilter = typeof RESPONSE_OPTIONS[number];

export default function DashboardPage() {
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [responseFilter, setResponseFilter] = useState<ResponseFilter>("All");

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      const qs = responseFilter && responseFilter !== "All" ? `?response=${encodeURIComponent(responseFilter)}` : "";
      try {
        const res = await fetch(`/api/applications${qs}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
        const data = await res.json();
        setApplications(Array.isArray(data) ? data : []);
      } catch (e: any) {
        // Ignore expected aborts during cleanup/unmount
        if (e?.name !== "AbortError") {
          console.error("Failed to load applications", e);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [responseFilter]);

  const rows = useMemo(() => applications, [applications]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <div className="flex items-center gap-3">
          <Select
            value={responseFilter}
            onChange={(e) => setResponseFilter(e.target.value as ResponseFilter)}
            aria-label="Filter by response"
          >
            {RESPONSE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </Select>
          <Button asChild>
            <Link href="/applications/new">Add Application</Link>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr className="border-b">
              <th className="px-3 py-2 font-medium">Company</th>
              <th className="px-3 py-2 font-medium">Contact Name</th>
              <th className="px-3 py-2 font-medium">Date Contacted</th>
              <th className="px-3 py-2 font-medium">Response</th>
              <th className="px-3 py-2 font-medium">Follow Up</th>
              <th className="px-3 py-2 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                  No applications found.
                </td>
              </tr>
            ) : (
              rows.map((app) => (
                <tr key={app.id} className="border-b last:border-b-0">
                  <td className="px-3 py-2">
                    <div className="font-medium">
                      <Link href={`/applications/${app.id}`} className="underline-offset-2 hover:underline">
                        {app.company}
                      </Link>
                    </div>
                    <div className="text-xs text-muted-foreground">{app.contactRole}</div>
                  </td>
                  <td className="px-3 py-2">{app.contactName}</td>
                  <td className="px-3 py-2">{formatDate(app.dateContacted)}</td>
                  <td className="px-3 py-2">
                    <span className={cn("inline-flex rounded-md px-2 py-1 text-xs", badgeColor(app.response))}>
                      {app.response}
                    </span>
                  </td>
                  <td className="px-3 py-2">{app.followUpDate ? formatDate(app.followUpDate) : "-"}</td>
                  <td className="px-3 py-2 text-right">
                    <Button
                      variant="ghost"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDelete(app.id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatDate(d: string | Date) {
  const date = new Date(d);
  return date.toLocaleDateString();
}

function badgeColor(response: string) {
  switch (response) {
    case "Pending":
      return "bg-amber-100 text-amber-900";
    case "Replied":
      return "bg-blue-100 text-blue-900";
    case "Interview":
      return "bg-purple-100 text-purple-900";
    case "Accepted":
      return "bg-green-100 text-green-900";
    case "Rejected":
      return "bg-red-100 text-red-900";
    default:
      return "bg-muted text-foreground";
  }
}

async function handleDelete(id: number) {
  const ok = window.confirm("Are you sure you want to delete this application?");
  if (!ok) return;
  try {
    const res = await fetch(`/api/applications/${id}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) throw new Error("Failed to delete");
    // Trigger a refresh by reloading the page data via location or by refetching state
    // Here we do a simple client reload of data by dispatching a custom event that the effect can pick up.
    // Simpler: just reload the page
    window.location.reload();
  } catch (e) {
    console.error(e);
    alert("Failed to delete application");
  }
}
