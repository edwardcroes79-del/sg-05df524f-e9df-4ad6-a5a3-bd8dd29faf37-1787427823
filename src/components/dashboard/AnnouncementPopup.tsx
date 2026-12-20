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
        className="box-border w-[calc(100vw-32px)] max-w-[calc(100vw-32px)] overflow-hidden rounded-xl p-0 sm:w-full sm:max-w-lg sm:rounded-lg [&_*]:box-border [&>button]:right-3 [&>button]:top-3 [&>button]:z-20 [&>button]:rounded-full [&>button]:bg-background [&>button]:p-1.5 [&>button]:shadow-sm [&>button]:ring-1 [&>button]:ring-border sm:[&>button]:right-4 sm:[&>button]:top-4"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <div className="flex max-h-[calc(100dvh-32px)] min-w-0 max-w-full flex-col overflow-hidden sm:max-h-[calc(100vh-4rem)]">
          <div className="shrink-0 border-b bg-background px-4 pb-4 pr-14 pt-5 sm:px-6 sm:pb-5 sm:pr-16 sm:pt-6">
            <DialogHeader className="min-w-0 space-y-2 text-left">
              <DialogTitle className="min-w-0 max-w-full break-words pr-1 text-base leading-6 sm:text-lg">
                {announcement?.title || "Announcement"}
              </DialogTitle>
              <DialogDescription className="min-w-0 max-w-full break-words pr-1 leading-5">
                Important update from Royalty Stamp administration.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 sm:px-6">
            <div className="min-w-0 max-w-full whitespace-pre-wrap break-words rounded-xl border bg-muted/30 p-4 text-sm leading-6 text-foreground">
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