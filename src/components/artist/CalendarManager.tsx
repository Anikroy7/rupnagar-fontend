import { useEffect, useMemo, useState } from "react";
import { Loader2, Lock, Save, Unlock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import MonthCalendar from "@/components/booking/MonthCalendar";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { useMonthAvailability } from "@/hooks/useRooplipi";
import { apiErrorMessage, formatDate, formatTime, todayDhaka } from "@/lib/utils";
import { artistProfileService } from "@/services/artistProfileService";
import { SLOT_KEYS, SLOT_LABEL, type SlotKey, type SlotTime } from "@/services/types";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const CalendarManager = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const today = todayDhaka();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState<string | null>(null);
  const { data, isFetching } = useMonthAvailability(user?._id, month);

  const [slots, setSlots] = useState<Record<SlotKey, SlotTime> | null>(null);
  const [weeklyOff, setWeeklyOff] = useState<number[]>([]);
  const [offSlots, setOffSlots] = useState<SlotKey[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingDate, setSavingDate] = useState(false);

  // load settings once (don't overwrite unsaved edits when the month changes)
  useEffect(() => {
    if (data?.settings && !slots) {
      setSlots(data.settings.slots);
      setWeeklyOff(data.settings.weeklyOff);
      setOffSlots(data.settings.offSlots);
    }
  }, [data, slots]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["availability"] });

  const saveSettings = async () => {
    if (!slots) return;
    if (offSlots.length === SLOT_KEYS.length) return void toast.error("Keep at least one time slot on");
    for (const k of SLOT_KEYS) {
      if (slots[k].start >= slots[k].end) return void toast.error(`${SLOT_LABEL[k]}: end time must be after start time`);
    }
    setSavingSettings(true);
    try {
      await artistProfileService.saveAvailability({ slots, weeklyOff, offSlots });
      await refresh();
      toast.success("Working hours saved");
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not save"));
    } finally {
      setSavingSettings(false);
    }
  };

  const day = useMemo(() => data?.days.find((d) => d.date === selected), [data, selected]);
  const weekday = selected ? new Date(selected + "T00:00:00Z").getUTCDay() : -1;
  const isWeeklyOff = !!data?.settings.weeklyOff.includes(weekday);
  const isSlotOff = (k: SlotKey) => !!data?.settings.offSlots.includes(k);
  const anyBooked = day ? SLOT_KEYS.some((k) => day.slots[k].state === "booked") : false;
  const allClosed = day ? SLOT_KEYS.every((k) => day.slots[k].state !== "free") && !anyBooked : false;

  const saveDate = async (closedSlots: SlotKey[], closedAll: boolean) => {
    if (!selected) return;
    setSavingDate(true);
    try {
      await artistProfileService.saveDate(selected, { closedAll, closedSlots });
      await refresh();
    } catch (e) {
      toast.error(apiErrorMessage(e, "Could not update this date"));
    } finally {
      setSavingDate(false);
    }
  };

  const toggleSlot = (key: SlotKey) => {
    if (!day) return;
    const closed = SLOT_KEYS.filter((k) => day.slots[k].state === "closed" && !isSlotOff(k));
    const next = closed.includes(key) ? closed.filter((k) => k !== key) : [...closed, key];
    saveDate(next, false);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-bold text-foreground mb-1">Slot timings</h3>
          <p className="text-sm text-muted-foreground mb-4">Clients see exactly these times when booking. Untick a slot you never work.</p>
          {slots ? (
            <div className="space-y-3">
              {SLOT_KEYS.map((k) => (
                <div key={k} className="grid grid-cols-[1fr_auto_1fr] sm:flex items-center gap-x-2 gap-y-1 sm:gap-3">
                  <label className="col-span-3 sm:w-28 flex items-center gap-2 text-sm font-medium text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[hsl(var(--primary))]"
                      checked={!offSlots.includes(k)}
                      onChange={(e) => setOffSlots(e.target.checked ? offSlots.filter((x) => x !== k) : [...offSlots, k])}
                    />
                    {SLOT_LABEL[k]}
                  </label>
                  <input
                    type="time"
                    value={slots[k].start}
                    onChange={(e) => setSlots({ ...slots, [k]: { ...slots[k], start: e.target.value } })}
                    className="w-full sm:w-auto px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                    aria-label={`${SLOT_LABEL[k]} start`}
                  />
                  <span className="text-muted-foreground text-sm">to</span>
                  <input
                    type="time"
                    value={slots[k].end}
                    onChange={(e) => setSlots({ ...slots, [k]: { ...slots[k], end: e.target.value } })}
                    className="w-full sm:w-auto px-3 py-2 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                    aria-label={`${SLOT_LABEL[k]} end`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          )}

          <h4 className="text-sm font-semibold text-foreground mt-6 mb-2">Weekly closed days</h4>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((w, i) => {
              const off = weeklyOff.includes(i);
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeeklyOff(off ? weeklyOff.filter((x) => x !== i) : [...weeklyOff, i])}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    off ? "bg-destructive/10 text-destructive ring-1 ring-destructive/30" : "bg-muted text-muted-foreground hover:bg-muted/70"
                  }`}
                  aria-pressed={off}
                >
                  {w.slice(0, 3)} {off && "· closed"}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={saveSettings}
            disabled={savingSettings || !slots}
            className="w-full mt-6 py-3 rounded-xl gold-gradient-btn text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save working hours
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">Your calendar</h3>
          <MonthCalendar
            mode="artist"
            month={month}
            minMonth={today.slice(0, 7)}
            onMonthChange={setMonth}
            days={data?.days}
            selected={selected}
            onSelect={setSelected}
            loading={isFetching}
          />
        </div>

        {selected && day && (
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-bold text-foreground mb-1">{formatDate(selected)}</h3>
            {isWeeklyOff ? (
              <p className="text-sm text-muted-foreground">
                This day is closed every {WEEKDAYS[weekday]}. Change it under “Weekly closed days”.
              </p>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-3">Tap a slot to close or reopen it.</p>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
                  {SLOT_KEYS.map((k) => {
                    const s = day.slots[k];
                    return (
                      <button
                        key={k}
                        type="button"
                        disabled={s.state === "booked" || isSlotOff(k) || savingDate}
                        onClick={() => toggleSlot(k)}
                        className={`rounded-xl border-2 p-3 text-center text-sm transition-all disabled:cursor-not-allowed ${
                          s.state === "closed"
                            ? "border-destructive/40 bg-destructive/10 text-destructive"
                            : s.state === "booked"
                              ? "border-secondary/50 bg-secondary/20 text-secondary-foreground"
                              : "border-border bg-background hover:border-primary"
                        }`}
                      >
                        <span className="block font-medium">{SLOT_LABEL[k]}</span>
                        <span className="block text-xs mt-0.5">{formatTime(s.start)} – {formatTime(s.end)}</span>
                        <span className="block text-xs mt-1 font-semibold">
                          {s.state === "free" ? "Open" : s.state === "booked" ? "Booked" : isSlotOff(k) ? "Turned off" : "Closed"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {anyBooked ? (
                  <p className="text-xs text-muted-foreground mt-3">A day with bookings can’t be closed completely.</p>
                ) : (
                  <button
                    type="button"
                    disabled={savingDate}
                    onClick={() => (allClosed ? saveDate([], false) : saveDate([], true))}
                    className="w-full mt-3 py-2.5 rounded-xl border border-primary text-primary text-sm font-medium flex items-center justify-center gap-2 hover:bg-primary hover:text-primary-foreground transition-colors disabled:opacity-60"
                  >
                    {allClosed ? <><Unlock className="h-4 w-4" /> Reopen whole day</> : <><Lock className="h-4 w-4" /> Close whole day</>}
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarManager;
