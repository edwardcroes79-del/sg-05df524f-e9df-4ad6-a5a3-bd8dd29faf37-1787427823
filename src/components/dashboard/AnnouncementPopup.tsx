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

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && announcement && !acknowledging) {
      onAcknowledge(announcement.id);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        className="w-[calc(100vw-1.5rem)] max-w-lg overflow-hidden rounded-xl p-0 sm:max-h-[calc(100vh-4rem)] sm:rounded-lg"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <div className="flex max-h-[calc(100vh-1.5rem)] flex-col sm:max-h-[calc(100vh-4rem)]">
          <div className="shrink-0 border-b bg-background px-4 pb-4 pr-12 pt-5 sm:px-6 sm:pb-5 sm:pt-6">
            <DialogHeader className="space-y-2 text-left">
              <DialogTitle>{announcement?.title || "Announcement"}</DialogTitle>
              <DialogDescription>
                Important update from Royalty Stamp administration.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
            <div className="whitespace-pre-line rounded-xl border bg-muted/30 p-4 text-sm text-foreground">
              {announcement?.message}
            </div>
          </div>

          <div className="shrink-0 border-t bg-background px-4 py-4 sm:px-6">
            <div className="flex justify-end">
              <Button
                type="button"
                onClick={() => announcement && onAcknowledge(announcement.id)}
                disabled={!announcement || acknowledging}
              >
                {acknowledging ? "Saving..." : "Got it"}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}