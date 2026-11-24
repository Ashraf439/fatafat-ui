import { BadgeCheck, Bike, LogOut, Mail, MapPin, Phone, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/AuthProvider";
import { useShift } from "@/features/shift/ShiftProvider";
import { useInstallPrompt } from "@/pwa/useInstallPrompt";
import { VEHICLE_LABELS } from "@/lib/format";
import { riderApi } from "@/api/rider";
import { CityPicker } from "@/features/orders/CityPicker";

export function ProfilePage() {
  const { logout } = useAuth();
  const { profile, onShift, active } = useShift();
  const install = useInstallPrompt();

  const signOut = async () => {
    // Don't leave a ghost "available" rider on the matching map: go offline before the session ends.
    if (onShift && !active) await riderApi.setAvailability(false).catch(() => {});
    await logout();
  };

  const initials = (profile?.name ?? "?")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="pt-safe px-4">
      <h1 className="pt-6 text-2xl font-extrabold">Profile</h1>

      <section className="mt-4 flex items-center gap-4 rounded-2xl border bg-card p-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-primary text-xl font-extrabold text-primary-foreground">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold">{profile?.name}</p>
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-success">
            <BadgeCheck className="size-3.5" /> Verified delivery partner
          </p>
        </div>
      </section>

      <section className="mt-3 divide-y rounded-2xl border bg-card">
        <Row icon={Phone} label="Phone" value={profile?.phoneNumber ?? "Not set"} />
        <Row icon={Mail} label="Email" value={profile?.email} />
        <div className="flex items-center gap-3 px-4 py-2.5 text-sm">
          <MapPin className="size-4 text-muted-foreground" />
          <span className="text-muted-foreground">City</span>
          <CityPicker value={profile?.operatingCity ?? null} className="ml-auto h-9 max-w-[55%]" />
        </div>
      </section>

      <h2 className="mt-6 mb-2 px-1 text-sm font-bold text-muted-foreground">Vehicle</h2>
      <section className="divide-y rounded-2xl border bg-card">
        <Row icon={Bike} label="Type" value={VEHICLE_LABELS[profile?.vehicleType] ?? profile?.vehicleType} />
        <Row label="Registration" value={profile?.vehicleNumber} />
        <Row label="Model" value={profile?.vehicleModel} />
        <Row label="Colour" value={profile?.vehicleColor} />
      </section>

      {install.canPrompt && (
        <Button variant="outline" size="lg" className="mt-6 w-full" onClick={install.install}>
          <Smartphone /> Install app on this phone
        </Button>
      )}

      <Button variant="outline" size="lg" className="mt-3 w-full text-destructive" onClick={signOut} disabled={Boolean(active)}>
        <LogOut /> {active ? "Finish your delivery to sign out" : "Sign out"}
      </Button>
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Your city decides which open orders you see. To change other details, contact Fatafat support.
      </p>
    </div>
  );
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 text-sm">
      {Icon ? <Icon className="size-4 text-muted-foreground" /> : <span className="size-4" />}
      <span className="text-muted-foreground">{label}</span>
      <span className="ml-auto truncate font-semibold">{value ?? "—"}</span>
    </div>
  );
}
