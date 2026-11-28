"use client";

import { Check } from "lucide-react";

interface TimeSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

interface Props {
  slots: TimeSlot[];
  selected?: string;
  onSelect: (slot: TimeSlot) => void;
}

export default function TimeSlotPicker({ slots, selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {slots.map((slot) => {
        const active = selected === slot.startTime;

        return (
          <button
            key={slot.startTime}
            type="button"
            disabled={!slot.available}
            onClick={() => onSelect(slot)}
            className={`
    relative w-full rounded-xl border px-4 py-4
    text-sm font-semibold transition-all duration-200

    ${
      !slot.available
        ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300"
        : active
          ? "cursor-pointer border-green-600 bg-green-600 text-white shadow-md shadow-green-600/20"
          : "cursor-pointer border-slate-200 bg-white text-slate-700 hover:border-green-500 hover:bg-green-50 hover:text-green-700 active:scale-[0.98]"
    }
  `}>
            {slot.startTime} - {slot.endTime}
            {/* {active && slot.available && (
              <Check
                size={14}
                strokeWidth={3}
                className="absolute right-2 top-2"
              />
            )} */}
          </button>
        );
      })}
    </div>
  );
}
