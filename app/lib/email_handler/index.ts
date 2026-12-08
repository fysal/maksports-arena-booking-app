import { BookingType } from "@/app/types/booking";
import admin_email_template from "./templates/admin_template";
import team_email_template from "./templates/team_template";
import team_reschedule_email_template from "./templates/team_reschedule_template";

export default class EmailHandler {
  static async notify_admin({ payload }: { payload: BookingType }) {
    try {
      const { email } = payload.preference;
      //Email code goes here

      const options = {
        to: `${email}`,
        subject: "Field Booking made",
        from: `"Mak Sports Arena" < ${process.env.NEXT_PUBLIC_ADMIN_SENDER}>`,
        text: "A booking has been submitted ",
        html: admin_email_template(payload),
      };
      await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/send_email_handler`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(options),
        },
      );
      console.log("Email has been sent");
    } catch (error) {
      //Error code goes here
      console.log(error);
    }
  }

  static async notify_team({ booking }: { booking: BookingType }) {
    try {
      //Code goes here
      if (!booking.contactInformation.email) return;

      const options = {
        to: `${booking.contactInformation.email}`,
        from: `"Mak Sports Arena" < ${process.env.NEXT_PUBLIC_ADMIN_SENDER}>`,
        subject: "Booking Confirmation",
        text: "Your booking was successful",
        html: team_email_template(booking),
      };

      await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/send_email_handler`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(options),
        },
      );
      console.log("Email sent to client");
    } catch (error) {
      console.log(error);
    }
  }

  static async notify_team_on_reschedule({
    updatedBooking,
    previousBooking,
  }: {
    updatedBooking: BookingType;
    previousBooking: BookingType;
  }) {
    try {
      const options = {
        to: `${previousBooking.contactInformation.email}`,
        from: `"Mak Sports Arena" < ${process.env.NEXT_PUBLIC_ADMIN_SENDER}>`,
        subject: "Booking Rescheduled",
        text: "Your booking has been rescheduled",
        html: team_reschedule_email_template(updatedBooking, previousBooking),
      };

      await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/send_email_handler`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(options),
        },
      );
    } catch (error) {
      throw error;
    }
  }
}
