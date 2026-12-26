"use client";

import { useState } from "react";
import type { Booking } from "@/app/lib/api";
import { BookingDetailsDrawer } from "./BookingDetailsDrawer";
import { bookingAmount, bookingLocation, bookingRef, getCategory, money, personName, serviceSummary, type Category } from "./bookings";

const categoryClass: Record<Category, string> = {
  Completed: "text-[#00A63E]",
  Ongoing: "text-[#D08700]",
  Cancelled: "text-[#E7000B]",
};

const headClass = "whitespace-nowrap px-3 py-1.5 text-left text-[14px] font-semibold text-[#364153] first:pl-6 last:pr-6";
const cellClass = "whitespace-nowrap px-3 py-1.5 text-[14px] font-medium leading-[1.4] first:pl-6 last:pr-6";

export function BookingsGrid({ rows, emptyText = "No bookings found" }: { rows: Booking[]; emptyText?: string }) {
  const [selected, setSelected] = useState<Booking | null>(null);

  return (
    <>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] border-collapse">
            <thead>
              <tr className="bg-[#F3F4F6]">
                <th className={headClass}>Booking ID</th>
                <th className={headClass}>Vehicle Owner</th>
                <th className={headClass}>Service(s)</th>
                <th className={headClass}>Provider</th>
                <th className={headClass}>Category</th>
                <th className={headClass}>Location</th>
                <th className={headClass}>Amount</th>
                <th className={headClass}>Service Fee</th>
                <th className={headClass}>Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center text-sm text-[#99A1AF]">
                    {emptyText}
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelected(row)}
                    className="h-[52px] cursor-pointer border-b border-[#E5E7EB] hover:bg-[#F9FAFB]"
                  >
                    <td className={`${cellClass} text-[#4A5565]`}>{bookingRef(row)}</td>
                    <td className={`${cellClass} text-[#4A5565]`}>{personName(row.carOwner)}</td>
                    <td className={`${cellClass} text-[#101828]`}>{serviceSummary(row)}</td>
                    <td className={`${cellClass} text-[#4A5565]`}>{row.serviceProvider ? personName(row.serviceProvider) : row.serviceType}</td>
                    <td className={`${cellClass} ${categoryClass[getCategory(row)]}`}>{getCategory(row)}</td>
                    <td className={`${cellClass} max-w-[180px] truncate text-[#101828]`}>{bookingLocation(row)}</td>
                    <td className={`${cellClass} text-[#101828]`}>{money(bookingAmount(row))}</td>
                    <td className={`${cellClass} text-[#101828]`}>{money(row.platformCut || null)}</td>
                    <td className={`${cellClass} text-[#101828]`}>
                      {new Date(row.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      <BookingDetailsDrawer booking={selected} onClose={() => setSelected(null)} />
    </>
  );
}
