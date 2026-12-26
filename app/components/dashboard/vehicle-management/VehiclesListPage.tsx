"use client";

import Link from "next/link";
import { SearchIcon } from "../icons";
import { DateRangePicker, type DateRange } from "../DateRangePicker";
import { TableFooter } from "../TableFooter";
import { SectionDivider } from "../vehicle-owners/VehicleOwnersGrid";
import { VehiclesGrid } from "./VehiclesGrid";
import { useVehicleFilters, useVehicles } from "./vehicles";

const subTabs = ["Single Vehicle", "Fleets"] as const;

export function VehiclesListPage() {
  const { vehicles, failedOwners, loading, error } = useVehicles();
  const { tab: subTab, setTab: setSubTab, query, setQuery, dateRange, setDateRange, rows, firstNo, footer } = useVehicleFilters(vehicles, 13);
  const emptyText = loading ? "Loading vehicles..." : error || "No vehicles found";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/vehicle-management"
            aria-label="Back to Vehicles Management"
            className="flex size-6 items-center justify-center text-[#711E00]"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 12H4m0 0 6-6m-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <h1 className="text-[28px] font-normal leading-[1.4] text-[#1D2739]">Vehicles Info</h1>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-4">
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
      </div>

      <section className="overflow-hidden rounded-2xl bg-white">
        <div className="p-6 pb-0">
          <div className="flex flex-wrap items-center gap-x-[30px] gap-y-2">
            <h3 className="text-[16px] font-semibold leading-[1.4] text-[#101828]">Vehicles Info</h3>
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
          </div>
          <div className="mt-3">
            <SectionDivider />
          </div>
        </div>

        <div className="mt-4">
          <VehiclesGrid rows={rows} firstNo={firstNo} tab={subTab} emptyText={emptyText} />
          {failedOwners > 0 && (
            <p className="px-6 py-2 text-[12px] text-[#B42318]">
              Vehicles for {failedOwners} owners could not be loaded. Reload the page to retry.
            </p>
          )}
        </div>

        <TableFooter {...footer} />
      </section>
    </div>
  );
}
