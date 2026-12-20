import type { NextApiRequest } from "next";
import { createClient } from "@supabase/supabase-js";
import { createServiceClient } from "@/lib/server/adminAuth";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export async function requireBusinessAnnouncementAccess(req: NextApiRequest) {
  if (!supabaseUrl || !anonKey) {
    throw new Error("Supabase server configuration is incomplete");
  }

  const authorization = req.headers.authorization;
  if (!authorization) {
    throw new Error("Missing authorization header");
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    global: {
      headers: {
        Authorization: authorization,
      },
    },
  });

  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) {
    throw new Error("Not authenticated");
  }

  const admin = createServiceClient();
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("is_super_admin, role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error("Could not verify announcement access");
  }

  if (profile?.is_super_admin || profile?.role === "super_admin") {
    throw new Error("Business Admin access required");
  }

  const [{ data: ownedBusiness }, { data: membership }] = await Promise.all([
    admin
      .from("businesses")
      .select("id")
      .eq("owner_id", userData.user.id)
      .limit(1)
      .maybeSingle(),
    admin
      .from("business_users")
      .select("id")
      .eq("user_id", userData.user.id)
      .eq("status", "active")
      .in("role", ["owner", "admin", "corporate_admin"])
      .limit(1)
      .maybeSingle(),
  ]);

  if (!ownedBusiness && !membership) {
    throw new Error("Business Admin access required");
  }

  return { userId: userData.user.id };
}