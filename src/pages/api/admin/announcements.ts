import type { NextApiRequest, NextApiResponse } from "next";
import { requireSuperAdmin } from "@/lib/server/adminAuth";
import { createAnnouncement, deleteAnnouncement, listAnnouncements, setAnnouncementPublished } from "@/lib/server/announcementRepository";
import type { AnnouncementFormInput } from "@/lib/announcements";

type AnnouncementAdminRequestBody =
  | ({ action?: "create" } & AnnouncementFormInput)
  | { action: "publish"; announcementId: string }
  | { action: "unpublish"; announcementId: string }
  | { action: "delete"; announcementId: string };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const userId = await requireSuperAdmin(req);

    if (req.method === "GET") {
      const announcements = await listAnnouncements();
      return res.status(200).json({ success: true, announcements });
    }

    if (req.method === "POST") {
      const body = req.body as AnnouncementAdminRequestBody;
      const action = body.action || "create";

      if (action === "create") {
        const announcement = await createAnnouncement(body, userId);
        return res.status(200).json({ success: true, announcement });
      }

      if (action === "publish") {
        const announcement = await setAnnouncementPublished(body.announcementId, true, userId);
        return res.status(200).json({ success: true, announcement });
      }

      if (action === "unpublish") {
        const announcement = await setAnnouncementPublished(body.announcementId, false, userId);
        return res.status(200).json({ success: true, announcement });
      }

      if (action === "delete") {
        await deleteAnnouncement(body.announcementId);
        return res.status(200).json({ success: true });
      }

      return res.status(400).json({ success: false, error: "Unsupported announcement action." });
    }

    return res.status(405).json({ success: false, error: "Method not allowed." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected announcement API error";
    const status = message === "Not authenticated" ? 401 : message.includes("Super Admin access required") ? 403 : 400;
    return res.status(status).json({ success: false, error: message });
  }
}