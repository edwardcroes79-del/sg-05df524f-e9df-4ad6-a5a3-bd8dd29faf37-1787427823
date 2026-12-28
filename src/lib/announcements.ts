export interface AnnouncementRecord {
  id: string;
  title: string;
  message: string;
  is_published: boolean;
  published_at: string | null;
  unpublished_at: string | null;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
}

export interface BusinessAnnouncement {
  id: string;
  title: string;
  message: string;
  publishedAt: string | null;
}

export interface AnnouncementFormInput {
  title: string;
  message: string;
}

function normalizeAnnouncementValue(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function isNewYear2027Announcement(
  announcement: Pick<AnnouncementRecord, "title" | "message"> | Pick<BusinessAnnouncement, "title" | "message"> | null
) {
  if (!announcement) return false;

  const normalizedTitle = normalizeAnnouncementValue(announcement.title);
  const normalizedMessage = normalizeAnnouncementValue(announcement.message);
  const titleMatches =
    normalizedTitle === "happy new year 2027" ||
    normalizedTitle === "new year 2027" ||
    normalizedTitle === "2027 new year announcement";
  const messageContains2027Greeting =
    normalizedMessage.includes("happy new year 2027") ||
    normalizedMessage.includes("new year 2027");

  return titleMatches || (normalizedTitle.includes("2027") && messageContains2027Greeting);
}

export function validateAnnouncementInput(input: AnnouncementFormInput) {
  const title = input.title.trim();
  const message = input.message.trim();

  if (!title) {
    throw new Error("Announcement title is required.");
  }

  if (!message) {
    throw new Error("Announcement message is required.");
  }

  if (title.length > 160) {
    throw new Error("Announcement title must be 160 characters or fewer.");
  }

  if (message.length > 5000) {
    throw new Error("Announcement message must be 5000 characters or fewer.");
  }

  return { title, message };
}