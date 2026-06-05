const CLOSE_API_BASE = "https://api.close.com/api/v1";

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
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = fmt(now);

  if (range === "today") return { gte: today, lte: today };

  if (range === "thisweek") {
    const day = now.getDay();
    const diff = day === 0 ? -6 : 1 - day; // Montag als Wochenanfang
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    return { gte: fmt(monday), lte: today };
  }

  return { gte: fmt(new Date(now.getFullYear(), now.getMonth(), 1)), lte: today };
}

async function findUserId(closeName: string): Promise<string> {
  const data = await closeGet("/user/?_limit=100");
  const users: Array<{ id: string; first_name: string; last_name: string; display_name?: string }> =
    data.data ?? [];
  const fullName = (u: typeof users[0]) =>
    `${u.first_name ?? ""} ${u.last_name ?? ""}`.trim();
  const match = users.find(
    (u) =>
      u.display_name?.toLowerCase() === closeName.toLowerCase() ||
      fullName(u).toLowerCase() === closeName.toLowerCase()
  );
  if (!match) throw new Error(`Close-User "${closeName}" nicht gefunden`);
  return match.id;
}

async function fetchAllCalls(userId: string, gte: string, lte: string): Promise<any[]> {
  const all: any[] = [];
  let skip = 0;
  while (true) {
    const data = await closeGet(
      `/activity/call/?user_id=${userId}&date_created__gte=${gte}&date_created__lte=${lte}&_limit=100&_skip=${skip}`
    );
    all.push(...(data.data ?? []));
    if (!data.has_more || skip >= 900) break;
    skip += 100;
  }
  return all;
}

// Termin = Call bei dem irgendein Feld "Setting vereinbart am" enthält
function isTermin(call: any): boolean {
  return JSON.stringify(call).includes("Setting vereinbart am");
}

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

  // In Close heißen die User "Opener 2" und "Opener 3"
  // Im Dashboard werden sie als "Renney" und "Karib" angezeigt
  const [renneyId, karibId] = await Promise.all([
    findUserId("Opener 2"),
    findUserId("Opener 3"),
  ]);

  const [renneyCalls, karibCalls, renneyOpps, karibOpps] = await Promise.all([
    fetchAllCalls(renneyId, gte, lte),
    fetchAllCalls(karibId, gte, lte),
    countOpps(renneyId, gte, lte),
    countOpps(karibId, gte, lte),
  ]);

  return {
    renney: {
      name: "Renney",
      calls: renneyCalls.length,
      termine: renneyCalls.filter(isTermin).length,
      opportunities: renneyOpps,
    },
    karib: {
      name: "Karib",
      calls: karibCalls.length,
      termine: karibCalls.filter(isTermin).length,
      opportunities: karibOpps,
    },
  };
}
