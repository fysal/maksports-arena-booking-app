import {
  CalendarPlus,
  Users,
  Clock3,
  FileText,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

interface Iaction {
  title: string;
  icon: LucideIcon;
  subtext: string;
  color: string;
  link: string;
}

const actions: Iaction[] = [
  {
    title: "Bookings",
    icon: CalendarPlus,
    subtext: "Manage past and future bookings",
    color: "#02B467",
    link: "bookings",
  },
  {
    title: "Teams",
    icon: Users,
    subtext: "Manage registered team informatopm",
    color: "#0290B4",
    link: "teams",
  },
  {
    title: "Manage Slots",
    icon: Clock3,
    subtext: "Configure and manage slots",
    color: "#B4B102",
    link: "schedules",
  },
  {
    title: "Settings",
    icon: FileText,
    subtext: "Manage platform globle configs",
    color: "#02B467",
    link: "settings",
  },
];

export function QuickActions() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6  shadow-sm">
      <h3 className="mb-6 widget-label">Quick Actions</h3>

      <div className="grid gap-4 md:grid-cols-1 xl:grid-cols-1">
        {actions.map((action) => (
          <Link
            href={`/dashboard/${action.link}`}
            key={action.title}
            className="flex items-center gap-2 rounded-xl border border-slate-200
             p-5 px-2 transition hover:border-green-500 hover:bg-green-50 cursor-pointer">
            <div>
              <div
                className="h-8 w-8 flex items-center flex-col justify-center  rounded-full"
                style={{ backgroundColor: action.color + "30" }}>
                <action.icon size={16} style={{ color: action.color }} />
              </div>
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold">{action.title}</p>
              <p className="text-[11px]">{action.subtext}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
