const CLOSE_API_BASE = "https://api.close.com/api/v1";

function getAuthHeader(): string {
  const apiKey = process.env.CLOSE_API_KEY;
  if (!apiKey) throw new Error("CLOSE_API_KEY is not set");
  return "Basic " + Buffer.from(`${apiKey}:`).toString("base64");
}

export type DateRange = "today" | "last7days" | "thismonth";

function getDateRange(range: DateRange): { gte: string; lte: string } {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  const today = fmt(now);

  if (range === "today") {
    return { gte: today, lte: today };
  }

  if (range === "last7days") {
    const past = new Date(now);
    past.setDate(past.getDate() - 6);
    return { gte: fmt(past), lte: today };
  }

  // thismonth
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  return { gte: fmt(firstDay), lte: today };
}

async function closeGet(path: string): Promise<number> {
  const res = await fetch(`${CLOSE_API_BASE}${path}`, {
    headers: {
      Authorization: getAuthHeader(),
      "Content-Type": "application/json",
    },
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Close API error ${res.status}: ${await res.text()}`);
  }

  const json = await res.json();
  return (json.total_results as number) ?? (json.data?.length ?? 0);
}

export interface DashboardMetrics {
  calls: number;
  opportunitiesCreated: number;
  meetings: number;
  wonDeals: number;
}

export async function fetchMetrics(range: DateRange): Promise<DashboardMetrics> {
  const { gte, lte } = getDateRange(range);

  const [calls, opportunitiesCreated, meetings, wonDeals] = await Promise.all([
    closeGet(
      `/activity/call/?date_created__gte=${gte}&date_created__lte=${lte}&_limit=1`
    ),
    closeGet(
      `/opportunity/?date_created__gte=${gte}&date_created__lte=${lte}&_limit=1`
    ),
    closeGet(
      `/activity/meeting/?date_created__gte=${gte}&date_created__lte=${lte}&_limit=1`
    ),
    closeGet(
      `/opportunity/?status_type=won&date_updated__gte=${gte}&date_updated__lte=${lte}&_limit=1`
    ),
  ]);

  return { calls, opportunitiesCreated, meetings, wonDeals };
}
