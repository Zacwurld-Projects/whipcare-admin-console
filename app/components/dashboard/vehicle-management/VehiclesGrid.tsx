"use client";

import { useState } from "react";
import { FleetDetailsDrawer } from "./FleetDetailsDrawer";
import { VehicleDetailsDrawer } from "./VehicleDetailsDrawer";
import type { OwnedVehicle } from "@/app/lib/api";
import { formatDay, vehicleName, type VehicleTab } from "./vehicles";

const headClass =
  "px-3 py-1.5 text-left text-[14px] font-semibold text-[#364153] first:pl-6 last:pr-6";
const cellClass =
  "px-3 py-1.5 text-[14px] font-medium leading-[1.4] first:pl-6 last:pr-6";

export function VehiclesGrid({
  rows,
  firstNo,
  tab = "Single Vehicle",
  emptyText = "No vehicles found",
}: {
  rows: OwnedVehicle[][];
  firstNo: number;
  tab?: VehicleTab;
  emptyText?: string;
}) {
  const isFleet = tab === "Fleets";
  const [fleet, setFleet] = useState<OwnedVehicle[] | null>(null);
  const [vehicle, setVehicle] = useState<OwnedVehicle | null>(null);
  const close = () => {
    setFleet(null);
    setVehicle(null);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[960px] border-collapse">
        <thead>
          <tr className="bg-[#F3F4F6]">
            <th className={headClass}>No</th>
            <th className={headClass}>{isFleet ? "Fleets Owner" : "Vehicle Owner"}</th>
            <th className={headClass}>{isFleet ? "Vehicles" : "Vehicle Name"}</th>
            <th className={headClass}>Plate Number</th>
            <th className={headClass}>Vehicle Type</th>
            <th className={headClass}>Colour</th>
            <th className={headClass}>Date added</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                className="px-6 py-10 text-center text-sm text-[#99A1AF]"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((cars, i) => {
              const row = cars[0];
              return (
                <tr
                  key={row.id}
                  onClick={() => (isFleet ? setFleet(cars) : setVehicle(row))}
                  className="h-[52px] cursor-pointer border-b border-[#E5E7EB] hover:bg-[#F9FAFB]"
                >
                  <td className={`${cellClass} text-[#4A5565]`}>{firstNo + i}</td>
                  <td className={`${cellClass} text-[#4A5565]`}>{row.ownerName}</td>
                  <td className={`${cellClass} text-[#101828]`}>
                    {vehicleName(row)}
                    {cars.length > 1 && ` +${cars.length - 1}`}
                  </td>
                  <td className={`${cellClass} text-[#4A5565]`}>{row.plateNumber || "—"}</td>
                  <td className={`${cellClass} capitalize text-[#101828]`}>{row.vehicleType || "—"}</td>
                  <td className={`${cellClass} text-[#101828]`}>
                    <span className="flex items-center gap-1">
                      <span
                        className="size-4 rounded border border-[#E5E7EB]"
                        style={{ backgroundColor: row.colour?.replace(/\s/g, "").toLowerCase() }}
                      />
                      {row.colour || "—"}
                    </span>
                  </td>
                  <td className={`${cellClass} text-[#101828]`}>{formatDay(row.createdAt)}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      <FleetDetailsDrawer vehicles={vehicle ? null : fleet} onClose={close} onSelect={setVehicle} />
      <VehicleDetailsDrawer vehicle={vehicle} onClose={close} />
    </div>
  );
}
