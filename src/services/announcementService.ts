import { supabase } from "@/integrations/supabase/client";
import type { BusinessAnnouncement } from "@/lib/announcements";

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.error || "Announcement request failed");
  }

  return payload as T;
}

async function getAccessToken() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (!token) {
    throw new Error("Not authenticated");
  }

  return token;
}

export async function fetchBusinessAnnouncements() {
  const token = await getAccessToken();
  const response = await fetch("/api/business/announcements", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseJsonResponse<{ success: true; announcements: BusinessAnnouncement[] }>(response);
}

export async function acknowledgeBusinessAnnouncement(announcementId: string) {
  const token = await getAccessToken();
  const response = await fetch("/api/business/announcements", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      action: "acknowledge",
      announcementId,
    }),
  });

  return parseJsonResponse<{ success: true }>(response);
}