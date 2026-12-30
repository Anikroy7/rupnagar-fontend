import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SLOT_KEYS, type DayInfo } from "@/services/types";

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

interface Props {
  /** "YYYY-MM" */
  month: string;
  onMonthChange: (m: string) => void;
  days: DayInfo[] | undefined;
  selected: string | null;
  onSelect: (date: string) => void;
  /** client mode: only days with a free slot are selectable. artist mode: any non-past day. */
  mode: "client" | "artist";
  minMonth: string;
  loading?: boolean;
}

export const shiftMonth = (m: string, delta: number) => {
  const [y, mo] = m.split("-").map(Number);
  const d = new Date(Date.UTC(y, mo - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

const MonthCalendar = ({ month, onMonthChange, days, selected, onSelect, mode, minMonth, loading }: Props) => {
  const [y, m] = month.split("-").map(Number);
  const firstWeekday = useMemo(() => new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), [y, m]);
  const byDate = useMemo(() => new Map((days ?? []).map((d) => [d.date, d])), [days]);
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          disabled={month <= minMonth}
          onClick={() => onMonthChange(shiftMonth(month, -1))}
          className="p-2 rounded-lg hover:bg-muted disabled:opacity-30"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h3 className="font-semibold text-foreground">{MN[m - 1]} {y}</h3>
        <button
          type="button"
          onClick={() => onMonthChange(shiftMonth(month, 1))}
          className="p-2 rounded-lg hover:bg-muted"
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className={cn("grid grid-cols-7 gap-1.5 text-center", loading && "opacity-60")}>
        {WD.map((w) => (
          <span key={w} className="text-xs font-medium text-muted-foreground py-1">{w}</span>
        ))}
        {Array.from({ length: firstWeekday }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          const info = byDate.get(date);
          const status = info?.status ?? "closed";
          const disabled = !info || (mode === "client" ? status !== "free" : status === "past");
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(date)}
              aria-label={`${date} ${status}`}
              className={cn(
                "relative min-h-[44px] rounded-xl border-2 border-transparent text-sm flex flex-col items-center justify-center gap-0.5 transition-all",
                status === "free" && "bg-primary/10 text-primary hover:bg-primary/20",
                status === "full" && "bg-destructive/10 text-destructive",
                (status === "closed" || status === "past") && "bg-muted text-muted-foreground",
                disabled && "cursor-not-allowed opacity-70",
                selected === date && "border-primary ring-2 ring-primary/30",
              )}
            >
              {i + 1}
              {info && status !== "past" && (
                <span className="flex gap-0.5">
                  {SLOT_KEYS.map((k) => (
                    <i
                      key={k}
                      className={cn(
                        "w-1.5 h-1.5 rounded-full bg-current",
                        info.slots[k].state === "free" ? "opacity-100" : info.slots[k].state === "booked" ? "opacity-60" : "opacity-20",
                      )}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-primary/20" /> Available</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-destructive/20" /> Fully booked</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-muted" /> Closed / past</span>
        <span>Dots: morning · afternoon · evening</span>
      </div>
    </div>
  );
};

export default MonthCalendar;
