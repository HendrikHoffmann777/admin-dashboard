import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fetchDashboardMetrics, type DateRange } from "@/lib/close";

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const range = (request.nextUrl.searchParams.get("range") ?? "today") as DateRange;
  if (!["today", "thisweek", "thismonth"].includes(range)) {
    return NextResponse.json({ error: "Ungültiger Zeitraum" }, { status: 400 });
  }

  try {
    const metrics = await fetchDashboardMetrics(range);
    return NextResponse.json(metrics);
  } catch (err) {
    console.error("Close API Fehler:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unbekannter Fehler" },
      { status: 500 }
    );
  }
}
