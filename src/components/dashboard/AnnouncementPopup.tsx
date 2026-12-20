import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { BusinessAnnouncement } from "@/lib/announcements";

interface AnnouncementPopupProps {
  announcement: BusinessAnnouncement | null;
  acknowledging: boolean;
  onAcknowledge: (announcementId: string) => void;
}

export function AnnouncementPopup({ announcement, acknowledging, onAcknowledge }: AnnouncementPopupProps) {
  const isOpen = Boolean(announcement);

  return (
    <Dialog open={isOpen}>
      <DialogContent
        className="sm:max-w-lg"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{announcement?.title || "Announcement"}</DialogTitle>
          <DialogDescription>
            Important update from Royalty Stamp administration.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-xl border bg-muted/30 p-4 text-sm whitespace-pre-line text-foreground">
          {announcement?.message}
        </div>
        <div className="flex justify-end pt-2">
          <Button
            type="button"
            onClick={() => announcement && onAcknowledge(announcement.id)}
            disabled={!announcement || acknowledging}
          >
            {acknowledging ? "Saving..." : "Got it"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}