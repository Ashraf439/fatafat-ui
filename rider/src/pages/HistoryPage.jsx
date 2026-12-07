import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Banknote, CheckCircle2, CreditCard, Loader2, PackageX, Store, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { queryKeys, riderApi } from "@/api/rider";
import { formatPrice, formatTimeOfDay, orderRef, toDate } from "@/lib/format";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "ALL", label: "All" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

function dayLabel(date) {
  const d = toDate(date);
  if (!d) return "Earlier";
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((start(new Date()) - start(d)) / 86_400_000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function HistoryPage() {
  const [status, setStatus] = useState("ALL");

  const query = useInfiniteQuery({
    queryKey: queryKeys.history(status),
    queryFn: ({ pageParam }) => riderApi.history({ status, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.hasNext ? last.page + 1 : undefined),
  });

  const pages = query.data?.pages ?? [];
  const items = pages.flatMap((p) => p.items);
  const today = pages[0]?.today;

  // Group consecutive items by day (the API returns newest first).
  const groups = [];
  for (const item of items) {
    const label = dayLabel(item.deliveredAt ?? item.assignedAt);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }

  return (
    <div className="pt-safe px-4">
      <h1 className="pt-6 text-2xl font-extrabold">History</h1>

      {/* Today's summary */}
      <section className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">Delivered today</p>
          <p className="mt-1 text-2xl font-extrabold">{today ? today.delivered : "–"}</p>
        </div>
        <div className="rounded-2xl border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">Cash collected today</p>
          <p className="mt-1 text-2xl font-extrabold">{today ? formatPrice(today.cashCollected) : "–"}</p>
        </div>
      </section>

      {/* Filters */}
      <div className="mt-4 flex gap-2" role="tablist" aria-label="Filter history">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={status === f.value}
            onClick={() => setStatus(f.value)}
            className={cn(
              "h-9 rounded-full border px-4 text-sm font-semibold transition-colors",
              status === f.value ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      {query.isPending ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Loading history…</p>
      ) : query.isError ? (
        <div className="py-10 text-center">
          <p className="text-sm text-destructive">{query.error.message}</p>
          <Button variant="outline" className="mt-3" onClick={() => query.refetch()}>Try again</Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center py-14 text-center">
          <PackageX className="size-10 text-muted-foreground" />
          <p className="mt-3 font-bold">No deliveries yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Finished orders will show up here.</p>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5">
          {groups.map((group) => (
            <section key={group.label}>
              <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {group.label}
              </h2>
              <ul className="divide-y rounded-2xl border bg-card">
                {group.items.map((item) => (
                  <HistoryRow key={item.orderPublicId} item={item} />
                ))}
              </ul>
            </section>
          ))}

          {query.hasNextPage && (
            <Button variant="outline" onClick={() => query.fetchNextPage()} disabled={query.isFetchingNextPage}>
              {query.isFetchingNextPage && <Loader2 className="animate-spin" />}
              Load more
            </Button>
          )}
        </div>
      )}
      <div className="h-6" />
    </div>
  );
}

function HistoryRow({ item }) {
  const delivered = item.status === "DELIVERED";
  const cash = item.paymentMethod === "CASH";
  return (
    <li className="flex gap-3 p-4">
      {delivered ? (
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
      ) : (
        <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="flex min-w-0 items-start gap-1.5 font-bold leading-snug">
            <Store className="mt-1 size-3.5 shrink-0 text-muted-foreground" />
            <span className="line-clamp-2">{item.restaurantName}</span>
          </p>
          <span className="shrink-0 font-extrabold tabular-nums">{formatPrice(item.totalAmount)}</span>
        </div>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">
          {item.dropArea || "Customer"} · {item.itemCount} item{item.itemCount === 1 ? "" : "s"}
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs">
          <span className="text-muted-foreground">
            {delivered
              ? `Delivered ${formatTimeOfDay(item.deliveredAt)}`
              : `Cancelled · assigned ${formatTimeOfDay(item.assignedAt)}`}
            {" · "}
            <span className="font-semibold">{orderRef(item)}</span>
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 font-bold",
              cash ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800",
            )}
          >
            {cash ? <Banknote className="size-3" /> : <CreditCard className="size-3" />}
            {cash ? (item.codCollected ? "Cash collected" : "Cash") : "Paid online"}
          </span>
        </div>
      </div>
    </li>
  );
}