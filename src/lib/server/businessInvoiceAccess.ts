import type { NextApiRequest } from "next";
import { createClient } from "@supabase/supabase-js";
import { createServiceClient } from "@/lib/server/adminAuth";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export type BusinessInvoiceAccessContext = {
  userId: string;
  businessId: string;
  role: "owner" | "admin" | "corporate_admin";
};

export async function requireBusinessInvoiceAccess(req: NextApiRequest): Promise<BusinessInvoiceAccessContext> {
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

  const { data: ownedBusiness, error: ownedBusinessError } = await admin
    .from("businesses")
    .select("id")
    .eq("owner_id", userData.user.id)
    .limit(1)
    .maybeSingle();

  if (ownedBusinessError) {
    throw new Error("Could not verify business ownership");
  }

  if (ownedBusiness?.id) {
    return {
      userId: userData.user.id,
      businessId: ownedBusiness.id,
      role: "owner",
    };
  }

  const { data: businessMembership, error: membershipError } = await admin
    .from("business_users")
    .select("business_id, role, status")
    .eq("user_id", userData.user.id)
    .eq("status", "active")
    .in("role", ["owner", "admin", "corporate_admin"])
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    throw new Error("Could not verify business invoice access");
  }

  if (!businessMembership?.business_id || !businessMembership.role) {
    throw new Error("Business Admin access required");
  }

  return {
    userId: userData.user.id,
    businessId: businessMembership.business_id,
    role: businessMembership.role as BusinessInvoiceAccessContext["role"],
  };
}