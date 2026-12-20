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