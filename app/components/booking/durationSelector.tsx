import React from "react";

const DurationSelector = ({
  onHourMinuteChanges,
  isDisabled = false,
}: {
  onHourMinuteChanges: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  isDisabled?: boolean;
}) => {
  return (
    <div className="w-full lg:max-w-[380px]">
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
        Booking duration
      </label>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <select
          className="select h-12 w-full rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/10"
          onChange={onHourMinuteChanges}
          disabled={isDisabled}
          name="hours"
          id="hours"
          defaultValue="1"
          required>
          <option value="" disabled>
            Hours
          </option>
          {Array.from({ length: 5 }, (_, index) => (
            <option key={index + 1} value={index + 1}>
              {index + 1} Hour{index > 0 ? "s" : ""}
            </option>
          ))}
        </select>

        <span className="text-sm font-semibold text-slate-400">+</span>

        <select
          className="select h-12 w-full rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 outline-none transition focus:border-green-500 focus:bg-white focus:ring-2 focus:ring-green-500/10"
          onChange={onHourMinuteChanges}
          disabled={isDisabled}
          name="mins"
          id="mins"
          defaultValue="0"
          required>
          <option value="0">00 Mins</option>
          <option value="30">30 Mins</option>
        </select>
      </div>
    </div>
  );
};

export default DurationSelector;
