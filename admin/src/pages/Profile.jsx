import { useEffect, useState } from "react";
import { getMyProfile } from "../api/profile";
import { ErrorBanner, InfoRow, Loading, PageShell } from "../components/ui";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError("");
        setProfile(await getMyProfile());
      } catch (e) {
        setError(e.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <PageShell eyebrow="Admin account" title="Profile">
      {loading ? (
        <Loading label="Loading profile…" />
      ) : (
        <>
          <ErrorBanner>{error}</ErrorBanner>

          {profile && (
            <div className="max-w-xl rounded-2xl border bg-card p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-full bg-accent text-lg font-extrabold text-accent-foreground">
                  {(profile.name || profile.email || "?").charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{profile.name || "Admin"}</p>
                  <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
                </div>
              </div>

              <div className="grid gap-2.5">
                <InfoRow label="Name">{profile.name || "—"}</InfoRow>
                <InfoRow label="Email">{profile.email}</InfoRow>
                <InfoRow label="Phone number">{profile.phoneNumber || "—"}</InfoRow>
                <InfoRow label="Roles">{(profile.roles ?? []).join(", ") || "—"}</InfoRow>
              </div>

              <p className="mt-5 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                Admins are added manually — contact a super admin to change these details.
              </p>
            </div>
          )}
        </>
      )}
    </PageShell>
  );
};

export default Profile;