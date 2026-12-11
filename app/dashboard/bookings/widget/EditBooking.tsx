/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import BookingHandler from "@/app/lib/booking_handler";
import { PitchContext, SettingsContext } from "@/app/lib/context";
import { BookingStatus, BookingType, ISlot } from "@/app/types/booking";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  Clock3,
  ChevronDown,
  LockKeyhole,
  MapPin,
  MessageSquareText,
  Save,
  X,
} from "lucide-react";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { format, isValid, parseISO } from "date-fns";
import { Pitch } from "@/app/types/pitch";
import DurationSelector from "@/app/components/booking/durationSelector";
import LoadingWidget from "@/app/components/loadingWidget";
import PreferredStartTimeSelector from "@/app/components/booking/preferredStartTimeSelector";
import { durationToHourAndMinutes } from "@/app/lib/utils/utils";

export type IFormDataType = {
  date: Date;
  admin_note?: string;
  status: BookingStatus;
  duration: number;
  startTime: string;
  endTime: string;
  pitch?: Record<string, any>;
  isRescheduled?: boolean;
  [key: string]: any;
};

export default function EditBookingForm({
  booking,
  closeDrawer,
  setBookingInEdit,
}: {
  booking: BookingType;
  closeDrawer: () => void;
  setBookingInEdit: React.Dispatch<React.SetStateAction<BookingType | null>>;
}) {
  const today = format(new Date(), "yyyy-MM-dd");

  const [data, setData] = useState<IFormDataType | any>({});
  const [slots, setSlots] = useState<ISlot[] | null>(null);
  const [isLoadingSlots, setisLoadingSlots] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isRescheduled, setIsRescheduled] = useState<boolean>(false);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [selectedPitch, setSelectedPitch] = useState<Pitch | null>(
    booking.pitch,
  );

  const [newSelectedDate, setNewSelectedDate] = useState<string>(
    format(new Date(booking.date), "yyyy-MM-dd"),
  );
  const [isDataModified, setIsDataModified] = useState<boolean>(false);
  const [hours, setHours] = useState<number | null>(null);
  const [minutes, setMinutes] = useState<number>(0);

  const [preferredStartingTime, setPreferredStartingTime] = useState<
    string | null
  >(null);

  const [selectedDuration, setDuration] = useState<number | null>(null);

  const { settings } = useContext(SettingsContext);
  const { pitches } = useContext(PitchContext);

  const bookingStatuses = ["confirmed", "canceled", "completed"];
  const drawerRef = useRef<HTMLFormElement>(null);
  async function fetchAvailableSlots() {
    const dateString = newSelectedDate;
    //Date is in the past

    const data = await BookingHandler.fetchAvailableslots({
      openingTime:
        preferredStartingTime || settings!.operatingHours.openingTime,
      closingTime: settings!.operatingHours.closingTime,
      dateString,

      duration: selectedDuration || booking.duration,
      pitchId: selectedPitch?.id || booking.pitch.id,
    });

    if (data) setSlots(data.slots);
    else setSlots([]);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setData({
        date: booking?.date,
        duration: booking?.duration,
        status: booking.status,
        startTime: booking.startTime,
        endTime: booking.endTime,
        admin_note: "",
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [booking]);

  useEffect(() => {
    if (!isDataModified || newSelectedDate < today) return;

    const timeout = setTimeout(async () => {
      setisLoadingSlots(true);

      await fetchAvailableSlots();
      setisLoadingSlots(false);
    }, 0);

    return () => clearTimeout(timeout);
  }, [newSelectedDate, selectedDuration, selectedPitch, preferredStartingTime]);

  useMemo(() => {
    if (!hours) return;

    const timeout = setTimeout(() => {
      const hoursToMinutes = Number(hours) * 60 + Number(minutes);
      setDuration(hoursToMinutes);
      setIsRescheduled(true);
    }, 0);

    return () => clearTimeout(timeout);
  }, [hours, minutes]);

  async function onHandleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) {
    const { name, value } = e.target;

    setIsDataModified(true);

    if (["date", "slots", "hours"].includes(name)) setIsRescheduled(true);

    if (name === "date") {
      setNewSelectedDate(value);
    }

    if (name === "slots") {
      const { startTime, endTime } = JSON.parse(value);

      return setData((current: IFormDataType | any) => ({
        ...current,
        startTime,
        endTime,
      }));
    } else {
      setData((current: IFormDataType | any) => ({
        ...current,
        [name]: value,
      }));
    }

    if (name === "hours") {
      if (Number(value) === 1)
        setPreferredStartingTime(settings!.operatingHours.openingTime);
      setHours(Number(value));
    } else if (name === "mins") {
      setMinutes(Number(value));
    }
  }

  const getFormattedDate = (value: string | Date | undefined) => {
    if (!value) return "";

    const date = value instanceof Date ? value : parseISO(value);

    return isValid(date) ? format(date, "yyyy-MM-dd") : "";
  };

  async function onHandleSubmit(e: React.SubmitEvent) {
    e.preventDefault();

    try {
      setIsUpdating(true);

      //Check of booking is to be rescheduled then call popup

      let pitch: Record<string, any> | null = null;
      let isRescheduled = false;

      if (selectedPitch && selectedPitch?.id !== booking.pitch.id) {
        pitch = { id: selectedPitch?.id, name: selectedPitch?.name };
        isRescheduled = true;
      } else {
        pitch = booking.pitch;
      }

      if (
        data.duration !== booking.duration ||
        data.startTime !== booking.startTime ||
        data.endTime !== booking.endTime ||
        format(new Date(data.date), "yyyy-MM-dd") !==
          format(new Date(booking.date), "yyyy-MM-dd")
      ) {
        isRescheduled = true;
      }

      //Check if cancelled and free up the slot

      const { date, duration, startTime, endTime, admin_note, status } = data;

      const payload: IFormDataType = {
        date,
        duration,
        startTime,
        endTime,
        admin_note,
        status,
        pitch,
        isRescheduled,
        teamName: booking.teamName,
        teamId: booking.teamId,
      };

      const res = await BookingHandler.updateBooking({
        payload,
        id: booking.bookingId!,
        oldBooking: booking,
      });

      requestAnimationFrame(() => {
        drawerRef.current?.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      });
      setMessage(res.message);
      toast.success(res.message);

      setTimeout(() => {
        closeDrawer();
      }, 5000);
    } catch (error) {
      if (typeof error === "string") toast.error(error);
      else toast.error("Failed to update booking. Check logs for error");

      console.log(error);
    } finally {
      setIsUpdating(false);
    }
  }

  function closeEditing() {
    setData(null);
    closeDrawer();
    setSlots(null);
    setMessage(null);
    setBookingInEdit(null);
  }

  return (
    <>
      {booking && (
        <form
          onSubmit={onHandleSubmit}
          ref={drawerRef}
          className="flex h-full flex-col bg-white">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <CalendarDays size={19} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Update Booking
                </h2>

                <p className="mt-0.5 text-sm text-slate-500">
                  Manage booking details and schedule
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeEditing}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
              <X size={19} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {message && (
              <div className="mb-4 flex items-center justify-center gap-3 rounded-xl border border-green-600/20 bg-green-100/90 py-3 text-center text-sm">
                <span className="text-xl">👏</span>
                <span className="font-medium text-green-800">{message}</span>
              </div>
            )}

            <div className="space-y-6">
              {/* Team */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">
                    Team
                  </label>

                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <LockKeyhole size={12} />
                    Locked
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 font-bold capitalize text-green-700">
                    {booking.teamName.substring(0, 1)}
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">
                      {booking.teamName}
                    </p>

                    <p className="text-xs text-slate-400">
                      Team cannot be changed
                    </p>
                  </div>
                </div>
              </div>

              {/* Reschedule Section */}
              <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-[#F1F7F0] shadow-sm">
                {/* Reschedule Header */}
                <button
                  type="button"
                  onClick={() => setIsRescheduleOpen(!isRescheduleOpen)}
                  aria-expanded={isRescheduleOpen}
                  className="flex w-full items-center justify-between gap-4 bg-[#E6F0E4] px-5 py-4 text-left transition hover:bg-[#DFEBDD]">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                      <CalendarDays size={20} />
                    </div>

                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          Reschedule Booking
                        </h3>

                        <span className="rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                          Reschedule
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">
                        Change the pitch, date or playing time
                      </p>
                    </div>
                  </div>

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                    <ChevronDown
                      size={19}
                      className={`transition-transform duration-200 ${
                        isRescheduleOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                {/* Reschedule Content */}
                {isRescheduleOpen && (
                  <div className="border-t border-emerald-200/80 p-4 sm:p-5">
                    <div className="mb-5 flex items-start gap-3">
                      <div className="mt-0.5 h-9 w-1 shrink-0 rounded-full bg-emerald-500" />

                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Update your booking schedule
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          Choose a pitch, select a new date and duration, then
                          pick an available playing time.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-5">
                      {/* Pitches */}
                      <div>
                        <label className="mb-3 block text-sm font-semibold text-slate-800">
                          Select Pitch
                        </label>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {pitches?.map((pitch) => {
                            const isSelected = selectedPitch?.id === pitch.id;

                            return (
                              <button
                                key={pitch.id}
                                type="button"
                                disabled={
                                  isLoadingSlots || newSelectedDate < today
                                }
                                onClick={() => {
                                  setIsDataModified(true);
                                  setSelectedPitch(pitch);
                                  setIsRescheduled(true);
                                }}
                                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all duration-200 ${
                                  isSelected
                                    ? "border-emerald-500 bg-white ring-2 ring-emerald-500/15"
                                    : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/40"
                                }`}>
                                <div className="flex min-w-0 items-center gap-3">
                                  <div
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                                      isSelected
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-slate-100 text-slate-500"
                                    }`}>
                                    <MapPin size={19} />
                                  </div>

                                  <div className="min-w-0">
                                    <p
                                      className={`truncate text-sm font-semibold ${
                                        isSelected
                                          ? "text-emerald-800"
                                          : "text-slate-800"
                                      }`}>
                                      {pitch.name}
                                    </p>

                                    <p className="mt-0.5 text-xs text-slate-500">
                                      {isSelected
                                        ? "Selected pitch"
                                        : "Select this pitch"}
                                    </p>
                                  </div>
                                </div>

                                <span
                                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${
                                    isSelected
                                      ? "border-emerald-600 bg-emerald-600 text-white"
                                      : "border-slate-300 bg-white text-transparent"
                                  }`}>
                                  <Check size={12} strokeWidth={3} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Date */}
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-800">
                          Select Date
                        </label>

                        <div className="relative">
                          <CalendarDays
                            size={17}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-700"
                          />

                          <input
                            type="date"
                            name="date"
                            value={
                              getFormattedDate(data?.date) ||
                              getFormattedDate(booking?.date)
                            }
                            onChange={onHandleChange}
                            min={today}
                            disabled={isUpdating}
                            className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                          />
                        </div>
                      </div>

                      {/* Duration Selector */}
                      <div>
                        <div className="mb-2">
                          <label className="text-sm font-semibold text-slate-800">
                            Playing Duration
                          </label>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-3">
                          <DurationSelector
                            isDisabled={newSelectedDate < today}
                            onHourMinuteChanges={onHandleChange}
                          />
                        </div>
                      </div>

                      {/* Loading */}
                      {isLoadingSlots && (
                        <LoadingWidget
                          title="Checking availability"
                          text="Finding available playing times for your selected options..."
                          subtext="Please wait while we check the schedule."
                        />
                      )}

                      {/* Available Slots */}
                      {slots !== null &&
                        slots.length > 0 &&
                        !isLoadingSlots && (
                          <>
                            <PreferredStartTimeSelector
                              setPreferredStartingTime={
                                setPreferredStartingTime
                              }
                              preferredStartingTime={preferredStartingTime}
                              classNames="bg-white mb-4 border-slate-200"
                            />

                            <div className="bg-white p-4 rounded-xl border border-slate-200">
                              <label
                                htmlFor="slots"
                                className="mb-2 block text-sm font-semibold text-slate-800">
                                Available Time Slots
                              </label>

                              <div className="relative">
                                <BadgeCheck
                                  size={17}
                                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-emerald-700"
                                />

                                <select
                                  id="slots"
                                  name="slots"
                                  disabled={isUpdating}
                                  onChange={onHandleChange}
                                  className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-8 text-sm capitalize text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10">
                                  <option value="">Select a time slot</option>

                                  {slots.map((slot, idx: number) => (
                                    <option
                                      key={idx}
                                      disabled={!slot.available}
                                      value={JSON.stringify(slot)}>
                                      {slot.startTime} - {slot.endTime}{" "}
                                      {!slot.available && "(Booked)"}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <p className="mt-2 text-xs text-slate-500">
                                Booked time slots are disabled and cannot be
                                selected.
                              </p>
                            </div>
                          </>
                        )}

                      {/* No Available Slots */}
                      {slots !== null &&
                        slots.length === 0 &&
                        !isLoadingSlots && (
                          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <Clock3
                              size={18}
                              className="mt-0.5 shrink-0 text-amber-600"
                            />

                            <div>
                              <p className="text-sm font-semibold text-amber-800">
                                No available slots
                              </p>

                              <p className="mt-1 text-xs leading-5 text-amber-700">
                                There are no available playing times for the
                                selected options. Try another date, pitch or
                                duration.
                              </p>
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                )}
              </div>

              {/* Current Booking Summary */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400">Current session</p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {booking?.startTime} – {booking?.endTime}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-400">Duration</p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {durationToHourAndMinutes(booking?.duration)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Booking Status */}
              <div>
                <label
                  htmlFor="status"
                  className="mb-2 block text-sm font-medium text-slate-700">
                  Booking Status
                </label>

                <div className="relative">
                  <Clock3
                    size={17}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    id="status"
                    className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-8 text-sm capitalize text-slate-700 outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
                    onChange={onHandleChange}
                    name="status"
                    disabled={isUpdating}
                    defaultValue={booking.status.toLowerCase()}>
                    <option value="">Update booking status</option>

                    {bookingStatuses.map((status: string, idx: number) => (
                      <option key={idx} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Admin Note */}
              <div>
                <label className="mb-2 flex items-center gap-1 text-sm font-medium text-slate-700">
                  <MessageSquareText size={15} />
                  Admin Note
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>

                <textarea
                  rows={4}
                  onChange={onHandleChange}
                  name="admin_note"
                  disabled={isUpdating}
                  placeholder="Add a reason for rescheduling or an internal note..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-4 focus:ring-green-500/10"
                />
                <p className="text-xs mt-2 text-slate-400 font-medium text-end">
                  ID: {booking.bookingId}
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-slate-200 bg-white px-6 py-4">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeEditing}
                disabled={isUpdating}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
                Cancel
              </button>

              <button
                type="submit"
                disabled={isUpdating}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
                <Save size={17} />

                {isUpdating ? (
                  <>
                    <span className="loading loading-spinner loading-xs" />
                    Updating. Please wait...
                  </>
                ) : isRescheduled ? (
                  "Reschedule Booking"
                ) : (
                  "Update Booking"
                )}
              </button>
            </div>
          </div>
        </form>
      )}
    </>
  );
}
