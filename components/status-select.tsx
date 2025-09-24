"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";

const RESPONSE_OPTIONS = ["Pending", "Replied", "Interview", "Accepted", "Rejected"] as const;

type Props = {
  applicationId: number;
  initial: (typeof RESPONSE_OPTIONS)[number] | string;
};

export function StatusSelect({ applicationId, initial }: Props) {
  const router = useRouter();
  const [value, setValue] = useState<string>(initial);
  const [saving, setSaving] = useState(false);

  async function handleChange(next: string) {
    setValue(next);
    setSaving(true);
    try {
      const res = await fetch(`/api/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ response: next }),
      });
      if (!res.ok) throw new Error("Update failed");
      router.refresh();
    } catch (e) {
      console.error(e);
      alert("Failed to update status");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Select
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        aria-label="Change application status"
      >
        {RESPONSE_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </Select>
      {saving && <span className="text-xs text-muted-foreground">Saving…</span>}
    </div>
  );
}
