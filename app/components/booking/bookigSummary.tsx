import { TimeSlot } from "@/app/lib/utils/slots";
import { Pitch } from "@/app/types/pitch";
import { CalendarDays, Clock3, MapPin, UnfoldVertical } from "lucide-react";
import React from "react";

const BookigSummary = ({
  selectedPitch,
  date,
  selectedSlot,
}: {
  selectedPitch: Pitch;
  date: Date;
  selectedSlot: TimeSlot;
}) => {
  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* HEADER */}
        <div className="border-b border-slate-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
              <CalendarDays className="h-5 w-5 text-green-700" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Booking Summary
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Your selected booking details
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-5">
          {/* SELECTED PITCH */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-green-700" />
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Selected Pitch
              </span>
            </div>

            <h4 className="text-lg font-bold text-slate-900">
              {selectedPitch?.name}
            </h4>

            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {selectedPitch?.desc}
            </p>
          </div>

          <div className="border-t border-slate-100" />

          {/* SELECTED DATE */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-green-700" />
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Selected Date
              </span>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-green-100 bg-green-50/60 p-4">
              <div className="flex h-[88px] w-[82px] shrink-0 flex-col overflow-hidden rounded-xl border border-green-200 bg-white text-center shadow-sm">
                <div className="bg-green-700 px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {date?.toLocaleDateString("en-US", {
                    month: "short",
                  })}
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <span className="text-4xl font-extrabold leading-none text-slate-900">
                    {date?.getDate()}
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">
                  {date?.toLocaleDateString("en-US", {
                    weekday: "long",
                  })}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {date?.getFullYear()}
                </p>

                <div className="mt-2 inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-green-700">
                  Selected playing date
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100" />

          {/* PLAYING SLOT */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-green-700" />
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Playing Slot
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 rounded-xl border border-green-200 bg-green-50 px-3 py-3 text-center">
                <p className="text-[10px] font-medium uppercase tracking-wide text-green-700">
                  Start
                </p>
                <p className="mt-1 text-base font-bold text-green-900">
                  {selectedSlot?.startTime}
                </p>
              </div>

              <UnfoldVertical className="h-4 w-4 shrink-0 text-slate-400" />

              <div className="flex-1 rounded-xl border border-green-200 bg-green-50 px-3 py-3 text-center">
                <p className="text-[10px] font-medium uppercase tracking-wide text-green-700">
                  End
                </p>
                <p className="mt-1 text-base font-bold text-green-900">
                  {selectedSlot?.endTime}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BookigSummary;
