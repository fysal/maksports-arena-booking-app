"use client";

import { useContext, useMemo, useState } from "react";
import {
  CalendarDays,
  Search,
  MoreHorizontal,
  Filter,
  CheckCircle2,
  Clock3,
  CreditCard,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Timestamp } from "firebase/firestore";

import { StatCard } from "../components/statcards";
import { BookingsContext } from "@/app/lib/context";
import { BookingType } from "@/app/types/booking";
import { filterTodaysSchedules } from "../components/todayschedule";
import Drawer from "@/app/components/Drawer";
import EditBookingForm from "./widget/EditBooking";
import { DashboardHeader } from "../components/dashboardheader";

const PAGE_SIZE = 10;

function StatusBadge({ status }: { status: string }) {
  const styles = {
    paid: "bg-green-100 text-green-700",
    confirmed: "bg-green-100 text-green-700",
    completed: "bg-blue-100 text-blue-700",
    pending: "bg-amber-100 text-amber-700",
    cancelled: "bg-red-100 text-red-700",
    canceled: "bg-red-100 text-red-700",
    reserved: "bg-blue-100 text-blue-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
        styles[status as keyof typeof styles] ?? "bg-slate-100 text-slate-600"
      }`}>
      {status}
    </span>
  );
}

export default function BookingsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Selected booking
  const [bookingInEdit, setBookingInEdit] = useState<BookingType | null>(null);

  // Drawer visibility
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { bookings } = useContext(BookingsContext);

  // Today's bookings count
  const todaysScheduleCount = useMemo(
    () => filterTodaysSchedules(bookings),
    [bookings],
  )?.length;

  // Filter and sort bookings
  const filteredBookings = useMemo(() => {
    return [...bookings]
      .filter((booking) => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
          booking.teamName?.toLowerCase().includes(searchValue) ||
          booking.contactInformation?.name?.toLowerCase().includes(searchValue);

        const matchesStatus =
          status === "all" ||
          booking.status?.toLowerCase() === status.toLowerCase();

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        const aTime =
          a.createdAt instanceof Timestamp
            ? a.createdAt.toMillis()
            : new Date(a.createdAt!).getTime();

        const bTime =
          b.createdAt instanceof Timestamp
            ? b.createdAt.toMillis()
            : new Date(b.createdAt!).getTime();

        return bTime - aTime;
      });
  }, [search, status, bookings]);

  // Pagination calculations
  const totalBookings = filteredBookings.length;

  const totalPages = Math.max(1, Math.ceil(totalBookings / PAGE_SIZE));

  // Keep the current page within the available page range
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalBookings);

  // Bookings to display on the current page
  const paginatedBookings = useMemo(() => {
    return filteredBookings.slice(startIndex, endIndex);
  }, [filteredBookings, startIndex, endIndex]);

  // Generate a maximum of 5 visible page numbers
  const pageNumbers = useMemo(() => {
    const startPage = Math.max(
      1,
      Math.min(safeCurrentPage - 2, totalPages - 4),
    );

    const endPage = Math.min(totalPages, startPage + 4);

    return Array.from(
      { length: endPage - startPage + 1 },
      (_, index) => startPage + index,
    );
  }, [safeCurrentPage, totalPages]);

  // Open drawer
  const openDrawer = (booking: BookingType) => {
    setBookingInEdit(booking);
    setIsDrawerOpen(true);
  };

  // Close drawer
  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setBookingInEdit(null);
  };

  // Change page
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Reset pagination when searching
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // Reset pagination when filtering
  const handleStatusChange = (value: string) => {
    setStatus(value);
    setCurrentPage(1);
  };

  return (
    <div className="drawer drawer-end w-full max-w-full overflow-x-hidden">
      {/* Drawer Toggle */}
      <input
        id="editing-drawer"
        type="checkbox"
        checked={isDrawerOpen}
        onChange={(e) => {
          const isOpen = e.target.checked;

          setIsDrawerOpen(isOpen);

          if (!isOpen) {
            setBookingInEdit(null);
          }
        }}
        className="drawer-toggle"
      />

      {/* Main Content */}
      <div className="drawer-content min-w-0 max-w-full space-y-6 overflow-x-hidden">
        {/* Header */}
        <div className="flex min-w-0 flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold text-slate-900">Bookings</h1>

            <p className="mt-1 text-slate-500">
              Manage arena reservations and payments.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6">
          <StatCard
            title="Today's Bookings"
            value={todaysScheduleCount}
            icon={<CalendarDays size={20} />}
          />

          <StatCard
            title="Pending Payments"
            value="0"
            icon={<Clock3 size={20} />}
          />

          <StatCard
            title="Paid Bookings"
            value="0"
            icon={<CheckCircle2 size={20} />}
          />

          <StatCard
            title="Revenue"
            value="UGX 1.2M"
            icon={<CreditCard size={20} />}
          />
        </div>

        {/* Filters */}
        <div className="w-full min-w-0 max-w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search */}
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />

              <input
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search by team, captain or booking..."
                className="h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 hover:bg-white focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            {/* Status Filter */}
            <div className="relative w-full lg:w-48">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-9 text-sm font-medium capitalize text-slate-700 outline-none transition hover:bg-white focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10">
                <option value="all">All Statuses</option>

                {["confirmed", "paid", "pending", "failed", "canceled"].map(
                  (option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ),
                )}
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
          {/* Horizontal scrolling */}
          <div className="w-full min-w-0 max-w-full overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/90 text-left">
                  {[
                    "#",
                    "Team",
                    "Captain",
                    "Match Day",
                    "Time Slot",
                    "Amount",
                    "Status",
                    "Created At",
                    "Actions",
                  ].map((t_head, idx) => (
                    <th
                      key={idx}
                      className={`whitespace-nowrap px-4 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:px-6 ${
                        idx === 0 || idx === 8 ? "text-center" : ""
                      } ${idx === 1 ? "min-w-[190px]" : ""}`}>
                      {t_head}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {paginatedBookings.map((booking: BookingType, idx: number) => (
                  <tr
                    key={booking.bookingId}
                    className={`group text-sm transition-colors ${
                      booking.isRescheduled
                        ? "border-l-4 border-l-emerald-500 bg-emerald-50/30 bg-emerald-200/40 hover:bg-emerald-200/30"
                        : "border-l-4 border-l-transparent bg-transparent hover:bg-slate-50/80"
                    }`}>
                    {/* Number */}
                    <td className="whitespace-nowrap px-4 py-4 text-center sm:px-6">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-slate-100 px-2 text-xs font-semibold tabular-nums text-slate-500">
                        {startIndex + idx + 1}
                      </span>
                    </td>

                    {/* Team */}
                    <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold uppercase text-emerald-700">
                          {booking.teamName?.charAt(0) || "T"}
                        </div>

                        <div className="flex flex-col">
                          <span className="font-semibold capitalize text-slate-800">
                            {booking.teamName}
                          </span>

                          {booking.isRescheduled && (
                            <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              Rescheduled
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Captain */}
                    <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                      <span className="font-medium text-slate-700">
                        {booking?.contactInformation?.name || "—"}
                      </span>
                    </td>

                    {/* Match Day */}
                    <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                      <div className="flex items-center gap-2">
                        <CalendarDays
                          size={15}
                          className="shrink-0 text-slate-400"
                        />

                        <span className="font-medium text-slate-700">
                          {new Date(booking.date).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Time Slot */}
                    <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                      <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2">
                        <Clock3 size={14} className="text-slate-500" />

                        <span className="text-xs font-semibold tabular-nums text-slate-700">
                          {booking.startTime} – {booking.endTime}
                        </span>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                      <span className="font-semibold tabular-nums text-slate-800">
                        UGX {booking.fee.toLocaleString("en-UG")}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="whitespace-nowrap px-4 py-4 sm:px-6 capitalize">
                      <StatusBadge status={booking?.status?.toString()} />
                    </td>

                    {/* Created At */}
                    <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                      <span className="text-xs font-medium text-slate-500">
                        {(booking.createdAt instanceof Timestamp
                          ? booking.createdAt.toDate()
                          : new Date(booking.createdAt!)
                        ).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => openDrawer(booking)}
                          aria-label={`Edit ${booking.teamName} booking`}
                          title="Manage booking"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-transparent text-slate-400 transition-all hover:border-slate-200 hover:bg-white hover:text-slate-800 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                          <MoreHorizontal size={19} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {totalBookings > 0 && (
          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Results information */}
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-800">
                {startIndex + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-slate-800">{endIndex}</span>{" "}
              of{" "}
              <span className="font-semibold text-slate-800">
                {totalBookings}
              </span>{" "}
              bookings
            </p>

            {/* Pagination Controls */}
            <div className="flex items-center justify-center gap-1.5">
              {/* Previous */}
              <button
                type="button"
                onClick={() => goToPage(safeCurrentPage - 1)}
                disabled={safeCurrentPage === 1}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                aria-label="Previous page">
                <ChevronLeft size={18} />
              </button>

              {/* First page and ellipsis */}
              {pageNumbers[0] > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => goToPage(1)}
                    className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700">
                    1
                  </button>

                  {pageNumbers[0] > 2 && (
                    <span className="px-1 text-sm text-slate-400">...</span>
                  )}
                </>
              )}

              {/* Page Numbers */}
              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => goToPage(page)}
                  aria-current={safeCurrentPage === page ? "page" : undefined}
                  className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition ${
                    safeCurrentPage === page
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-slate-200 text-slate-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                  }`}>
                  {page}
                </button>
              ))}

              {/* Last page and ellipsis */}
              {pageNumbers[pageNumbers.length - 1] < totalPages && (
                <>
                  {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                    <span className="px-1 text-sm text-slate-400">...</span>
                  )}

                  <button
                    type="button"
                    onClick={() => goToPage(totalPages)}
                    className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700">
                    {totalPages}
                  </button>
                </>
              )}

              {/* Next */}
              <button
                type="button"
                onClick={() => goToPage(safeCurrentPage + 1)}
                disabled={safeCurrentPage === totalPages}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                aria-label="Next page">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredBookings.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
              <CalendarDays className="text-slate-400" size={22} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No bookings found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search or filter.
            </p>
          </div>
        )}
      </div>

      {/* Edit Booking Drawer */}
      {isDrawerOpen && bookingInEdit?.bookingId && (
        <Drawer
          Component={
            <EditBookingForm
              booking={bookingInEdit}
              closeDrawer={closeDrawer}
              setBookingInEdit={setBookingInEdit}
            />
          }
        />
      )}
    </div>
  );
}
