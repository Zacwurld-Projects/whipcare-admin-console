"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SearchIcon } from "../icons";
import { DateRangePicker, type DateRange } from "../DateRangePicker";
import { TableFooter } from "../TableFooter";
import { SectionDivider } from "../vehicle-owners/VehicleOwnersGrid";

type Status = "Needs booking" | "Booked manually";

type Row = {
  id: string;
  owner: string;
  phone: string;
  services: string;
  vehicle: string;
  location: string;
  requested: string;
  notified: number;
  waited: string;
  status: Status;
};

// Placeholder rows; no unanswered-bookings endpoint is wired up yet.
const baseRows: Omit<Row, "id" | "status">[] = [
  { owner: "Isaac Zacwurld", phone: "0803 456 7890", services: "Inspection +2", vehicle: "BMW M6 2014", location: "No, 16 Royal villa..", requested: "06-Dec-2026 · 09:12 AM", notified: 8, waited: "15 min" },
  { owner: "Amaka Obi", phone: "0810 222 3344", services: "AC Repair", vehicle: "Toyota Camry 2018", location: "Lekki Phase 1, Lagos", requested: "06-Dec-2026 · 08:47 AM", notified: 5, waited: "15 min" },
  { owner: "Tunde Bakare", phone: "0902 118 7765", services: "General Service", vehicle: "Honda Accord 2016", location: "Wuse II, Abuja", requested: "06-Dec-2026 · 08:05 AM", notified: 3, waited: "15 min" },
  { owner: "Ngozi Eze", phone: "0705 663 1290", services: "Tyre Change +1", vehicle: "Lexus RX 350 2015", location: "GRA, Port Harcourt", requested: "05-Dec-2026 · 06:30 PM", notified: 6, waited: "15 min" },
  { owner: "Sule Danjuma", phone: "0816 009 4521", services: "Inspection", vehicle: "Kia Sportage 2019", location: "Garki, Abuja", requested: "05-Dec-2026 · 04:18 PM", notified: 4, waited: "15 min" },
  { owner: "Chioma Nwosu", phone: "0701 874 3320", services: "Brake Service +1", vehicle: "Mercedes C300 2017", location: "Ikeja, Lagos", requested: "05-Dec-2026 · 01:02 PM", notified: 9, waited: "15 min" },
  { owner: "Femi Adeyemi", phone: "0809 555 1187", services: "Oil Change", vehicle: "Toyota Corolla 2013", location: "Bodija, Ibadan", requested: "04-Dec-2026 · 05:40 PM", notified: 2, waited: "15 min" },
  { owner: "Halima Yusuf", phone: "0813 790 2265", services: "Inspection +2", vehicle: "Ford Explorer 2016", location: "Nasarawa GRA, Kano", requested: "04-Dec-2026 · 11:21 AM", notified: 3, waited: "15 min" },
];
const initialRows: Row[] = baseRows.map((r, i) => ({
  ...r,
  id: `REQ${(48210 + i * 7).toString()}`,
  status: i >= 6 ? "Booked manually" : "Needs booking",
}));

const providers = ["Emeka Auto Works (Mechanic)", "Prime Tyres & Wheels (Tyre Shop)", "CoolAir Garage (AC Specialist)", "Zenith Motors (Mechanic)"];

const headClass = "whitespace-nowrap px-3 py-1.5 text-left text-[14px] font-semibold text-[#364153] first:pl-6 last:pr-6";
const cellClass = "whitespace-nowrap px-3 py-1.5 text-[14px] font-medium leading-[1.4] first:pl-6 last:pr-6";

const tabs = ["Needs booking", "Booked manually"] as const;

