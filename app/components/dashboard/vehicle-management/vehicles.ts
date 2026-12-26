"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchAllVehicles, type OwnedVehicle } from "@/app/lib/api";
import type { DateRange } from "../DateRangePicker";

export type VehicleTab = "Single Vehicle" | "Fleets";

export const vehicleName = (v: OwnedVehicle) => [v.brand, v.carModel, v.year].filter(Boolean).join(" ");

export const formatDay = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/** There is no fleet account type, so a "fleet" is an owner with two or more vehicles. */
export function groupFleets(vehicles: OwnedVehicle[]) {
  const byOwner = new Map<string, OwnedVehicle[]>();
  for (const v of vehicles) byOwner.set(v.ownerId, [...(byOwner.get(v.ownerId) ?? []), v]);
  return [...byOwner.values()].filter((cars) => cars.length > 1);
}

// Loading takes one request per owner (most of the server's limit), so keep the result
// for this browser tab: it survives reloads and is shared by the overview and list pages.
const CACHE_KEY = "whipcare_vehicles";
const CACHE_MS = 30 * 60 * 1000;
let pending: ReturnType<typeof fetchAllVehicles> | null = null;

async function loadVehicles(): ReturnType<typeof fetchAllVehicles> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null");
    if (saved && Date.now() - saved.at < CACHE_MS) return saved.result;
  } catch {
    // Unreadable cache: fetch again.
  }
  const result = await fetchAllVehicles();
  // Don't keep a partial result, so the next visit retries.
  if (!result.failedOwners) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), result }));
    } catch {
      // Storage full or blocked: the page still works, it just reloads next time.
    }
  }
  return result;
}

export function useVehicles() {
  const [vehicles, setVehicles] = useState<OwnedVehicle[]>([]);
  const [failedOwners, setFailedOwners] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    pending ??= loadVehicles().finally(() => {
      pending = null;
    });
    pending
      .then((result) => {
        if (cancelled) return;
        setVehicles(result.vehicles);
        setFailedOwners(result.failedOwners);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load vehicles");
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return { vehicles, failedOwners, loading, error };
}

const localDay = (d: Date) => d.toLocaleDateString("en-CA");

/** Tab, search, date range and pagination. Each row is the list of vehicles it stands for. */
export function useVehicleFilters(vehicles: OwnedVehicle[], pageSize: number) {
  const [tab, setTabValue] = useState<VehicleTab>("Single Vehicle");
  const [page, setPage] = useState(1);
  const [query, setQueryValue] = useState("");
  const [dateRange, setDateRangeValue] = useState<DateRange>(() => ({ from: "2025-01-01", to: localDay(new Date()) }));

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const groups = tab === "Fleets" ? groupFleets(vehicles) : vehicles.map((v) => [v]);
    return groups.filter((cars) =>
      cars.some((v) => {
        const day = localDay(new Date(v.createdAt));
        if ((dateRange.from && day < dateRange.from) || (dateRange.to && day > dateRange.to)) return false;
        return !term || [v.ownerName, vehicleName(v), v.plateNumber, v.vin].some((s) => s?.toLowerCase().includes(term));
      }),
    );
  }, [vehicles, tab, query, dateRange]);

  const start = (page - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  return {
    tab,
    setTab: reset(setTabValue),
    query,
    setQuery: reset(setQueryValue),
    dateRange,
    setDateRange: reset(setDateRangeValue),
    rows,
    firstNo: start + 1,
    footer: {
      page,
      totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      first: rows.length ? start + 1 : 0,
      last: start + rows.length,
      total: filtered.length,
      onPageChange: setPage,
    },
  };
}
