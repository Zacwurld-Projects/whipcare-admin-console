"use client";

import { DateFilterBar } from "@/app/components/dashboard/DateFilterBar";
import { OverviewStatCard } from "@/app/components/dashboard/overview/OverviewStatCard";
import { RevenueCard } from "@/app/components/dashboard/overview/RevenueCard";
import { VehiclesTable } from "./VehiclesTable";
import { groupFleets, useVehicles } from "./vehicles";

const carIcon = <img src="/icons/overview/car-vehicles.svg" alt="" className="size-4" />;

export function VehicleManagementPage() {
  const result = useVehicles();
  const { vehicles } = result;
  const ready = !result.loading && !result.error;
  const stats = [
    { title: "Total Vehicles", value: ready ? vehicles.length : "—", unit: "Vehicles" },
    { title: "Owners with Vehicles", value: ready ? new Set(vehicles.map((v) => v.ownerId)).size : "—", unit: "Owners" },
    { title: "Total Fleets", value: ready ? groupFleets(vehicles).length : "—", unit: "Owners with 2+ vehicles" },
    {
      title: "With Health Report",
      value: ready ? vehicles.filter((v) => v.healthInfo).length : "—",
      unit: "Vehicles",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[28px] font-normal leading-[1.4] text-[#1D2739]">Vehicles Management</h1>
        <DateFilterBar />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, unit }) => (
          <OverviewStatCard
            key={title}
            title={title}
            icon={carIcon}
            value={value}
            unit={unit}
          />
        ))}
      </div>

      <RevenueCard />

      <VehiclesTable {...result} />
    </div>
  );
}
