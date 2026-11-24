import { pincode, required } from "@/lib/validators";

/** True when the saved address carries a map pin (older addresses were saved without one). */
export const hasPin = (address) => address?.latitude != null && address?.longitude != null;

export const ADDRESS_RULES = {
  street: [required("Street")],
  landmark: [required("Landmark")],
  city: [required("City")],
  state: [required("State")],
  pincode: [pincode],
  // Set by the map picker, not typed: riders navigate to this pin.
  latitude: [(v) => (v == null || v === "" ? "Drop a pin on the map so the rider can find you" : null)],
};
