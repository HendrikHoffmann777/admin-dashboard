const CLOSE_API_BASE = "https://api.close.com/api/v1";

// User-IDs direkt aus Close API (GET /api/v1/user/)
// Opener 2 = Renney  →  o2@hoffmann-wd.de
// Opener 3 = Karib   →  o3@hoffmann-wd.de
const USERS = {
  renney: {
    id: "user_8aTaFHt8ibP9z2u36XGGebbMVGJpqKcaUgpV78UMAwl",
    displayName: "Renney",
  },
  karib: {
    id: "user_s3SCQuYijLchWgQBhJSsKH58DfsMcABDptmhto3UAXz",
    displayName: "Karib",
  },
} as const;

function authHeader(): string {
  const key = process.env.CLOSE_API_KEY;
  if (!key) throw new Error("CLOSE_API_KEY ist nicht gesetzt");
  return "Basic " + Buffer.from(`${key}:`).toString("base64");
}

async function closeGet(path: string): Promise<any> {
  const res = await fetch(`${CLOSE_API_BASE}${path}`, {
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Close API ${res.status}: ${await res.text()}`);
  return res.json();
}

export type DateRange = "today" | "thisweek" | "thismonth";

function getDateRange(range: DateRange): { gte: string; lte: string } {
  const now = new Date();

  // Tagesbeginn 00:00:00.000Z und Tagesende 23:59:59.999Z für ein Datum
  const dayStart = (d: Date) => {
    const s = new Date(d);
    s.setUTCHours(0, 0, 0, 0);
    return s.toISOString(); // YYYY-MM-DDTHH:mm:ss.sssZ
  };
  const dayEnd = (d: Date) => {
    const s = new Date(d);
    s.setUTCHours(23, 59, 59, 999);
    return s.toISOString();
  };

  if (range === "today") {
    return { gte: dayStart(now), lte: dayEnd(now) };
  }

  if (range === "thisweek") {
    const day = now.getUTCDay();
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setUTCDate(now.getUTCDate() + diff);
    return { gte: dayStart(monday), lte: dayEnd(now) };
  }

  const firstOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return { gte: dayStart(firstOfMonth), lte: dayEnd(now) };
}

// Holt alle Calls eines Users im Zeitraum (in- und outbound, mit Pagination)
async function fetchAllCalls(userId: string, gte: string, lte: string): Promise<any[]> {
  const all: any[] = [];
  let skip = 0;
  while (true) {
    const data = await closeGet(
      `/activity/call/?user_id=${userId}&date_created__gte=${gte}&date_created__lte=${lte}&_limit=100&_skip=${skip}`
    );
    const page: any[] = data.data ?? [];
    all.push(...page);
    if (!data.has_more || skip >= 900) break;
    skip += 100;
  }
  return all;
}

// Termin = Call bei dem "Setting vereinbart am" irgendwo im Protokoll steht
function isTermin(call: any): boolean {
  return JSON.stringify(call).includes("Setting vereinbart am");
}

// Opportunities die von diesem User erstellt wurden (gefiltert nach created_by)
async function countOpps(userId: string, gte: string, lte: string): Promise<number> {
  let count = 0;
  let skip = 0;
  while (true) {
    const data = await closeGet(
      `/opportunity/?date_created__gte=${gte}&date_created__lte=${lte}&_limit=100&_skip=${skip}`
    );
    const opps: any[] = data.data ?? [];
    count += opps.filter((o) => o.created_by === userId).length;
    if (!data.has_more || skip >= 1900) break;
    skip += 100;
  }
  return count;
}

export interface UserMetrics {
  name: string;
  calls: number;
  termine: number;
  opportunities: number;
}

export interface DashboardMetrics {
  renney: UserMetrics;
  karib: UserMetrics;
}

export async function fetchDashboardMetrics(range: DateRange): Promise<DashboardMetrics> {
  const { gte, lte } = getDateRange(range);

  const [renneyCalls, karibCalls, renneyOpps, karibOpps] = await Promise.all([
    fetchAllCalls(USERS.renney.id, gte, lte),
    fetchAllCalls(USERS.karib.id, gte, lte),
    countOpps(USERS.renney.id, gte, lte),
    countOpps(USERS.karib.id, gte, lte),
  ]);

  return {
    renney: {
      name: USERS.renney.displayName,
      calls: renneyCalls.length,
      termine: renneyCalls.filter(isTermin).length,
      opportunities: renneyOpps,
    },
    karib: {
      name: USERS.karib.displayName,
      calls: karibCalls.length,
      termine: karibCalls.filter(isTermin).length,
      opportunities: karibOpps,
    },
  };
}
