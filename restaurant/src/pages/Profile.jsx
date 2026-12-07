import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { CalendarDays, Camera, ImagePlus, Loader2, Mail, MapPin, Pencil, Phone, ShieldCheck, Store, UserRound, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAuth } from "../context/AuthContext";
import { getMyRestaurantProfile, updateMyRestaurantProfile, uploadRestaurantImage } from "../api/restaurant";
import { optimizedImage } from "../lib/images";
import { MapAddressPicker } from "../components/MapAddressPicker";
import { ViewOnMap } from "../components/ViewOnMap";

const emptyForm = { name: "", street: "", landmark: "", city: "", state: "", pincode: "", lat: null, lng: null };

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function toForm(profile) {
  return {
    name: profile.name ?? "",
    street: profile.street ?? "",
    landmark: profile.landmark ?? "",
    city: profile.city ?? "",
    state: profile.state ?? "",
    pincode: profile.pincode ?? "",
    lat: profile.latitude ?? null,
    lng: profile.longitude ?? null,
  };
}

export default function Profile() {
  const { account, permissions } = useAuth();
  const canEdit = Boolean(permissions.RESTAURANT_EDIT);

  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMyRestaurantProfile()
      .then((p) => {
        setProfile(p);
        setForm(toForm(p));
      })
      .catch((err) => setError(err.message || "Couldn't load your restaurant profile."));
  }, []);

  function startEditing() {
    setForm(toForm(profile));
    setEditing(true);
  }

  function cancelEditing() {
    setForm(toForm(profile));
    setEditing(false);
  }

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleAddressSelect({ street, city, state, pincode, lat, lng }) {
    setForm((f) => ({
      ...f,
      street: street || f.street,
      city: city || f.city,
      state: state || f.state,
      pincode: pincode || f.pincode,
      lat,
      lng,
    }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await updateMyRestaurantProfile({
        name: form.name,
        street: form.street,
        landmark: form.landmark,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        latitude: form.lat,
        longitude: form.lng,
      });
      setProfile(updated);
      setForm(toForm(updated));
      setEditing(false);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.message || "Couldn't save your changes.");
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>;
  }

  if (!profile) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-56 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Profile</h1>
          <p className="text-sm text-muted-foreground">Your restaurant's details, as customers see them.</p>
        </div>
        {canEdit && !editing && (
          <Button variant="outline" onClick={startEditing}>
            <Pencil /> Edit
          </Button>
        )}
      </div>

      {!editing && (
        <Card className="space-y-3 p-4">
          <h3 className="text-sm font-bold text-muted-foreground">Account</h3>

          <div className="flex items-center gap-2 text-sm">
            <UserRound className="size-4 shrink-0 text-muted-foreground" />
            <span className="font-medium">{account?.name || profile.ownerName || "—"}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Mail className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 wrap-anywhere font-medium">{account?.email || "—"}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Phone className="size-4 shrink-0 text-muted-foreground" />
            <span className="font-medium">{account?.phoneNumber || "—"}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck className="size-4 shrink-0 text-muted-foreground" />
            <span className="font-medium capitalize">{account?.status?.toLowerCase() || "—"}</span>
          </div>

          {formatDate(account?.createdAt) && (
            <div className="flex items-center gap-2 text-sm">
              <CalendarDays className="size-4 shrink-0 text-muted-foreground" />
              <span className="font-medium">Member since {formatDate(account.createdAt)}</span>
            </div>
          )}

          {account?.roles?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {account.roles.map((role) => (
                <Badge key={role} variant="secondary" className="text-[10px]">
                  {role.replaceAll("_", " ")}
                </Badge>
              ))}
            </div>
          )}
        </Card>
      )}

      {editing ? (
        <Card className="space-y-4 p-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Restaurant name</Label>
            <Input id="name" value={form.name} onChange={(e) => updateField("name", e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label>Location</Label>
            <MapAddressPicker
              initialCenter={form.lat != null ? { lat: form.lat, lng: form.lng } : undefined}
              initialZoom={form.lat != null ? 16 : undefined}
              onAddressSelect={handleAddressSelect}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="street">Street / area</Label>
              <Input id="street" value={form.street} onChange={(e) => updateField("street", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="landmark">Landmark (optional)</Label>
              <Input id="landmark" value={form.landmark} onChange={(e) => updateField("landmark", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={form.city} onChange={(e) => updateField("city", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="state">State</Label>
              <Input id="state" value={form.state} onChange={(e) => updateField("state", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pincode">Pincode</Label>
              <Input id="pincode" value={form.pincode} onChange={(e) => updateField("pincode", e.target.value)} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={cancelEditing} disabled={saving}>
              <X /> Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving || !form.name.trim()}>
              {saving && <Loader2 className="animate-spin" />} Save changes
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="space-y-4 p-4">
          <CoverPhoto
            imageUrl={profile.imageUrl}
            name={profile.name}
            canEdit={canEdit}
            onChange={(imageUrl) => setProfile((p) => ({ ...p, imageUrl }))}
          />

          <div className="flex items-center gap-3">
            <span className="flex size-12 items-center justify-center rounded-xl bg-accent text-primary">
              <Store className="size-6" />
            </span>
            <div>
              <h2 className="text-lg font-bold">{profile.name}</h2>
              {profile.ownerName && <p className="text-sm text-muted-foreground">Owner: {profile.ownerName}</p>}
            </div>
          </div>

          <div className="flex items-start gap-2 text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            {profile.street || profile.city ? (
              <p>
                {[profile.street, profile.landmark, profile.city, profile.state, profile.pincode].filter(Boolean).join(", ")}
              </p>
            ) : (
              <p className="text-muted-foreground">No address on file yet.</p>
            )}
          </div>

          {profile.latitude != null && profile.longitude != null ? (
            <ViewOnMap lat={profile.latitude} lng={profile.longitude} name={profile.name} />
          ) : (
            <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
              {canEdit
                ? 'No pinned location yet — tap "Edit" and drop a pin so customers can find you on the map.'
                : "This restaurant doesn't have a pinned location yet."}
            </p>
          )}
        </Card>
      )}

    </div>
  );
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Restaurant cover photo (shown to customers on the restaurant page), with upload/replace. */
function CoverPhoto({ imageUrl, name, canEdit, onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return toast.error("Please choose a JPEG, PNG or WEBP image.");
    if (file.size > MAX_IMAGE_BYTES) return toast.error("That photo is over 5 MB. Please pick a smaller one.");

    setUploading(true);
    try {
      const res = await uploadRestaurantImage(file);
      onChange(res.imageUrl);
      toast.success("Restaurant photo updated.");
    } catch (err) {
      toast.error(err.message || "Couldn't upload the photo.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-muted">
      {imageUrl ? (
        <img
          src={optimizedImage(imageUrl, { width: 1200 })}
          alt={`${name} cover`}
          className="size-full object-cover"
        />
      ) : (
        <div className={cn("flex size-full flex-col items-center justify-center gap-1.5 px-4 text-center text-sm text-muted-foreground", canEdit && "pb-12")}>
          <ImagePlus className="size-7" />
          {canEdit ? "Add a photo so customers recognise your restaurant." : "No restaurant photo yet."}
        </div>
      )}

      {canEdit && (
        <>
          <input ref={inputRef} type="file" accept={IMAGE_TYPES.join(",")} className="hidden" onChange={handleFile} />
          <Button
            size="sm"
            variant="outline"
            className="absolute right-3 bottom-3 shadow-sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="animate-spin" /> : <Camera />}
            {uploading ? "Uploading…" : imageUrl ? "Change photo" : "Upload photo"}
          </Button>
        </>
      )}
    </div>
  );
}