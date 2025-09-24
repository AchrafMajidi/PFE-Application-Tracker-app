"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

const RESPONSE_OPTIONS = ["Pending", "Replied", "Interview", "Accepted", "Rejected"] as const;

type ResponseValue = typeof RESPONSE_OPTIONS[number];

export default function NewApplicationPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setSubmitting(true);
    setError(null);

    const payload = {
      company: String(formData.get("company") || "").trim(),
      contactName: String(formData.get("contactName") || "").trim(),
      contactRole: String(formData.get("contactRole") || "").trim(),
      contactLinkedin: String(formData.get("contactLinkedin") || "").trim() || null,
      dateContacted: String(formData.get("dateContacted") || ""),
      response: (String(formData.get("response") || "Pending") as ResponseValue) || "Pending",
      followUpDate: String(formData.get("followUpDate") || "") || null,
      notes: String(formData.get("notes") || "").trim() || null,
    };

    if (!payload.company || !payload.contactName || !payload.contactRole || !payload.dateContacted) {
      setError("Please fill out company, contact name, role and date contacted.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to create application");
      }
      router.push("/");
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-xl font-semibold mb-4">Add Application</h1>
      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-lg border bg-card p-4 shadow-sm"
      >
        <div className="grid gap-2">
          <Label htmlFor="company">Company</Label>
          <Input id="company" name="company" placeholder="Acme Inc." required />
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="contactName">Contact Name</Label>
            <Input id="contactName" name="contactName" placeholder="Jane Doe" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="contactRole">Contact Role</Label>
            <Input id="contactRole" name="contactRole" placeholder="Recruiter" required />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="contactLinkedin">Contact LinkedIn (optional)</Label>
          <Input id="contactLinkedin" name="contactLinkedin" placeholder="https://linkedin.com/in/..." />
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="dateContacted">Date Contacted</Label>
            <Input id="dateContacted" name="dateContacted" type="date" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="response">Response</Label>
            <Select id="response" name="response" defaultValue="Pending">
              {RESPONSE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="followUpDate">Follow Up Date (optional)</Label>
          <Input id="followUpDate" name="followUpDate" type="date" />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" name="notes" placeholder="Any details or reminders..." rows={5} />
        </div>

        {error && (
          <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : "Save"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/")}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
