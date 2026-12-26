"use client";

import { useEffect, useState } from "react";
import { fetchUsers, getUserDisplayName, type User } from "@/app/lib/api";

const USER_TYPES = ["Vehicle Owners", "Fleets Owners", "Service Providers"] as const;

export type EmailUserType = (typeof USER_TYPES)[number];

export type NewEmail = {
  title: string;
  body: string;
  userType: EmailUserType;
  /** Alerts only: recipient user ids and optional in-app route. */
  recipientIds?: string[];
  route?: string;
  scheduledAt?: { month: string; date: string; time: string };
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DATES = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));
const TIMES = Array.from({ length: 24 }, (_, i) => {
  const h = i % 12 === 0 ? 12 : i % 12;
  return `${h}:00 ${i < 12 ? "AM" : "PM"}`;
});

type CreateEmailDrawerProps = {
  /** "Alert" sends a push notification. */
  kind?: "Email" | "Alert";
  open: boolean;
  onClose: () => void;
  /** May return a promise; the drawer stays open (and shows sending) until it settles. */
  onSend?: (email: NewEmail) => void | Promise<void>;
  onSchedule?: (email: NewEmail) => void;
};

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="block min-w-0 flex-1 space-y-2">
      <span className="text-[16px] font-medium leading-[1.4] text-[#101828]">{label}</span>
      <span className="relative block">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-[54px] w-full appearance-none rounded-lg border border-[#D1D5DC] bg-[#F9FAFB] px-4 text-center text-[14px] font-medium text-[#6A7282] outline-none focus:border-[#711E00]"
        >
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/marketing/unfold.svg"
          alt=""
          width={10.5}
          height={11.77}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
        />
      </span>
    </label>
  );
}

const ALL = "__all__";
const FIELD = "w-full rounded-lg border border-[#D1D5DC] bg-[#F9FAFB] px-4 text-[16px] font-medium text-[#101828] outline-none focus:border-[#711E00]";

