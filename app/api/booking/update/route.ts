import { adminDb } from "@/app/lib/firebase/admin";
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(req: NextRequest) {
  try {
    const {
      id,
      date,
      startTime,
      endTime,
      status,
      admin_note,
      isRescheduled,
      pitch,
      teamName,
      teamId,
    } = await req.json();

    const bookingRef = adminDb.collection("bookings").doc(id);

    const dataSnap = await bookingRef.get();

    if (!dataSnap.exists)
      return NextResponse.json(
        {
          message: "Booking not found",
        },
        { status: 404 },
      );

    //If reschedules create new slot
    //Delete old slot
    if (isRescheduled) {
      const arenasRef = adminDb.collection("arenaSlots");

      // Find existing slots for this booking
      const oldSlots = await arenasRef.where("bookingId", "==", id).get();

      const batch = adminDb.batch();

      // Delete old slots
      oldSlots.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });

      // Generate new slot ID
      const slotId = `${date}_${pitch.id}_${startTime.replace(":", "-")}`;

      // Create new slot
      const newSlotRef = arenasRef.doc(slotId);

      batch.set(newSlotRef, {
        date,
        startTime,
        endTime,
        pitchId: pitch.id,
        pitchName: pitch.name,
        slotId,
        status: "booked",
        teamName,
        teamId,
        bookingId: id,
        createdAt: FieldValue.serverTimestamp(),
      });

      // Commit all changes together
      await batch.commit();
    }

    const message = isRescheduled
      ? "Booking rescheduled successfully"
      : "Booking updated successfully";

    await bookingRef.update({
      //add New pitch
      date,
      startTime,
      endTime,
      status,
      pitch,
      isRescheduled,
      admin_note,
      updatedAt: new Date(),
    });

    return NextResponse.json(
      {
        message,
      },
      { status: 200 },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      {
        message: "Failed to update booking",
        err: JSON.stringify(error),
      },
      { status: 500 },
    );
  }
}
