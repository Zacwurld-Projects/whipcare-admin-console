"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, type ReactNode } from "react";
import type { OwnedVehicle } from "@/app/lib/api";
import { formatDay, vehicleName } from "./vehicles";

type HealthInfo = {
  vehicleHealthScore?: number;
  vitalInformation?: { mileage?: string; serviceDue?: string; accidents?: string };
  notes?: string;
} & Record<string, unknown>;

const HEALTH_SECTIONS = [
  ["vehicleIdentity", "Vehicle Identity"],
  ["engineAndPerformance", "Engine & Performance"],
  ["performanceFigures", "Performance figures"],
  ["dimensionsAndWeight", "Dimensions & weight"],
  ["fuelConsumption", "Fuel consumption"],
] as const;

// "kerbWeight" -> "Kerb weight"
const label = (key: string) => {
  const words = key.replace(/([A-Z0-9]+)/g, " $1").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-md bg-white p-[19px]">
      <h3 className="text-[19px] font-semibold leading-[1.4] text-[#101828]">{title}</h3>
      <hr className="-mx-[19px] mt-[14px] border-[#D1D5DC]" />
      <div className="mt-[12px]">{children}</div>
    </section>
  );
}

function Fields({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="flex flex-col gap-3">
      {rows.map(([name, value]) => (
        <div key={name} className="flex flex-wrap gap-x-1.5 text-[16px] leading-[1.4]">
          <dt className="text-[#4A5565]">{name}:</dt>
          <dd className="break-all font-semibold text-[#364153]">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function VehicleDetailsDrawer({ vehicle, onClose }: { vehicle: OwnedVehicle | null; onClose: () => void }) {
  useEffect(() => {
    if (!vehicle) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  const health = vehicle.healthInfo as HealthInfo | null | undefined;
  const vital = health?.vitalInformation;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close drawer" className="absolute inset-0 bg-black/[0.16]" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Vehicle details"
        className="relative z-10 h-full w-full max-w-[600px] overflow-y-auto bg-white px-6 pb-8 pt-8 shadow-[-8px_0_40px_rgba(0,0,0,0.12)] sm:px-6"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-6 items-center justify-center text-[#711E00]"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 12H4m0 0 6-6m-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <p className="text-[18px] font-medium text-[#4A5565]">Added {formatDay(vehicle.createdAt)}</p>
        </div>

        <div className="mt-6 flex flex-col gap-6">
          <div className="rounded-xl bg-[#F9FAFB] px-3 py-5 text-center">
            <p className="text-[24px] font-semibold leading-[1.4] text-[#170600]">{vehicleName(vehicle)}</p>
          </div>
          {vehicle.imageUrl && (
            <img src={vehicle.imageUrl} alt={vehicleName(vehicle)} className="mx-auto max-h-[252px] object-contain" />
          )}
        </div>

        <div className="mt-6 flex flex-col gap-[22px] rounded-xl bg-[#F3F4F6] p-[19px]">
          <Panel title="Details">
            <Fields
              rows={[
                ["Owner", vehicle.ownerName],
                ["Phone", vehicle.ownerPhone],
                ["Plate number", vehicle.plateNumber],
                ["VIN", vehicle.vin],
                ["Colour", vehicle.colour],
                ["Type", vehicle.vehicleType],
              ]}
            />
          </Panel>

          {!health && (
            <p className="rounded-md bg-white p-4 text-center text-[16px] text-[#6A7282]">
              No health report has been generated for this vehicle.
            </p>
          )}

          {health && (
            <>
              <div className="flex items-center justify-between rounded-md bg-white p-3">
                <p className="text-[22px] font-medium text-black">Vehicle Health Score</p>
                <span className="flex size-[50px] items-center justify-center rounded-md bg-[#711E00] text-[22px] font-medium text-white">
                  {health.vehicleHealthScore ?? "—"}
                </span>
              </div>

              {vehicle.healthInfoGeneratedAt && (
                <p className="text-center text-[14px] text-[#6A7282]">
                  Report generated {formatDay(vehicle.healthInfoGeneratedAt)}
                </p>
              )}

              {vital && (
                <Panel title="Vital Information">
                  <Fields
                    rows={[
                      ["Mileage", vital.mileage],
                      ["Service due", vital.serviceDue],
                      ["Accidents", vital.accidents],
                    ]}
                  />
                </Panel>
              )}

              {HEALTH_SECTIONS.map(([key, title]) => {
                const section = health[key] as Record<string, string> | undefined;
                if (!section) return null;
                return (
                  <Panel key={key} title={title}>
                    <Fields rows={Object.entries(section).map(([k, v]) => [label(k), v])} />
                  </Panel>
                );
              })}

              {health.notes && (
                <Panel title="Notes">
                  <p className="text-[16px] leading-[1.4] text-[#364153]">{health.notes}</p>
                </Panel>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