function BackArrow() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 12H4m0 0 6-6m-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatCard({ title, value, unit, tone }: { title: string; value: number; unit: string; tone: string }) {
  return (
    <div className="rounded-2xl bg-white p-4">
      <div className="flex items-center gap-1">
        <span className={`flex size-6 items-center justify-center rounded bg-[#F3F4F6] ${tone}`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
            <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <p className="text-[14px] font-semibold text-[#364153]">{title}</p>
      </div>
      <div className="mt-6">
        <span className="text-[32px] font-medium leading-[1.4] text-[#1E2939]">{value}</span>
        <p className="text-[12px] font-medium leading-[1.4] text-[#6A7282]">{unit}</p>
      </div>
    </div>
  );
}

function ManualBookingDrawer({ row, onClose, onConfirm }: { row: Row | null; onClose: () => void; onConfirm: (id: string) => void }) {
  const [provider, setProvider] = useState(providers[0]);
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!row) return;
    setProvider(providers[0]);
    setWhen("");
    setNote("");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [row, onClose]);

  if (!row) return null;
  const field = "mt-2 w-full rounded-lg border border-[#D1D5DC] bg-white px-3 py-2.5 text-[14px] font-medium text-[#364153] outline-none focus:border-[#711E00]";
  const label = "text-[14px] font-semibold text-[#364153]";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close drawer" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label="Book manually" className="relative z-10 h-full w-full max-w-[600px] overflow-y-auto bg-white p-8 shadow-[-8px_0_40px_rgba(0,0,0,0.12)]">
        <div className="flex items-center justify-between">
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-6 items-center justify-center text-[#4A5565]">
            <BackArrow />
          </button>
          <p className="text-[18px] font-medium text-[#4A5565]">{row.requested}</p>
        </div>

        <h2 className="mt-6 text-center text-[21px] font-semibold text-[#101828]">Book manually</h2>
        <div className="mt-3 flex items-center gap-2" aria-hidden="true">
          <span className="h-px flex-1 bg-[#D1D5DC]" />
          <span className="size-3 rounded-full bg-[#711E00]" />
          <span className="h-px flex-1 bg-[#D1D5DC]" />
        </div>

        <section className="mt-6 rounded-3xl bg-[#F3F4F6] p-6">
          <h3 className="text-center text-[18px] font-bold text-[#1E2939]">{row.vehicle}</h3>
          <dl className="mt-5 flex flex-col gap-3 text-[16px] font-medium text-[#6A7282]">
            {[
              ["Request ID", row.id],
              ["Vehicle Owner", row.owner],
              ["Phone", row.phone],
              ["Service(s)", row.services],
              ["Location", row.location],
              ["Providers notified", `${row.notified} (none answered in ${row.waited})`],
            ].map(([k, v], i) => (
              <div key={k}>
                {i > 0 && <hr className="mb-3 border-[#D1D5DC]" />}
                <div className="flex items-center justify-between">
                  <dt>{k}</dt>
                  <dd className="text-[#4A5565]">{v}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        <form
          className="mt-6 flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            onConfirm(row.id);
          }}
        >
          <div>
            <label className={label} htmlFor="mb-provider">Assign service provider</label>
            <select id="mb-provider" value={provider} onChange={(e) => setProvider(e.target.value)} className={field}>
              {providers.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="mb-when">Appointment date &amp; time</label>
            <input id="mb-when" type="datetime-local" required value={when} onChange={(e) => setWhen(e.target.value)} className={field} />
          </div>
          <div>
            <label className={label} htmlFor="mb-note">Note to customer &amp; provider (optional)</label>
            <textarea id="mb-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={field} placeholder="e.g. Called customer, confirmed location" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="h-11 flex-1 rounded-lg border border-[#D1D5DC] text-[14px] font-semibold text-[#364153] hover:bg-[#F9FAFB]">
              Cancel
            </button>
            <button type="submit" className="h-11 flex-1 rounded-lg bg-[#711E00] text-[14px] font-semibold text-white hover:bg-[#5C1800]">
              Confirm booking
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}

export function UnansweredBookingsPage() {
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Needs booking");
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange>({ from: "2026-12-01", to: "2026-12-06" });
  const [selected, setSelected] = useState<Row | null>(null);

  const pending = rows.filter((r) => r.status === "Needs booking").length;

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows
      .filter((r) => r.status === tab)
      .filter((r) => !term || [r.id, r.owner, r.phone, r.services, r.location].some((v) => v.toLowerCase().includes(term)));
  }, [rows, tab, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Link href="/dashboard/service-bookings" aria-label="Back to Service Bookings" className="flex size-6 items-center justify-center text-[#711E00]">
            <BackArrow />
          </Link>
          <h1 className="text-[28px] font-normal leading-[1.4] text-[#1D2739]">Unanswered Requests</h1>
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
          <DateRangePicker value={dateRange} onChange={setDateRange} buttonClassName="h-auto rounded-md border-0 bg-white px-3 py-1.5 text-[16px] font-medium text-[#364153]" />
        </div>
      </div>

      {pending > 0 && (
        <div role="alert" className="flex items-center gap-3 rounded-2xl border border-[#FFD6A8] bg-[#FFF7ED] px-5 py-3 text-[14px] font-medium text-[#9A3412]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 9v4m0 4h.01M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {pending} customer{pending === 1 ? "" : "s"} tried to book and no provider answered before the request timed out. Please book for them manually.
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Needs Manual Booking" value={pending} unit="Requests" tone="text-[#C10007]" />
        <StatCard title="Booked Manually" value={rows.length - pending} unit="Requests" tone="text-[#008236]" />
        <StatCard title="Total Timed-out Requests" value={rows.length} unit="Requests" tone="text-[#711E00]" />
      </div>

      <section className="overflow-hidden rounded-2xl bg-white">
        <div className="p-6 pb-0">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <h3 className="text-[16px] font-semibold leading-[1.4] text-[#101828]">Requests</h3>
            <div className="flex items-center gap-4 text-[12px] font-medium text-[#4A5565]">
              {tabs.map((name) => (
                <button key={name} type="button" onClick={() => setTab(name)} className={tab === name ? "text-black underline underline-offset-2" : "hover:underline"}>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3">
            <SectionDivider />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse">
            <thead>
              <tr className="bg-[#F3F4F6]">
                <th className={headClass}>Request ID</th>
                <th className={headClass}>Vehicle Owner</th>
                <th className={headClass}>Phone</th>
                <th className={headClass}>Service(s)</th>
                <th className={headClass}>Location</th>
                <th className={headClass}>Requested</th>
                <th className={headClass}>Providers Notified</th>
                <th className={headClass}>Status</th>
                <th className={headClass}>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center text-sm text-[#99A1AF]">
                    No unanswered requests
                  </td>
                </tr>
              ) : (
                visible.map((r) => (
                  <tr key={r.id} className="h-[52px] border-b border-[#E5E7EB] hover:bg-[#F9FAFB]">
                    <td className={`${cellClass} text-[#4A5565]`}>{r.id}</td>
                    <td className={`${cellClass} text-[#4A5565]`}>{r.owner}</td>
                    <td className={`${cellClass} text-[#101828]`}>{r.phone}</td>
                    <td className={`${cellClass} text-[#101828]`}>{r.services}</td>
                    <td className={`${cellClass} text-[#101828]`}>{r.location}</td>
                    <td className={`${cellClass} text-[#101828]`}>{r.requested}</td>
                    <td className={`${cellClass} text-[#4A5565]`}>{r.notified} · 0 replied</td>
                    <td className={`${cellClass} ${r.status === "Needs booking" ? "text-[#E7000B]" : "text-[#00A63E]"}`}>{r.status}</td>
                    <td className={cellClass}>
                      {r.status === "Needs booking" ? (
                        <button type="button" onClick={() => setSelected(r)} className="rounded-md bg-[#711E00] px-3 py-1 text-[12px] font-semibold text-white hover:bg-[#5C1800]">
                          Book manually
                        </button>
                      ) : (
                        <span className="text-[12px] text-[#99A1AF]">Done</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <TableFooter page={page} totalPages={1} first={visible.length ? 1 : 0} last={visible.length} total={visible.length} onPageChange={setPage} />
      </section>

      <ManualBookingDrawer
        row={selected}
        onClose={() => setSelected(null)}
        onConfirm={(id) => {
          setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status: "Booked manually" } : r)));
          setSelected(null);
        }}
      />
    </div>
  );
}
