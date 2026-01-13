// "use client";

// import { useState } from "react";
// import { Button } from "./button";

// interface BookingButtonProps {
//   status: string;
//   bookingId: number | null;
//   checkoutPayload: any;
//   guest: { firstName: string; lastName: string }; // needed for invoice
//   totalAmount: number;
//   paymentMethod: string;
//   paidAmount: number;
//   paymentType: string;
//   onSave: () => Promise<void>;
//   onStatusUpdate: (status: string) => void;
//   onCheckoutSuccess: (invoiceData: any) => void; // Invoice popup hook
// }

// export default function BookingButton({
//   status,
//   bookingId,
//   checkoutPayload,
//   guest,
//   totalAmount,
//   paymentMethod,
//   paidAmount,
//   paymentType,
//   onSave,
//   onStatusUpdate,
//   onCheckoutSuccess,
// }: BookingButtonProps) {
//   const [loading, setLoading] = useState(false);

//   const normalizedStatus = status?.toLowerCase();

//   const getButtonConfig = () => {
//     switch (normalizedStatus) {
//       case "confirmed":
//         return { text: "Check-in", className: "bg-green-600 hover:bg-green-700" };
//       case "checkedin":
//         return { text: "Check-out", className: "bg-red-600 hover:bg-red-700" };
//       default:
//         return { text: "Save Booking", className: "bg-gray-900 hover:bg-gray-700" };
//     }
//   };

//   const { text, className } = getButtonConfig();

//   const handleClick = async () => {
//     setLoading(true);

//     try {
//       // ================= SAVE =================
//       if (!normalizedStatus) {
//         await onSave();
//         return;
//       }

//       if (!bookingId) throw new Error("Booking ID missing");

//       // ================= CHECK-IN =================
//       if (normalizedStatus === "confirmed") {
//         const res = await fetch(
//           `http://localhost:5122/api/Booking/check-in/${bookingId}`,
//           { method: "POST" }
//         );

//         if (!res.ok) throw new Error("Check-in failed");

//         const resalt = await res.json();
//         onStatusUpdate(resalt.status);
//         return;
//       }

//       // ================= CHECK-OUT =================
//       if (normalizedStatus === "checkedin") {
//         console.log(checkoutPayload);
//         const res = await fetch(
//           "http://localhost:5122/api/Booking/check-out",
//           {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify(checkoutPayload),
//           }
//         );

//         if (!res.ok) throw new Error("Checkout failed");

//         const resalt = await res.json();

//         console.log(resalt);

//         onStatusUpdate(resalt.status);

//         // ✅ Normalize invoice data
//         const invoiceData = {
//           booking: {
//             bookingRef: resalt.bookingRef,
//             guestName: guest.firstName + " " + guest.lastName,
//             checkin: resalt.checkin,
//             checkout: resalt.checkout,
//             roomTotal: resalt.roomTotal || 0,
//             mealTotal: resalt.mealTotal || 0,
//             addonTotal: resalt.addonTotal || 0,
//             totalAmount: totalAmount,
//           },
//           payments: resalt.payments?.length
//             ? resalt.payments
//             : [
//                 {
//                   method: paymentMethod,
//                   amount: paidAmount,
//                   status: paymentType || "paid",
//                   paymentDate: new Date().toISOString(),
//                 },
//               ],
//           status: "checkedout",
//         };

//         onCheckoutSuccess(invoiceData);
//       }
//     } catch (err) {
//       console.error(err);
//       alert("Action failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <Button
//       onClick={handleClick}
//       disabled={loading}
//       className={`text-white ${className} ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
//     >
//       {loading ? "Processing..." : text}
//     </Button>
//   );
// }


"use client";

import { useState } from "react";
import { Button } from "./button";

interface BookingButtonProps {
  status: string;
  bookingId: number | null;
  checkoutPayload: any;
  guest: { firstName: string; lastName: string };
  totalAmount: number;
  paymentMethod: string;
  paidAmount: number;
  paymentType: string;
  selectedRooms: any[]; // Needed to calculate roomTotal
  selectedMealPlan?: any; // Optional meal plan
  selectedAddons?: any[]; // Optional addons
  nights: number;
  totalGuests: number;
  onSave: () => Promise<void>;
  onStatusUpdate: (status: string) => void;
  onCheckoutSuccess: (invoiceData: any) => void; // Invoice popup hook
}

export default function BookingButton({
  status,
  bookingId,
  checkoutPayload,
  guest,
  totalAmount,
  paymentMethod,
  paidAmount,
  paymentType,
  selectedRooms = [],
  selectedMealPlan,
  selectedAddons = [],
  nights,
  totalGuests,
  onSave,
  onStatusUpdate,
  onCheckoutSuccess,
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
        return { text: "Save Booking", className: "bg-gray-900 hover:bg-gray-700" };
    }
  };

  const { text, className } = getButtonConfig();

  const handleClick = async () => {
    setLoading(true);

    try {
      // ================= SAVE =================
      if (!normalizedStatus) {
        await onSave();
        return;
      }

      if (!bookingId) throw new Error("Booking ID missing");

      // ================= CHECK-IN =================
      if (normalizedStatus === "confirmed") {
        const res = await fetch(`http://localhost:5122/api/Booking/check-in/${bookingId}`, {
          method: "POST",
        });

        if (!res.ok) throw new Error("Check-in failed");

        const data = await res.json();
        onStatusUpdate(data.status?.toLowerCase() || "checkedin");
        return;
      }

      // ================= CHECK-OUT =================
      if (normalizedStatus === "checkedin") {
        const res = await fetch("http://localhost:5122/api/Booking/check-out", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(checkoutPayload),
        });

        if (!res.ok) throw new Error("Checkout failed");

        const data = await res.json();
        console.log("Checkout API response:", data);

        onStatusUpdate(data.status?.toLowerCase() || "checkedout");

        // ------------------ Normalize invoice data ------------------
        const roomTotal = selectedRooms.reduce(
          (sum, r) => sum + (r.pricePerNight || 0) * nights,
          0
        );


        const mealTotal = data.mealPlanAmount * totalGuests * nights || 0;

        const addonTotal = selectedAddons.reduce(
          (sum, a) => (a.chargeType === "per_night" ? sum + a.price * nights : sum + a.price),
          0
        );

        const invoiceData = {
          booking: {
            bookingId: data.bookingId,
            bookingRef: data.bookingRef,           // ✅ keep backend bookingRef
            guestName: guest.firstName + " " + guest.lastName,
            checkin: data.actualCheckIn,
            checkout: data.actualCheckOut,
            roomNumbers: data.roomNumbers,
            totalNights: data.totalNights,
            roomTotal,
            mealTotal,
            addonTotal,
            totalAmount: data.totalAmount,
            subInvoiceNumber: data.subInvoiceNumber,
            invoiceNumber: data.invoiceNumber,
            advanceAmount: data.advanceAmount,
          },
          payments: [
            {
              method: paymentMethod || "",
              amount: paidAmount || 0,
              status: paymentType || "closed",
              paymentDate: new Date().toISOString(),
            },
          ],
          status: "checkedout",
        };

        console.log("Invoice data:", invoiceData);
        onCheckoutSuccess(invoiceData);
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
      className={`text-white ${className} ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {loading ? "Processing..." : text}
    </Button>
  );
}
