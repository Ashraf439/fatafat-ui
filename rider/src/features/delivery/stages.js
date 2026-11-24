/**
 * The rider-side delivery flow. Each backend status maps to what the rider is doing now
 * and the single action that moves the delivery forward.
 */
export const STAGES = {
  PENDING: {
    step: 0,
    headline: "Head to the restaurant",
    target: "pickup",
    action: { next: "PICKED_UP", label: "I've picked up the order", confirm: "Confirm you have every item in the order." },
  },
  PICKED_UP: {
    step: 1,
    headline: "Order picked up",
    target: "drop",
    action: { next: "ON_THE_WAY", label: "Start trip to customer" },
  },
  ON_THE_WAY: {
    step: 2,
    headline: "Deliver to the customer",
    target: "drop",
    action: { next: "DELIVERED", label: "Complete delivery" },
  },
};

export const STEP_LABELS = ["Pickup", "Picked up", "On the way", "Delivered"];

/** What the restaurant is doing, in rider terms. */
export const ORDER_STATUS_HINT = {
  PLACED: "Restaurant hasn't accepted yet",
  ACCEPTED: "Restaurant accepted the order",
  PREPARING: "Food is being prepared",
  OUT_FOR_DELIVERY: "Ready, collect it now",
};
