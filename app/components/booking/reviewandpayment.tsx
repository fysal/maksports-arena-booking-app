import { TimeSlot } from "@/app/booking/page";
import {
  CalendarDays,
  Clock3,
  Users,
  User,
  Phone,
  CreditCard,
  ArrowRight,
  UnfoldVertical,
  Flag,
  ShieldCheck,
  Clock10,
  CheckCircle2,
} from "lucide-react";
import { BookingFormData } from "./bookingform";
import { durationToHourAndMinutes } from "@/app/lib/utils/utils";

interface ReviewPaymentProps {
  date: Date | undefined;
  selectedSlot: TimeSlot;
  booking: BookingFormData;
  amount: number;
  loading?: boolean;
  duration: number;
  error?: string | null;
  onProceedToPayment: () => void;
}

const ReviewAndPayment = ({
  date,
  selectedSlot,
  booking,
  amount,
  loading,
  duration,
  error,
  onProceedToPayment,
}: ReviewPaymentProps) => {
  const formattedDate = date?.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const details = [
    {
      icon: Users,
      label: "Team Name",
      value: booking.teamName,
    },
    {
      icon: User,
      label: "Contact Person",
      value: booking.contactPerson,
    },
    {
      icon: Phone,
      label: "Phone Number",
      value: booking.phone,
    },
    {
      icon: Users,
      label: "Players",
      value: `${booking.number_of_players} players`,
    },
    {
      icon: Flag,
      label: "Pitch",
      value: booking.pitchName,
    },
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      {/* LEFT COLUMN - BOOKING SUMMARY */}
      <div>
        {" "}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                <CalendarDays className="h-5 w-5 text-green-700" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Booking Summary
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                  Review your selected booking details
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            {/* PLAYING DATE */}
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50">
                <CalendarDays className="h-5 w-5 text-green-700" />
              </div>

              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Playing Date
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {formattedDate || "Date not selected"}
                </p>
              </div>
            </div>

            {/* RESERVED TIME */}
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50">
                <Clock3 className="h-5 w-5 text-green-700" />
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Reserved Time
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                      error
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-green-200 bg-green-50 text-green-800"
                    }`}>
                    {selectedSlot?.startTime}
                  </span>

                  <UnfoldVertical className="h-4 w-4 text-slate-400" />

                  <span
                    className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                      error
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-green-200 bg-green-50 text-green-800"
                    }`}>
                    {selectedSlot?.endTime}
                  </span>
                </div>
              </div>
            </div>

            {/* SLOT ERROR */}
            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100">
                  <Clock3 className="h-4 w-4 text-red-600" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-red-800">
                    Booking slot unavailable
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-red-700">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* TEAM INFORMATION */}
            <div className="border-t border-slate-100 pt-6">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Team Information
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 space-y-4">
                {details.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50">
                        <Icon className="h-4 w-4 text-slate-500" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="mt-0.5 break-words text-sm font-semibold text-slate-800">
                          {item.value || "—"}
                        </p>
                        <p className="text-xs text-slate-500">{item.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="rounded-xl border spacing-y-5 border-green-200 bg-green-50/60 p-5 ">
              <div className="flex items-center gap-2">
                <Flag className="h-4 w-4 text-green-700" />
                <h4 className="text-sm font-bold text-slate-900">
                  Important Notes
                </h4>
              </div>

              <ul className="mt-3 space-y-3">
                <li className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                  <span>
                    Please arrive <strong>15 minutes before</strong> your
                    scheduled playing time.
                  </span>
                </li>

                <li className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                  <span>
                    Only <strong>fair-play boots</strong> are allowed on the
                    pitch.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN - PAYMENT */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
              <CreditCard className="h-5 w-5 text-green-700" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Payment Details
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Review the amount before proceeding
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* AMOUNT PAYABLE */}
          <div className="rounded-2xl border border-green-200 bg-green-50/70 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-medium text-green-800">
                  <CreditCard className="h-4 w-4" />
                  Amount Payable
                </div>

                <h3 className="mt-3 break-words text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">
                  UGX {amount.toLocaleString()}
                </h3>
              </div>

              <div className="rounded-xl border border-green-200 bg-white/80 px-3 py-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Clock10 className="h-4 w-4 text-green-700" />
                  Duration
                </div>

                <p className="mt-1.5 text-base font-bold text-slate-800">
                  {durationToHourAndMinutes(duration)}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-green-200/80 pt-4 text-xs text-green-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Your selected booking duration is included in this amount.
            </div>
          </div>

          {/* PAYMENT INFORMATION */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-green-700" />

              <h4 className="text-sm font-bold text-slate-900">
                Before you continue
              </h4>
            </div>

            <ul className="mt-4 space-y-3">
              {[
                "You will be redirected to our secure payment partner.",
                "Pay using Mobile Money, Card, or other available methods.",
                "Your booking will be confirmed once payment is successfully received.",
                "A confirmation email will be sent to your contact email address.",
              ].map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* PAYMENT BUTTON */}
          <button
            onClick={onProceedToPayment}
            disabled={loading || !!error}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-green-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-green-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none">
            {loading ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Redirecting to payment...
              </>
            ) : (
              <>
                {"I'm Ready to Pay"}
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>

          <p className="text-center text-xs leading-relaxed text-slate-500">
            By proceeding, you agree to complete payment for the selected
            booking slot.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReviewAndPayment;
