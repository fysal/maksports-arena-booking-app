"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

interface Props {
  onSelect: (date: Date) => void;
}

export default function BookingCalendar({ onSelect }: Props) {
  const [selected, setSelected] = useState<Date>();
  const [month, setMonth] = useState(new Date());

  function handleSelect(date: Date | undefined) {
    if (!date) return;

    setSelected(date);
    onSelect(date);
  }

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <DayPicker
        mode="single"
        month={month}
        onMonthChange={setMonth}
        selected={selected}
        onSelect={handleSelect}
        disabled={{
          before: new Date(),
        }}
        className="mx-auto"
        components={{
          Chevron: ({ orientation, ...props }) =>
            orientation === "left" ? (
              <ChevronLeft size={18} strokeWidth={2} />
            ) : (
              <ChevronRight size={18} strokeWidth={2} />
            ),
        }}
        classNames={{
          months: "flex flex-col w-full",
          month: "space-y-5",

          month_caption: "relative flex h-11 items-center justify-center",
          caption_label: "text-lg font-bold tracking-tight text-slate-900",

          nav: "flex items-center gap-2",
          button_previous:
            "absolute left-0 top-1 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-green-600 hover:bg-green-50 hover:text-green-700",
          button_next:
            "absolute right-0 top-1 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-green-600 hover:bg-green-50 hover:text-green-700",

          month_grid: "w-full border-collapse",
          weekdays: "mb-2 flex",
          weekday:
            "flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500",

          week: "mt-1 flex w-full",
          day: "relative flex-1 bg-transparent p-0 text-center",

          day_button:
            "mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-transparent text-sm font-bold text-slate-800 transition-all duration-150 hover:bg-green-100 hover:text-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600",

          selected:
            "!h-11 !w-11 !rounded-full !bg-green-600 !text-white !font-bold shadow-md shadow-green-600/25 hover:!bg-green-700",

          today: "font-extrabold text-green-700",

          disabled: "cursor-not-allowed !text-slate-300 opacity-50",
          outside: "text-slate-300 opacity-30",
        }}
      />
    </div>
  );
}
