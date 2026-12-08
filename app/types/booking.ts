/* eslint-disable @typescript-eslint/no-explicit-any */
import { Timestamp } from "firebase/firestore";
import { Pitch } from "./pitch";

export type BookingStatus =
  | "confirmed"
  | "canceled"
  | "completed"
  | "booked"
  | "pending"
  | "in progress"
  | "available";

export type BookingType = {
  bookingId?: string;
  teamId: string;
  teamName: string;
  date: Date;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  uid?: string | null;
  createdBy?: string;
  createdAt?: string | Timestamp;
  duration: number;
  contactInformation: ContactPerson;
  teamMembers?: number;
  fee: number;
  number_of_players: number;
  notes?: string;
  admin_name?: string;
  isRescheduled?: boolean;
  pitch: Pitch;
  [key: string]: any;
  notifications?: INotifications;
};

export type slotBookingType = {
  fee: number;
  duration: number;
  teamName: string;
  teamId: string;
  date: Date;
  contactPerson: string;
  phone: string;
  email: string;
  number_of_players: number;
  notes?: string;
  startTime?: string;
  endTime?: string;
  createdBy: string;
  bookingId?: string;
  status?: string;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  initials: string;
  captain?: boolean;
};

export type ContactPerson = {
  name?: string;
  phone: string;
  email?: string | null;
  uid?: string | null;
};

export type ISlot = {
  startTime: string;
  endTime: string;
  available: boolean;
};

export type INotifications = {
  adminNotified: boolean;
  teamNotified: boolean;
};

export type IDuration = {
  duration: number;
  price: number;
  id: string;
  available: boolean;
};
