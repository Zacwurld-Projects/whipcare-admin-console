"use client";

import Link from "next/link";
import { SearchIcon } from "../icons";
import { DateRangePicker, type DateRange } from "../DateRangePicker";
import { TableFooter } from "../TableFooter";
import { BookingsGrid } from "./ServiceBookingsGrid";
import { useBookingFilters, type useBookings } from "./bookings";
import { SectionDivider } from "../vehicle-owners/VehicleOwnersGrid";

const subTabs = ["Single Vehicle", "Fleets"] as const;

export function ServiceBookingsTable({ bookings, loading, error }: ReturnType<typeof useBookings>) {
  const { subTab, setSubTab, query, setQuery, dateRange, setDateRange, rows, footer } = useBookingFilters(bookings, 3);
  const emptyText = loading ? "Loading bookings..." : error || "No bookings found";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-4">
        <div className="relative h-[34px] w-full max-w-[400px] flex-1 rounded-lg bg-white">
          <SearchIcon className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#6A7282]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="h-full w-full rounded-lg bg-transparent pl-10 pr-4 text-[12px] font-medium text-[#364153] outline-none placeholder:text-[#6A7282]"
          />
        </div>
        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
          buttonClassName="h-auto rounded-md border-0 bg-white px-3 py-1.5 text-[16px] font-medium text-[#364153]"
        />
      </div>

      <section className="overflow-hidden rounded-2xl bg-white">
        <div className="p-6 pb-0">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <h3 className="text-[16px] font-semibold leading-[1.4] text-[#101828]">Bookings</h3>
            <div className="flex items-center gap-4 text-[12px] font-medium text-[#4A5565]">
              {subTabs.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSubTab(name)}
                  className={subTab === name ? "text-black underline underline-offset-2" : "hover:underline"}
                >
                  {name}
                </button>
              ))}
            </div>
            <Link href="/dashboard/service-bookings/list" className="ml-auto text-[12px] font-medium text-[#711E00] underline">
              View All
            </Link>
          </div>
          <div className="mt-3">
            <SectionDivider />
          </div>
        </div>

        <div className="mt-4">
          <BookingsGrid rows={rows} emptyText={emptyText} />
        </div>

        <TableFooter {...footer} />
      </section>
    </div>
  );
}