export function CreateEmailDrawer({ kind = "Email", open, onClose, onSend, onSchedule }: CreateEmailDrawerProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [userType, setUserType] = useState<EmailUserType>("Vehicle Owners");
  const [scheduling, setScheduling] = useState(false);
  const [month, setMonth] = useState("April");
  const [date, setDate] = useState("08");
  const [time, setTime] = useState("3:00 PM");
  const [recipients, setRecipients] = useState<User[]>([]);
  const [recipientId, setRecipientId] = useState("");
  const [route, setRoute] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingRecipients, setLoadingRecipients] = useState(false);
  const [recipientsError, setRecipientsError] = useState("");

  const isAlert = kind === "Alert";

  useEffect(() => {
    if (!open || !isAlert) return;
    let cancelled = false;
    setRecipientId("");
    setRecipients([]);
    setRecipientsError("");
    setLoadingRecipients(true);
    const apiType = userType === "Service Providers" ? "Service Provider" : "Car Owner";
    (async () => {
      const all: User[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        const res = await fetchUsers({ page, limit: 100, type: apiType });
        all.push(...res.data);
        totalPages = res.meta.totalPages;
        page += 1;
      } while (page <= totalPages && page <= 50 && !cancelled);
      // Only users with a registered device who haven't turned push off.
      if (!cancelled) {
        setRecipients(
          all.filter(
            (u) =>
              u.firebaseClientId &&
              (!Array.isArray(u.notificationType) || u.notificationType.includes("push")),
          ),
        );
      }
    })()
      .catch((err) => {
        if (!cancelled) {
          setRecipients([]);
          setRecipientsError(err instanceof Error ? err.message : "Failed to load users");
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingRecipients(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, isAlert, userType]);

  useEffect(() => {
    if (!open) {
      // Always reopen on the compose step.
      setScheduling(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const email: NewEmail = {
    title: title.trim(),
    body: body.trim(),
    userType,
    ...(isAlert && {
      recipientIds: recipientId === ALL ? recipients.map((u) => u.id) : recipientId ? [recipientId] : [],
      route: route.trim() || undefined,
    }),
  };
  const routeTrim = route.trim();
  const routeInvalid = isAlert && routeTrim !== "" && !routeTrim.startsWith("/");
  const canSubmit = Boolean(email.title && email.body && (!isAlert || (recipientId && !routeInvalid)));

  const finish = async (cb?: (email: NewEmail) => void | Promise<void>) => {
    if (sending) return;
    setSending(true);
    try {
      await cb?.(email);
    } catch {
      // The caller reports the error; keep the form open so nothing is lost.
      setSending(false);
      return;
    }
    setSending(false);
    setTitle("");
    setBody("");
    setRecipientId("");
    setRoute("");
    setUserType("Vehicle Owners");
    setScheduling(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Close drawer" className="absolute inset-0 bg-black/[0.16]" onClick={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-drawer-title"
        className="relative z-10 flex h-full w-full max-w-[600px] flex-col bg-white"
      >
        <div className="relative shrink-0 px-8 pb-6 pt-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute left-8 top-8 flex size-6 items-center justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/marketing/close.svg" alt="" width={15.5} height={15.5} />
          </button>
          <h2 id="create-drawer-title" className="text-center text-[18px] font-semibold leading-[1.4] text-[#101828]">
            Create New {kind}
          </h2>
          <div className="mt-5 flex items-center gap-2" aria-hidden="true">
            <span className="h-px flex-1 bg-[#99A1AF]" />
            <span className="size-3 rounded-full bg-[#711E00]" />
            <span className="h-px flex-1 bg-[#99A1AF]" />
          </div>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto px-8 pb-8">
          <div className="space-y-[18px] rounded-2xl border border-[#D1D5DC] bg-[#F9FAFB] p-6">
            <label className="block space-y-2">
              <span className="text-[16px] font-medium leading-[1.4] text-[#101828]">Title</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Boring Newsletter"
                className={`${FIELD} h-14`}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-[16px] font-medium leading-[1.4] text-[#101828]">Body</span>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="It has been a long time since..."
                className={`${FIELD} h-[150px] resize-none py-4`}
              />
            </label>

            <div className="space-y-2">
              <p className="text-[16px] font-medium leading-[1.4] text-[#101828]">Select User type</p>
              <div role="radiogroup" aria-label="User type" className="flex gap-4">
                {USER_TYPES.map((t) => {
                  const selected = userType === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setUserType(t)}
                      className={`flex-1 rounded-lg bg-[#F9FAFB] px-4 py-[17px] text-[14px] font-medium leading-[1.4] ${
                        selected
                          ? "border-[1.5px] border-[#711E00] text-[#711E00]"
                          : "border border-[#D1D5DC] text-[#101828]"
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {isAlert && (
              <>
                <label className="block space-y-2">
                  <span className="text-[16px] font-medium leading-[1.4] text-[#101828]">Recipient</span>
                  <select
                    value={recipientId}
                    onChange={(e) => setRecipientId(e.target.value)}
                    className={`${FIELD} h-14`}
                  >
                    <option value="">
                      {loadingRecipients
                        ? "Loading users..."
                        : recipients.length
                          ? "Select a recipient"
                          : "No users with push enabled"}
                    </option>
                    {recipients.length > 0 && (
                      <option value={ALL}>
                        All {userType} with push enabled ({recipients.length})
                      </option>
                    )}
                    {recipients.map((u) => (
                      <option key={u.id} value={u.id}>
                        {getUserDisplayName(u)} ({u.email})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-[16px] font-medium leading-[1.4] text-[#101828]">
                    Open screen on tap (optional)
                  </span>
                  <input
                    value={route}
                    onChange={(e) => setRoute(e.target.value)}
                    placeholder="/notifications"
                    className={`${FIELD} h-14`}
                  />
                  {routeInvalid && <span className="block text-[12px] text-[#B42318]">Route must start with &quot;/&quot;</span>}
                </label>
                {recipientsError && <p className="text-[12px] text-[#B42318]">{recipientsError}</p>}
              </>
            )}
          </div>

          {scheduling ? (
            <>
              <div className="flex gap-4 rounded-2xl border border-[#D1D5DC] bg-[#F9FAFB] p-6">
                <SelectField label="Month" value={month} options={MONTHS} onChange={setMonth} />
                <SelectField label="Date" value={date} options={DATES} onChange={setDate} />
                <SelectField label="Time" value={time} options={TIMES} onChange={setTime} />
              </div>
              <button
                type="button"
                onClick={() => finish(onSchedule && ((e) => onSchedule({ ...e, scheduledAt: { month, date, time } })))}
                className="h-16 w-full rounded-lg bg-[#711E00] text-[16px] font-medium text-white"
              >
                Schedule
              </button>
            </>
          ) : (
            <div className="flex gap-8">
              {/* Push has no scheduling support in the API. */}
              {!isAlert && (
                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={() => setScheduling(true)}
                  className="h-16 flex-1 rounded-lg bg-[#F3F4F6] text-[16px] font-medium text-[#737373] disabled:cursor-not-allowed"
                >
                  Schedule
                </button>
              )}
              <button
                type="button"
                disabled={!canSubmit || sending}
                onClick={() => finish(onSend)}
                className="h-16 flex-1 rounded-lg bg-[#711E00] text-[16px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send Now"}
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
