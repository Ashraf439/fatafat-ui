import { Download, Share, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInstallPrompt } from "@/pwa/useInstallPrompt";

export function InstallBanner() {
  const { visible, canPrompt, isIos, install, dismiss } = useInstallPrompt();
  if (!visible) return null;

  return (
    <div className="pt-safe bg-foreground text-background">
      <div className="flex items-center gap-3 px-4 py-2.5">
        <img src="/icon-192.png" alt="" className="size-9 rounded-lg" />
        <p className="flex-1 text-xs leading-snug">
          {canPrompt ? (
            "Install Fatafat Rider for full-screen use and job alerts."
          ) : isIos ? (
            <>
              Tap <Share className="inline size-3.5 align-[-2px]" /> then <b>Add to Home Screen</b> to install.
            </>
          ) : null}
        </p>
        {canPrompt && (
          <Button size="sm" onClick={install}>
            <Download /> Install
          </Button>
        )}
        <button type="button" onClick={dismiss} aria-label="Dismiss" className="p-1 opacity-70">
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
