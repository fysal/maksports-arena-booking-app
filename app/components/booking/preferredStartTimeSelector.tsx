import { Clock3 } from "lucide-react";
import React from "react";

const PreferredStartTimeSelector = ({
  setPreferredStartingTime,
  preferredStartingTime,
  classNames = "bg-green-50/60 border-green-100",
}: {
  setPreferredStartingTime: React.Dispatch<React.SetStateAction<string | null>>;
  classNames?: string;
  preferredStartingTime?: string | null;
}) => {
  return (
    <div className={`rounded-xl border  ${classNames}  p-4`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
            <Clock3 size={19} />
          </div>

          <div>
            <label
              htmlFor="preferredStartingTime"
              className="block text-sm font-semibold text-slate-800">
              Preferred starting time
            </label>
            <p className="mt-1 text-xs text-slate-500">
              Choose when you would prefer your game to begin.
            </p>
          </div>
        </div>

        <select
          id="preferredStartingTime"
          className="select h-11 w-full rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-500/10 sm:w-36"
          name="preferredStartingTime"
          onChange={(e) => setPreferredStartingTime(e.target.value)}>
          {Array.from({ length: 24 }, (_, index) => {
            const hour = `${String(index).padStart(2, "0")}:00`;

            return (
              <option
                key={hour}
                value={hour}
                selected={preferredStartingTime === hour}>
                {hour}
              </option>
            );
          })}
        </select>
      </div>
    </div>
  );
};

export default PreferredStartTimeSelector;
