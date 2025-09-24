import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const idNum = Number(params.id);
    if (!Number.isFinite(idNum)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    await prisma.application.delete({ where: { id: idNum } });
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error("DELETE /api/applications/[id] error", e);
    return NextResponse.json({ error: "Failed to delete application" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const idNum = Number(params.id);
    if (!Number.isFinite(idNum)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }
    const body = await request.json().catch(() => ({}));
    const { response } = body as { response?: string };

    const allowed = ["Pending", "Replied", "Interview", "Accepted", "Rejected"];
    const data: Record<string, unknown> = {};
    if (response) {
      if (!allowed.includes(response)) {
        return NextResponse.json({ error: "Invalid response value" }, { status: 400 });
      }
      data.response = response;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const updated = await prisma.application.update({ where: { id: idNum }, data });
    return NextResponse.json(updated);
  } catch (e) {
    console.error("PATCH /api/applications/[id] error", e);
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}
