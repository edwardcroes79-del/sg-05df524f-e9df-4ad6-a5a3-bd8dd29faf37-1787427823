import type { NextApiRequest, NextApiResponse } from "next";
import { requireSuperAdmin } from "@/lib/server/adminAuth";
import { createAnnouncement, deleteAnnouncement, listAnnouncements, setAnnouncementPublished } from "@/lib/server/announcementRepository";
import type { AnnouncementFormInput } from "@/lib/announcements";

type CreateAnnouncementRequestBody = { action?: "create" } & AnnouncementFormInput;
type PublishAnnouncementRequestBody = { action: "publish"; announcementId: string };
type UnpublishAnnouncementRequestBody = { action: "unpublish"; announcementId: string };
type DeleteAnnouncementRequestBody = { action: "delete"; announcementId: string };

type AnnouncementAdminRequestBody =
  | CreateAnnouncementRequestBody
  | PublishAnnouncementRequestBody
  | UnpublishAnnouncementRequestBody
  | DeleteAnnouncementRequestBody;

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
        const createBody = body as CreateAnnouncementRequestBody;
        const announcement = await createAnnouncement(createBody, userId);
        return res.status(200).json({ success: true, announcement });
      }

      if (action === "publish") {
        const publishBody = body as PublishAnnouncementRequestBody;
        const announcement = await setAnnouncementPublished(publishBody.announcementId, true, userId);
        return res.status(200).json({ success: true, announcement });
      }

      if (action === "unpublish") {
        const unpublishBody = body as UnpublishAnnouncementRequestBody;
        const announcement = await setAnnouncementPublished(unpublishBody.announcementId, false, userId);
        return res.status(200).json({ success: true, announcement });
      }

      if (action === "delete") {
        const deleteBody = body as DeleteAnnouncementRequestBody;
        await deleteAnnouncement(deleteBody.announcementId);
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