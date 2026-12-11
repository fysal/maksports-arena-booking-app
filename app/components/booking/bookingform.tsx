/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
export interface BookingFormData {
  teamName: string;
  contactPerson: string;
  phone: string;
  email: string;
  number_of_players?: number | string;
  notes?: string;
  [key: string]: any;
}

interface BookingFormProps {
  defaultValues?: Partial<BookingFormData>;
  loading?: boolean;
  onSubmit: (data: BookingFormData) => void;
}

const schema = z.object({
  teamName: z.string().min(3, "Please enter a valid team name"),
  phone: z.string().regex(/^\+256(?!0)\d{9}$/, {
    message: "Enter a valid phone number (e.g. +256772879099)",
  }),
  contactPerson: z.string().min(6, {
    message: "Please enter a valid first name and last name",
  }),
  email: z.email("Enter a valid email address"),
  number_of_players: z.string(),
  notes: z.string(),
});

type FormFields = z.infer<typeof schema>;

export default function BookingForm({
  defaultValues,
  loading = false,
  onSubmit,
}: BookingFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormFields>({
    defaultValues: {
      ...defaultValues,
      number_of_players: defaultValues?.number_of_players?.toString(),
    },

    resolver: zodResolver(schema),
  });

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-slate-50/70 px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-500/10";
  const labelClass = "mb-2 block text-sm font-semibold text-slate-500";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Team Information</h2>

        <p className="mt-1 text-sm text-gray-500">
          Enter your team and contact details to complete the booking.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        {/* Team Name */}
        <div>
          <label className={labelClass}>Team Name</label>

          <input
            type="text"
            placeholder="e.g. Kampala United FC"
            {...register("teamName")}
            className={inputClass}
          />

          {errors.teamName && (
            <p className="mt-1 text-sm text-red-500">
              {errors.teamName.message}
            </p>
          )}
        </div>

        {/* Contact Person */}
        <div>
          <label className={labelClass}>Contact Person</label>

          <input
            type="text"
            placeholder="Full name"
            {...register("contactPerson")}
            className={inputClass}
          />

          {errors.contactPerson && (
            <p className="mt-1 text-sm text-red-500">
              {errors.contactPerson.message}
            </p>
          )}
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-3">
        {/* Phone */}
        <div>
          <label className={labelClass}>Phone Number</label>

          <input
            type="tel"
            placeholder="+256700000000"
            {...register("phone")}
            className={inputClass}
          />

          {errors.phone && (
            <p className="mt-1 text-sm text-red-500">{errors.phone.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className={labelClass}>Email Address</label>

          <input
            type="email"
            placeholder="team@example.com"
            {...register("email")}
            className={inputClass}
          />

          {errors.email && (
            <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>
      </div>
      {/* Players */}
      <div>
        <label className={labelClass}>Number of Players</label>

        <input
          type="number"
          min={5}
          max={30}
          {...register("number_of_players", {
            required: "Number of players is required",
          })}
          className={inputClass}
        />

        {errors.number_of_players && (
          <p className="mt-1 text-sm text-red-500">
            {errors.number_of_players.message}
          </p>
        )}
      </div>

      {/* Notes */}
      <div>
        <label className={labelClass}>Additional Notes</label>

        <textarea
          rows={4}
          placeholder="Optional information..."
          {...register("notes")}
          className={`${inputClass} resize-none`}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-green-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-green-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none">
        {loading ? "Processing..." : "Continue to Booking Summary"}
      </button>
    </form>
  );
}
