import type { NextApiRequest, NextApiResponse } from "next";
import { requireBusinessAnnouncementAccess } from "@/lib/server/announcementAccess";
import { acknowledgeAnnouncement, listBusinessAnnouncementsForUser } from "@/lib/server/announcementRepository";

type BusinessAnnouncementRequestBody = {
  action: "acknowledge";
  announcementId: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const access = await requireBusinessAnnouncementAccess(req);

    if (req.method === "GET") {
      const announcements = await listBusinessAnnouncementsForUser(access.userId);
      return res.status(200).json({ success: true, announcements });
    }

    if (req.method === "POST") {
      const body = req.body as BusinessAnnouncementRequestBody;

      if (body.action !== "acknowledge") {
        return res.status(400).json({ success: false, error: "Unsupported announcement action." });
      }

      await acknowledgeAnnouncement(access.userId, body.announcementId);
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ success: false, error: "Method not allowed." });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected announcement API error";
    const status =
      message === "Not authenticated"
        ? 401
        : message.includes("Business Admin access required")
          ? 403
          : 400;

    return res.status(status).json({ success: false, error: message });
  }
}