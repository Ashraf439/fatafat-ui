import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys, riderApi } from "@/api/rider";
import { cn } from "@/lib/utils";

/**
 * Native select (opens the phone's own picker) over the cities that have live restaurants.
 * Saving updates the rider's operating city, which decides which open orders they see.
 */
export function CityPicker({ value, className, onSaved }) {
  const queryClient = useQueryClient();
  const citiesQuery = useQuery({ queryKey: queryKeys.cities, queryFn: riderApi.cities, staleTime: 5 * 60_000 });

  const save = useMutation({
    mutationFn: (city) => riderApi.setCity(city),
    onSuccess: ({ operatingCity }) => {
      queryClient.setQueryData(queryKeys.profile, (p) => (p ? { ...p, operatingCity } : p));
      queryClient.invalidateQueries({ queryKey: queryKeys.openOrders });
      toast.success(`You'll see orders from ${operatingCity}.`);
      onSaved?.(operatingCity);
    },
    onError: (err) => toast.error(err.message),
  });

  const cities = citiesQuery.data ?? [];
  // Keep the rider's current city selectable even if no restaurant there is live right now.
  const options = value && !cities.some((c) => c.toLowerCase() === value.toLowerCase()) ? [value, ...cities] : cities;

  return (
    <select
      aria-label="Operating city"
      value={value ?? ""}
      disabled={citiesQuery.isPending || save.isPending}
      onChange={(e) => e.target.value && save.mutate(e.target.value)}
      className={cn(
        "h-11 rounded-lg border border-input bg-card px-3 text-sm font-semibold outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25",
        className,
      )}
    >
      <option value="" disabled>
        {citiesQuery.isPending ? "Loading cities…" : "Choose your city"}
      </option>
      {options.map((city) => (
        <option key={city} value={city}>
          {city}
        </option>
      ))}
    </select>
  );
}
