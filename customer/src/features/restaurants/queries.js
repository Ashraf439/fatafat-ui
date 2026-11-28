import { useCallback } from "react";
import { keepPreviousData, useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/api/queryKeys";
import { restaurantsApi } from "@/api/restaurants";

const PAGE_SIZE = 12;

// Restaurant details and menus change rarely; reuse them for a few minutes instead of refetching on every visit.
const DETAIL_STALE_MS = 5 * 60_000;

/** Infinite, filter-aware restaurant listing. `filters` = { q, city, openOnly, pureVeg }. */
export function useRestaurantList(filters, { enabled = true } = {}) {
  return useInfiniteQuery({
    queryKey: queryKeys.restaurants(filters),
    queryFn: ({ pageParam, signal }) =>
      restaurantsApi.list({ ...filters, page: pageParam, size: PAGE_SIZE }, { signal }),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.hasNext ? last.page + 1 : undefined),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useCities() {
  return useQuery({ queryKey: queryKeys.cities, queryFn: restaurantsApi.cities, staleTime: 5 * 60_000 });
}

export function useRestaurant(id) {
  return useQuery({ queryKey: queryKeys.restaurant(id), queryFn: () => restaurantsApi.get(id), staleTime: DETAIL_STALE_MS });
}

export function useRestaurantMenu(id) {
  return useQuery({ queryKey: queryKeys.menu(id), queryFn: () => restaurantsApi.menu(id), staleTime: DETAIL_STALE_MS });
}

/**
 * Warms everything the restaurant page needs (its code chunk, details and menu) when the user shows
 * intent: hovering, focusing or touching a card. By the time the click lands it's usually all cached.
 */
export function usePrefetchRestaurant() {
  const queryClient = useQueryClient();
  return useCallback(
    (id) => {
      import("@/pages/RestaurantPage");
      queryClient.prefetchQuery({ queryKey: queryKeys.restaurant(id), queryFn: () => restaurantsApi.get(id), staleTime: DETAIL_STALE_MS });
      queryClient.prefetchQuery({ queryKey: queryKeys.menu(id), queryFn: () => restaurantsApi.menu(id), staleTime: DETAIL_STALE_MS });
    },
    [queryClient],
  );
}
