import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sparkles } from "lucide-react";
import { isNewYear2027Announcement, type BusinessAnnouncement } from "@/lib/announcements";

interface AnnouncementPopupProps {
  announcement: BusinessAnnouncement | null;
  acknowledging: boolean;
  onAcknowledge: (announcementId: string) => void;
}

export function AnnouncementPopup({ announcement, acknowledging, onAcknowledge }: AnnouncementPopupProps) {
  const isOpen = Boolean(announcement);
  const isNewYearVariant = isNewYear2027Announcement(announcement);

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
            {isNewYearVariant ? (
              <div className="relative overflow-hidden rounded-[1.5rem] border border-amber-300/40 bg-[linear-gradient(180deg,rgba(255,251,235,0.96),rgba(255,247,214,0.92))] p-4 shadow-[0_18px_40px_-28px_rgba(180,120,20,0.55)] sm:p-5">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.28),transparent_72%)]" />
                <div className="pointer-events-none absolute right-4 top-4 text-amber-400/70">
                  <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="pointer-events-none absolute left-5 top-10 text-amber-300/80">
                  <Sparkles className="h-3 w-3" />
                </div>
                <div className="pointer-events-none absolute bottom-5 right-8 text-amber-500/65">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>

                <div className="relative space-y-4">
                  <div className="text-center">
                    <p className="font-heading text-[0.7rem] font-semibold uppercase tracking-[0.38em] text-amber-700/80 sm:text-xs">
                      Royalty Stamp Celebration
                    </p>
                    <h3 className="mt-2 font-heading text-2xl font-bold tracking-[0.16em] text-amber-600 drop-shadow-[0_1px_0_rgba(255,251,235,0.85)] sm:text-3xl">
                      HAPPY NEW YEAR 2027!
                    </h3>
                  </div>

                  <div className="min-w-0 max-w-full whitespace-pre-wrap break-words rounded-xl border border-amber-400/20 bg-white/70 p-4 text-sm leading-6 text-foreground backdrop-blur-[1px]">
                    {announcement?.message}
                  </div>
                </div>
              </div>
            ) : (
              <div className="min-w-0 max-w-full whitespace-pre-wrap break-words rounded-xl border bg-muted/30 p-4 text-sm leading-6 text-foreground">
                {announcement?.message}
              </div>
            )}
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