import { CalendarDays } from "lucide-react";
import React from "react";

const LoadingWidget = ({
  title,
  text,
  subtext,
}: {
  title?: string;
  text?: string;
  subtext?: string;
}) => {
  return (
    <div className="rounded-xl border border-green-200 bg-green-50/70 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
          <CalendarDays size={19} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-green-800">{title}</p>
          <p className="mt-0.5 text-xs text-green-700">{text}</p>
        </div>

        <span className="loading loading-spinner loading-md text-green-600" />
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-green-100">
        <div className="h-full w-1/3 animate-pulse rounded-full bg-green-500" />
      </div>

      <p className="mt-2 text-[11px] text-green-700">{subtext}</p>
    </div>
  );
};

export default LoadingWidget;
