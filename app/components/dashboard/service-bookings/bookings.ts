"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchAllBookings, type Booking } from "@/app/lib/api";
import type { DateRange } from "../DateRangePicker";

export type Category = "Completed" | "Ongoing" | "Cancelled";

export function getCategory(b: Booking): Category {
  if (b.status === "Cancelled") return "Cancelled";
  if (b.completedDate || b.status === "Payment" || b.status === "Payout Confirmed") return "Completed";
  return "Ongoing";
}

export const personName = (p?: { firstname?: string; lastname?: string } | null) =>
  [p?.firstname, p?.lastname].filter(Boolean).join(" ") || "—";

export const money = (value?: number | null) => (value == null ? "—" : `₦${value.toLocaleString("en-NG")}`);

/** Agreed amount once an offer is accepted; before that, the customer's preferred price. */
export const bookingAmount = (b: Booking) => b.agreedAmount || b.preferredPrice || null;

export const bookingRef = (b: Booking) => b.id.slice(-8).toUpperCase();

export const bookingLocation = (b: Booking) => b.tripLocations?.[0]?.pickupLocation?.address || "—";

export const serviceSummary = (b: Booking) => {
  const [first, ...rest] = b.preferredServices ?? [];
  if (!first) return "—";
  return rest.length ? `${first.name} +${rest.length}` : first.name;
};

// Local calendar day as YYYY-MM-DD, to compare with the date picker's values.
const localDay = (d: Date) => d.toLocaleDateString("en-CA");

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchAllBookings()
      .then((data) => !cancelled && setBookings(data))
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "Failed to load bookings"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return { bookings, loading, error };
}

/** Search, date range, single/fleet tab and pagination over the loaded bookings. */
export function useBookingFilters(bookings: Booking[], pageSize: number) {
  // A booking carries no fleet flag, so "Fleets" means more than one vehicle on it.
  const [subTab, setSubTabValue] = useState<"Single Vehicle" | "Fleets">("Single Vehicle");
  const [page, setPage] = useState(1);
  const [query, setQueryValue] = useState("");
  const [dateRange, setDateRangeValue] = useState<DateRange>(() => ({ from: "2025-01-01", to: localDay(new Date()) }));

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if ((b.cars?.length ?? 0) > 1 !== (subTab === "Fleets")) return false;
      const day = localDay(new Date(b.createdAt));
      if ((dateRange.from && day < dateRange.from) || (dateRange.to && day > dateRange.to)) return false;
      if (!term) return true;
      return [bookingRef(b), b.id, personName(b.carOwner), personName(b.serviceProvider), serviceSummary(b), b.serviceType, bookingLocation(b)]
        .some((v) => v.toLowerCase().includes(term));
    });
  }, [bookings, subTab, query, dateRange]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const start = (page - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  return {
    subTab,
    setSubTab: reset(setSubTabValue),
    query,
    setQuery: reset(setQueryValue),
    dateRange,
    setDateRange: reset(setDateRangeValue),
    rows,
    footer: {
      page,
      totalPages,
      first: rows.length ? start + 1 : 0,
      last: start + rows.length,
      total: filtered.length,
      onPageChange: setPage,
    },
  };
}
