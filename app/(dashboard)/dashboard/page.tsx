import { createClient } from "@/lib/supabase/server";
import DashboardContent from "@/components/DashboardContent";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <DashboardContent userEmail={user?.email ?? ""} />;
}
