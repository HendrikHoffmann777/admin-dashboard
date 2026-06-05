import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchMetrics, type DateRange } from "@/lib/close";

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const range = (request.nextUrl.searchParams.get("range") ?? "today") as DateRange;
  const validRanges: DateRange[] = ["today", "last7days", "thismonth"];
  if (!validRanges.includes(range)) {
    return NextResponse.json({ error: "Invalid range" }, { status: 400 });
  }

  try {
    const metrics = await fetchMetrics(range);
    return NextResponse.json(metrics);
  } catch (err) {
    console.error("Close API error:", err);
    return NextResponse.json(
      { error: "Fehler beim Laden der Close-Daten" },
      { status: 500 }
    );
  }
}
