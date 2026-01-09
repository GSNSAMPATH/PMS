"use client";

import { useState } from "react";
import { Button } from "./button";

interface BookingButtonProps {
  status: string;
  bookingId: number | null;
  checkoutPayload: any; // full payload from parent
  onSave: () => Promise<void>;
  onStatusUpdate: (status: string) => void;
}

export default function BookingButton({
  status,
  bookingId,
  checkoutPayload,
  onSave,
  onStatusUpdate,
}: BookingButtonProps) {
  const [loading, setLoading] = useState(false);

  const normalizedStatus = status?.toLowerCase();

  const getButtonConfig = () => {
    switch (normalizedStatus) {
      case "confirmed":
        return { text: "Check-in", className: "bg-green-600 hover:bg-green-700" };
      case "checkedin":
        return { text: "Check-out", className: "bg-red-600 hover:bg-red-700" };
      default:
        return { text: "Save", className: "bg-gray-900 hover:bg-gray-700" };
    }
  };

  const { text, className } = getButtonConfig();

  const handleClick = async () => {
    setLoading(true);
    try {
      if (!normalizedStatus) {
        await onSave();
        return;
      }

      if (!bookingId) throw new Error("Booking ID missing");

      // CHECK-IN
      if (normalizedStatus === "confirmed") {
        const res = await fetch(
          `http://localhost:5122/api/Booking/check-in/${bookingId}`,
          { method: "POST" }
        );

        if (!res.ok) throw new Error("Check-in failed");

        const data = await res.json();
        onStatusUpdate(data.status);
      }

      // CHECK-OUT WITH PAYMENTS
      if (normalizedStatus === "checkedin") {
        const res = await fetch(
          "http://localhost:5122/api/Booking/check-out",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(checkoutPayload)
          }
        );

        if (!res.ok) throw new Error("Checkout failed");

        const data = await res.json();
        onStatusUpdate(data.status);
        alert("Checkout completed & payment closed");
      }

    } catch (err) {
      console.error(err);
      alert("Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleClick}
      disabled={loading}
      className={`text-white ${className} ${
        loading ? "opacity-50 cursor-not-allowed" : ""
      }`}
    >
      {loading ? "Processing..." : text}
    </Button>
  );
}
