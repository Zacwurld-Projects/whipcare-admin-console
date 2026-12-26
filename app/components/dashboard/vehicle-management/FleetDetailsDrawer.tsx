"use client";

import { useEffect } from "react";
import type { OwnedVehicle } from "@/app/lib/api";
import { vehicleName } from "./vehicles";

export function FleetDetailsDrawer({
  vehicles,
  onClose,
  onSelect,
}: {
  vehicles: OwnedVehicle[] | null;
  onClose: () => void;
  onSelect: (vehicle: OwnedVehicle) => void;
}) {
  useEffect(() => {
    if (!vehicles) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [vehicles, onClose]);

  if (!vehicles) return null;
  const owner = vehicles[0];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close drawer" className="absolute inset-0 bg-black/[0.16]" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Fleet details"
        className="relative z-10 h-full w-full max-w-[600px] overflow-y-auto bg-white p-8 shadow-[-8px_0_40px_rgba(0,0,0,0.12)]"
      >
        <button type="button" onClick={onClose} className="text-[14px] font-semibold text-[#711E00] underline">
          Close
        </button>
        <h2 className="mt-6 text-center text-[24px] font-semibold text-[#101828]">{owner.ownerName}</h2>
        <p className="text-center text-[16px] font-medium text-[#6A7282]">
          {owner.ownerPhone || "No phone"} . {vehicles.length} vehicles
        </p>

        <ul className="mt-6 flex flex-col gap-3">
          {vehicles.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => onSelect(v)}
                className="flex w-full items-center justify-between gap-4 rounded-xl bg-[#F3F4F6] px-6 py-4 text-left text-[16px] font-medium text-[#364153] hover:bg-[#E5E7EB]"
              >
                <span>{vehicleName(v)}</span>
                <span>{v.plateNumber || "—"}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
