import { FormField } from "@/components/FormField";
import { MapAddressPicker } from "@/components/MapAddressPicker";

/**
 * The address inputs shared by registration and the address dialog. `form` comes from useForm.
 * The map picker sets the pin (latitude / longitude: riders navigate to it and the handoff is checked
 * against it) and auto-fills street / city / state / pincode; landmark and flat/floor stay manual.
 */
export function AddressFields({ form }) {
  const { latitude, longitude } = form.values;
  const hasPin = latitude != null && latitude !== "" && longitude != null && longitude !== "";

  const fillFromMap = ({ street, city, state, pincode, lat, lng }) => {
    // Always keep the pin (rounded to the column's 7 decimals).
    if (lat != null && lng != null) {
      form.setValue("latitude", Number(Number(lat).toFixed(7)));
      form.setValue("longitude", Number(Number(lng).toFixed(7)));
    }
    // Only overwrite fields the geocoder actually resolved; landmark & flat stay manual.
    if (street) form.setValue("street", street);
    if (city) form.setValue("city", city);
    if (state) form.setValue("state", state);
    if (pincode) form.setValue("pincode", pincode.replace(/\D/g, "").slice(0, 6));
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <MapAddressPicker
          onAddressSelect={fillFromMap}
          initialCenter={hasPin ? { lat: Number(latitude), lng: Number(longitude) } : undefined}
          initialZoom={hasPin ? 16 : undefined}
        />
        {form.error("latitude") ? (
          <p className="text-xs font-medium text-destructive">{form.error("latitude")}</p>
        ) : hasPin ? (
          <p className="text-xs text-success">Pin set. Drag it to your exact door; your rider is sent here.</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Search, tap the map or use your current location to drop a pin. Required for delivery.
          </p>
        )}
      </div>
      <FormField label="Street / area" autoComplete="address-line1" placeholder="12-3, Main Road" error={form.error("street")} {...form.field("street")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Landmark" placeholder="Near City Mall" error={form.error("landmark")} {...form.field("landmark")} />
        <FormField label="Flat / floor (optional)" autoComplete="address-line2" {...form.field("floorOrApartment")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="City" autoComplete="address-level2" error={form.error("city")} {...form.field("city")} />
        <FormField label="State" autoComplete="address-level1" error={form.error("state")} {...form.field("state")} />
        <FormField label="Pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" error={form.error("pincode")} {...form.field("pincode")} />
      </div>
    </div>
  );
}
