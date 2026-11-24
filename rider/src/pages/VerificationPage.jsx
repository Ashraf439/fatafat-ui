import { Clock3, LogOut, RefreshCw, ShieldX, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";
import { useShift } from "@/features/shift/ShiftProvider";

/** Shown instead of the app until an admin approves the rider (or when the profile can't load). */
export function VerificationPage({ error }) {
  const { user, logout } = useAuth();
  const { profile, profileQuery } = useShift();
  const rejected = profile?.verificationStatus === "REJECTED";

  let Icon = Clock3;
  let title = "Application under review";
  let body =
    "We're checking your licence and ID. This usually takes a day or two. You'll be able to go online as soon as you're approved.";
  if (error) {
    Icon = WifiOff;
    title = "Couldn't load your account";
    body = error.message;
  } else if (rejected) {
    Icon = ShieldX;
    title = "Application not approved";
    body = profile?.rejectionReason
      ? `Reason: ${profile.rejectionReason}`
      : "Your application wasn't approved. Contact support if you think this is a mistake.";
  }

  return (
    <div className="pt-safe pb-safe mx-auto flex min-h-dvh max-w-md flex-col px-6">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className={`grid size-20 place-items-center rounded-full ${rejected || error ? "bg-red-100" : "bg-amber-100"}`}>
          <Icon className={`size-9 ${rejected || error ? "text-destructive" : "text-warning"}`} />
        </div>
        <h1 className="mt-6 text-2xl font-extrabold">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{body}</p>
        {profile && (
          <div className="mt-6 w-full rounded-xl border bg-card p-4 text-left text-sm">
            <p className="font-semibold">{profile.name}</p>
            <p className="text-muted-foreground">{profile.email ?? user?.email}</p>
            <p className="mt-2 text-muted-foreground">
              {profile.vehicleModel} · {profile.vehicleNumber}
            </p>
          </div>
        )}
      </div>
      <div className="grid gap-3 pb-8">
        {!rejected && (
          <Button size="lg" onClick={() => profileQuery.refetch()} disabled={profileQuery.isFetching}>
            <RefreshCw className={profileQuery.isFetching ? "animate-spin" : ""} /> Check again
          </Button>
        )}
        <Button size="lg" variant="outline" onClick={logout}>
          <LogOut /> Sign out
        </Button>
      </div>
    </div>
  );
}
