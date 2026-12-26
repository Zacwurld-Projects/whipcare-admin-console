"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { DateFilterBar } from "@/app/components/dashboard/DateFilterBar";
import { OverviewStatCard } from "@/app/components/dashboard/overview/OverviewStatCard";
import { RevenueCard } from "@/app/components/dashboard/overview/RevenueCard";
import { ServiceBookingsTable } from "./ServiceBookingsTable";
import { getCategory, useBookings } from "./bookings";

const bookingsIcon = (
  <span className="relative block size-4">
    <img src="/icons/overview/car-bookings.svg" alt="" className="absolute left-0 top-[0.76px] h-[12.4px] w-[13.65px]" />
    <img src="/icons/overview/gear-bookings.svg" alt="" className="absolute left-[6.1px] top-[0.76px] size-[9.14px]" />
  </span>
);

const viewAll = <span className="text-[12px] font-medium leading-[1.4] text-[#711E00] underline">View All</span>;

export function ServiceBookingsPage() {
  const result = useBookings();
  const ready = !result.loading && !result.error;
  const count = (category?: string) =>
    ready ? result.bookings.filter((b) => !category || getCategory(b) === category).length : "—";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[28px] font-normal leading-[1.4] text-[#1D2739]">Service Bookings</h1>
        <DateFilterBar />
      </div>

      <Link
        href="/dashboard/service-bookings/unanswered"
        className="flex items-center justify-between rounded-2xl border border-[#FFD6A8] bg-[#FFF7ED] px-5 py-3 text-[14px] font-medium text-[#9A3412] hover:bg-[#FFEFDC]"
      >
        <span>6 booking requests timed out with no provider answering. Book for these customers manually.</span>
        <span className="text-[12px] font-semibold text-[#711E00] underline">Review requests</span>
      </Link>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewStatCard title="Total Bookings" icon={bookingsIcon} value={count()} unit="Bookings" />
        <OverviewStatCard title="Completed Bookings" icon={bookingsIcon} value={count("Completed")} unit="Bookings" />
        <OverviewStatCard title="Cancelled Bookings" icon={bookingsIcon} value={count("Cancelled")} unit="Bookings" />
        <OverviewStatCard
          title="Total Available Services"
          icon={bookingsIcon}
          value={350}
          change="12.8%"
          trend="down"
          unit="Services"
          action={viewAll}
        />
      </div>

      <RevenueCard />

      <ServiceBookingsTable {...result} />
    </div>
  );
}
