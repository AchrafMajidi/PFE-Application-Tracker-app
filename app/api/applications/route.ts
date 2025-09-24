import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const responseFilter = url.searchParams.get("response");
    const apps = await prisma.application.findMany({
      where: responseFilter && responseFilter !== "All" ? { response: responseFilter } : undefined,
      orderBy: { dateContacted: "desc" },
    });
    return NextResponse.json(apps);
  } catch (e) {
    console.error("GET /api/applications error", e);
    return NextResponse.json({ error: "Failed to fetch applications" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      company,
      contactName,
      contactRole,
      contactLinkedin,
      dateContacted,
      response = "Pending",
      followUpDate,
      notes,
    } = body ?? {};

    if (!company || !contactName || !contactRole || !dateContacted) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const created = await prisma.application.create({
      data: {
        company,
        contactName,
        contactRole,
        contactLinkedin: contactLinkedin || null,
        dateContacted: new Date(dateContacted),
        response,
        followUpDate: followUpDate ? new Date(followUpDate) : null,
        notes: notes || null,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    console.error("POST /api/applications error", e);
    return NextResponse.json({ error: "Failed to create application" }, { status: 500 });
  }
}
