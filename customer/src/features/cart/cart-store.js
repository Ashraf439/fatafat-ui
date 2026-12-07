export const MAX_QUANTITY_PER_ITEM = 20;
export const EMPTY_CART = { restaurant: null, lines: [] };
const STORAGE_KEY = "fatafat.cart.v2";
const LEGACY_STORAGE_KEY = "fatafat.cart.v1";

function toLine(item, quantity = 1) {
  return {
    menuId: item.id,
    name: item.dishName,
    price: Number(item.price),
    foodType: item.foodType ?? null,
    imageUrl: item.imageUrl ?? null,
    quantity: Math.min(quantity, MAX_QUANTITY_PER_ITEM),
  };
}

export function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const { restaurant, item, quantity = 1 } = action;
      if (state.restaurant && state.restaurant.id !== restaurant.id) return state;
      const existing = state.lines.find((l) => l.menuId === item.id);
      const lines = existing
        ? state.lines.map((l) =>
            l.menuId === item.id ? { ...l, quantity: Math.min(l.quantity + quantity, MAX_QUANTITY_PER_ITEM) } : l,
          )
        : [...state.lines, toLine(item, quantity)];
      return { restaurant, lines };
    }
    case "REPLACE":
      return { restaurant: action.restaurant, lines: [toLine(action.item, action.quantity ?? 1)] };
    case "INCREMENT": {
      const lines = state.lines.map((l) =>
        l.menuId === action.menuId ? { ...l, quantity: Math.min(l.quantity + 1, MAX_QUANTITY_PER_ITEM) } : l,
      );
      return { ...state, lines };
    }
    case "DECREMENT": {
      const lines = state.lines
        .map((l) => (l.menuId === action.menuId ? { ...l, quantity: l.quantity - 1 } : l))
        .filter((l) => l.quantity > 0);
      return lines.length === 0 ? EMPTY_CART : { ...state, lines };
    }
    case "REMOVE": {
      const lines = state.lines.filter((l) => l.menuId !== action.menuId);
      return lines.length === 0 ? EMPTY_CART : { ...state, lines };
    }
    case "CLEAR":
      return EMPTY_CART;
    default:
      return state;
  }
}

export function cartCount(cart) {
  return cart.lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function cartSubtotal(cart) {
  return cart.lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
}

export function loadCart() {
  try {
    // v1 carts held numeric ids from before the UUID switch; they can't be checked out, so drop them.
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_CART;
    const parsed = JSON.parse(raw);
    const valid =
      parsed &&
      parsed.restaurant &&
      typeof parsed.restaurant.id === "string" &&
      Array.isArray(parsed.lines) &&
      parsed.lines.every((l) => typeof l.menuId === "string" && l.quantity > 0 && Number.isFinite(l.price));
    return valid && parsed.lines.length > 0 ? parsed : EMPTY_CART;
  } catch {
    return EMPTY_CART;
  }
}

export function saveCart(cart) {
  try {
    if (cart.lines.length === 0) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore
  }
}