import type { NextApiRequest } from "next";
import { createClient } from "@supabase/supabase-js";
import { createServiceClient } from "@/lib/server/adminAuth";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export type InvoiceSuperAdminContext = {
  userId: string;
};

export async function requireInvoiceSuperAdminAccess(req: NextApiRequest): Promise<InvoiceSuperAdminContext> {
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
    throw new Error("Could not verify Super Admin access");
  }

  const isSuperAdmin = Boolean(profile?.is_super_admin) || profile?.role === "super_admin";
  if (!isSuperAdmin) {
    throw new Error("Super Admin access required");
  }

  return { userId: userData.user.id };
}