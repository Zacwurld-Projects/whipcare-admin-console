"use client";

import { useEffect, type ReactNode } from "react";
import type { Booking } from "@/app/lib/api";
import { bookingAmount, bookingLocation, bookingRef, money, personName } from "./bookings";

function Row({ label, value, tone = "muted" }: { label: ReactNode; value: ReactNode; tone?: "muted" | "dark" }) {
  return (
    <div className="flex items-center justify-between text-[18px] font-medium leading-[1.4]">
      <span className={tone === "dark" ? "text-[#4A5565]" : "text-[#6A7282]"}>{label}</span>
      <span className={tone === "dark" ? "text-[#4A5565]" : "text-[#6A7282]"}>{value}</span>
    </div>
  );
}

const Rule = () => <hr className="border-[#D1D5DC]" />;

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-3xl bg-[#F3F4F6] p-6">
    <h2 className="mb-6 text-center text-[18px] font-bold text-[#1E2939]">{title}</h2>
    <div className="flex flex-col gap-3">{children}</div>
  </section>
);

export function BookingDetailsDrawer({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  useEffect(() => {
    if (!booking) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [booking, onClose]);

  if (!booking) return null;

  const { serviceProvider: provider, cars = [], preferredServices = [], materials = [] } = booking;
  const notes = [
    ["Customer note", booking.carOwnerNote],
    ["Provider note", booking.serviceProviderNote],
    ["Cancellation reason", booking.cancelReason],
  ].filter((n): n is [string, string] => typeof n[1] === "string" && n[1] !== "");
  const dropoff = booking.tripLocations?.[0]?.dropoffLocation?.address;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close drawer" className="absolute inset-0 bg-black/40" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Booking details"
        className="relative z-10 h-full w-full max-w-[600px] overflow-y-auto bg-white p-8 shadow-[-8px_0_40px_rgba(0,0,0,0.12)]"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-6 items-center justify-center text-[#4A5565]"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 12H4m0 0 6-6m-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <p className="text-[18px] font-medium text-[#4A5565]">{new Date(booking.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>

        <div className="mt-6 flex flex-col gap-6">
          <Card title={`Booking ${bookingRef(booking)}`}>
            <Row tone="dark" label={booking.agreedAmount ? "Agreed amount" : "Preferred price"} value={money(bookingAmount(booking))} />
            <Rule />
            <Row label="Service Status" value={booking.status} />
            <Rule />
            <Row label="Service Type" value={booking.serviceType} />
            <Rule />
            <Row label="Service Mode" value={booking.serviceMode || "—"} />
            <Rule />
            <Row label="Service(s)" value={preferredServices.map((s) => s.name).join(", ") || "—"} />
          </Card>

          <Card title="Vehicle Owner">
            <Row tone="dark" label="Name" value={personName(booking.carOwner)} />
            <Row label="Phone" value={booking.carOwner?.phone || "—"} />
            <Row label="Location" value={bookingLocation(booking)} />
            {dropoff && <Row label="Drop-off" value={dropoff} />}
          </Card>

          <Card title="Service Provider">
            {provider ? (
              <>
                <Row tone="dark" label="Name" value={personName(provider)} />
                <Row label="Phone" value={provider.phone || "—"} />
              </>
            ) : (
              <p className="text-center text-[16px] text-[#6A7282]">No provider assigned yet</p>
            )}
          </Card>

          {cars.length > 0 && (
            <Card title={cars.length > 1 ? "Vehicles" : "Vehicle"}>
              {cars.map((car) => (
                <Row key={car.id} label={`${car.brand} ${car.carModel} ${car.year}`} value={car.plateNumber} />
              ))}
            </Card>
          )}

          {materials.length > 0 && (
            <Card title="Parts and materials">
              {materials.map((m) => (
                <Row key={m.id} label={m.name} value={money(m.price)} />
              ))}
            </Card>
          )}

          {notes.length > 0 && (
            <Card title="Notes">
              {notes.map(([label, text]) => (
                <div key={label}>
                  <p className="text-[14px] font-semibold text-[#364153]">{label}</p>
                  <p className="text-[16px] text-[#6A7282]">{text}</p>
                </div>
              ))}
            </Card>
          )}

          <div className="flex h-20 items-center justify-between rounded-xl bg-[#711E00] px-6 font-bold">
            <span className="text-[21px] text-[#E5E7EB]">Service fee</span>
            <span className="text-[22px] text-white">{money(booking.platformCut || null)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
