import { useState } from "react";
import { Minus, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FoodTypeMark } from "@/components/FoodTypeMark";
import { SmartImage } from "@/components/SmartImage";
import { MAX_QUANTITY_PER_ITEM } from "@/features/cart/cart-store";
import { useCart } from "@/features/cart/useCart";
import { WishlistButton } from "@/features/wishlist/WishlistButton";
import { formatPrice } from "@/lib/format";

const STEP_BTN =
  "flex h-full w-8 shrink-0 items-center justify-center text-muted-foreground transition-colors " +
  "hover:bg-accent focus-visible:bg-accent focus-visible:outline-none disabled:opacity-40";

export function MenuItemCard({ item, restaurant, canOrder }) {
  const { requestAdd } = useCart();
  const [qty, setQty] = useState(1);
  const total = Number(item.price) * qty;

  const handleAdd = () => {
    requestAdd(restaurant, item, qty);
    toast.success(`Added ${qty} × ${item.dishName}`);
    setQty(1);
  };

  return (
    // Phones: a full-width row (details left, photo right, controls underneath).
    // From sm up: the classic card with the photo on top.
    <article className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 overflow-hidden rounded-xl border bg-card p-3 sm:flex sm:flex-col sm:gap-0 sm:p-0">
      <div className="relative col-start-2 row-start-1 size-28 overflow-hidden rounded-lg sm:aspect-square sm:size-auto sm:w-full sm:rounded-none">
        <SmartImage src={item.imageUrl} name={item.dishName} width={320} height={320} className="h-full w-full" />
        <WishlistButton item={item} restaurant={restaurant} className="absolute right-1.5 top-1.5 sm:right-2 sm:top-2" />
      </div>

      <div className="col-start-1 row-start-1 flex min-w-0 flex-col gap-1.5 sm:flex-1 sm:gap-2 sm:px-3 sm:pt-3">
        <div className="flex items-start gap-1.5">
          <FoodTypeMark type={item.foodType} className="mt-0.5" />
          <h4 className="line-clamp-2 text-sm font-semibold leading-snug">{item.dishName}</h4>
        </div>

        <p className="text-base font-bold">{formatPrice(item.price)}</p>

        {item.rating != null && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3.5 fill-warning text-warning" />
            <span className="font-semibold text-foreground">{Number(item.rating).toFixed(1)}</span>
            {item.ratingCount != null && <span>({item.ratingCount})</span>}
          </p>
        )}

        {item.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
        )}
      </div>

      <div className="col-span-2 sm:p-3 sm:pt-2">
          {canOrder ? (
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex h-10 shrink-0 items-center overflow-hidden rounded-full border bg-card">
                <button
                  type="button"
                  className={STEP_BTN}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-4" />
                </button>
                <span className="min-w-5 text-center text-sm font-semibold tabular-nums" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  className={STEP_BTN}
                  onClick={() => setQty((q) => Math.min(MAX_QUANTITY_PER_ITEM, q + 1))}
                  disabled={qty >= MAX_QUANTITY_PER_ITEM}
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" />
                </button>
              </div>

              <Button
                className="h-10 min-w-24 flex-1 rounded-full bg-foreground px-2 font-semibold text-background hover:bg-foreground/90"
                onClick={handleAdd}
                aria-label={`Add ${qty} × ${item.dishName} to cart for ${formatPrice(total)}`}
              >
                <span className="truncate tabular-nums">Add · {formatPrice(total)}</span>
              </Button>
            </div>
          ) : (
            <Button disabled className="h-10 w-full rounded-full bg-foreground font-semibold text-background">
              Closed
            </Button>
          )}
      </div>
    </article>
  );
}