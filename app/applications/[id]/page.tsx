import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatusSelect } from "@/components/status-select";

interface PageProps {
  params: { id: string };
}

export default async function ApplicationDetailPage({ params }: PageProps) {
  const id = Number(params.id);
  if (!Number.isFinite(id)) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Application</h1>
        <p className="text-sm text-red-600">Invalid ID.</p>
        <Link className="text-sm underline" href="/">← Back to dashboard</Link>
      </div>
    );
  }

  const app = await prisma.application.findUnique({ where: { id } });

  if (!app) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Application</h1>
        <p className="text-sm text-muted-foreground">Application not found.</p>
        <Link className="text-sm underline" href="/">← Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{app.company}</h1>
        <Link className="text-sm underline" href="/">← Back to dashboard</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <DetailCard title="Contact">
          <DetailRow label="Name" value={app.contactName} />
          <DetailRow label="Role" value={app.contactRole} />
          <DetailRow
            label="LinkedIn"
            value={app.contactLinkedin ? (
              <a href={app.contactLinkedin} target="_blank" rel="noreferrer" className="underline">
                {app.contactLinkedin}
              </a>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          />
        </DetailCard>

        <DetailCard title="Status">
          <div className="flex items-center justify-between gap-4 py-1 text-sm">
            <div className="text-muted-foreground">Response</div>
            <div className="max-w-[70%] text-right">
              <StatusSelect applicationId={app.id} initial={app.response} />
            </div>
          </div>
          <DetailRow label="Date Contacted" value={formatDate(app.dateContacted)} />
          <DetailRow label="Follow Up" value={app.followUpDate ? formatDate(app.followUpDate) : "—"} />
        </DetailCard>
      </div>

      <DetailCard title="Notes">
        {app.notes ? (
          <p className="whitespace-pre-wrap text-sm">{app.notes}</p>
        ) : (
          <p className="text-sm text-muted-foreground">No notes.</p>
        )}
      </DetailCard>
    </div>
  );
}

function DetailCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border bg-card p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">{title}</h2>
      {children}
    </section>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1 text-sm">
      <div className="text-muted-foreground">{label}</div>
      <div className="max-w-[70%] text-right">{value}</div>
    </div>
  );
}

function formatDate(d: string | Date) {
  const date = new Date(d);
  return date.toLocaleDateString();
}
