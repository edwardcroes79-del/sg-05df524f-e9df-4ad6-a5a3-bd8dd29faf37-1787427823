import { createServiceClient } from "@/lib/server/adminAuth";
import type { AnnouncementFormInput, AnnouncementRecord, BusinessAnnouncement } from "@/lib/announcements";
import { validateAnnouncementInput } from "@/lib/announcements";

function mapBusinessAnnouncement(row: AnnouncementRecord): BusinessAnnouncement {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    publishedAt: row.published_at,
  };
}

export async function listAnnouncements() {
  const admin = createServiceClient();
  const { data, error } = await admin
    .from("global_announcements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Could not load announcements");
  }

  return (data ?? []) as AnnouncementRecord[];
}

export async function createAnnouncement(input: AnnouncementFormInput, userId: string) {
  const admin = createServiceClient();
  const validated = validateAnnouncementInput(input);

  const { data, error } = await admin
    .from("global_announcements")
    .insert({
      title: validated.title,
      message: validated.message,
      created_by: userId,
      updated_by: userId,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error("Could not create announcement");
  }

  return data as AnnouncementRecord;
}

export async function setAnnouncementPublished(id: string, published: boolean, userId: string) {
  const admin = createServiceClient();
  const now = new Date().toISOString();

  const { data, error } = await admin
    .from("global_announcements")
    .update({
      is_published: published,
      published_at: published ? now : null,
      unpublished_at: published ? null : now,
      updated_by: userId,
      updated_at: now,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Could not ${published ? "publish" : "unpublish"} announcement`);
  }

  return data as AnnouncementRecord;
}

export async function deleteAnnouncement(id: string) {
  const admin = createServiceClient();
  const { error } = await admin.from("global_announcements").delete().eq("id", id);

  if (error) {
    throw new Error("Could not delete announcement");
  }
}

export async function listBusinessAnnouncementsForUser(userId: string) {
  const admin = createServiceClient();

  const [{ data: announcements, error: announcementsError }, { data: acknowledgements, error: acknowledgementsError }] = await Promise.all([
    admin
      .from("global_announcements")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: true })
      .order("created_at", { ascending: true }),
    admin
      .from("global_announcement_acknowledgements")
      .select("announcement_id")
      .eq("user_id", userId),
  ]);

  if (announcementsError) {
    throw new Error("Could not load announcements");
  }

  if (acknowledgementsError) {
    throw new Error("Could not load announcement acknowledgements");
  }

  const acknowledgedIds = new Set((acknowledgements ?? []).map((row) => row.announcement_id));
  return ((announcements ?? []) as AnnouncementRecord[])
    .filter((announcement) => !acknowledgedIds.has(announcement.id))
    .map(mapBusinessAnnouncement);
}

export async function acknowledgeAnnouncement(userId: string, announcementId: string) {
  const admin = createServiceClient();

  const { data: announcement, error: announcementError } = await admin
    .from("global_announcements")
    .select("id")
    .eq("id", announcementId)
    .eq("is_published", true)
    .maybeSingle();

  if (announcementError || !announcement) {
    throw new Error("Announcement not found");
  }

  const { error } = await admin
    .from("global_announcement_acknowledgements")
    .upsert(
      {
        announcement_id: announcementId,
        user_id: userId,
      },
      {
        onConflict: "announcement_id,user_id",
        ignoreDuplicates: true,
      }
    );

  if (error) {
    throw new Error("Could not save announcement acknowledgement");
  }
}