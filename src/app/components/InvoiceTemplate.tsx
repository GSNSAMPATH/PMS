interface InvoiceTemplateProps {
  booking: {
    bookingRef: string;
    guestName: string;
    checkin: string;
    checkout: string;
    advanceAmount?: number;
    roomTotal?: number;
    mealTotal?: number;
    addonTotal?: number;
    totalAmount?: number;
    invoiceNumber?: string;
    subInvoiceNumber?: string;
    roomNumbers?: string;
    totalNights?: number;
  };
  payments: Array<{
    method: string;
    amount?: number;
    status: string;
    paymentDate?: string;
  }>;
}

export default function InvoiceTemplate({ booking, payments }: InvoiceTemplateProps) {

  const formatDate = (d?: string) =>
    d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";

  const money = (v?: number) => (v ?? 0).toLocaleString();   // 🔥 CRASH PROOF

  const paidAmount = payments.reduce((sum, p) => {
  if (p.status?.toLowerCase() !== "cancelled") {
    return sum + (p.amount ?? 0);
  }
  return sum;
}, 0);

const newpaidamount = booking.advanceAmount !== undefined ? booking.advanceAmount + paidAmount : paidAmount;

const balance = booking.totalAmount !== undefined ? booking.totalAmount - newpaidamount : 0;

  return (
    <div className="w-[800px] bg-white text-black p-10 font-sans">

      {/* HEADER */}
      <div className="flex justify-between items-start border-b border-gray-300 pb-6 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-wide">HOTEL & SPA</h1>
          <p className="text-gray-600 text-sm mt-1">A Spot of Paradise</p>
        </div>

        <div className="text-right">
          <p className="text-xl font-semibold">INVOICE</p>
          <p className="text-sm text-gray-600">
            {booking.invoiceNumber || booking.subInvoiceNumber}
          </p>
          <p className="text-sm mt-1">
            Date: {formatDate(booking.checkout)}
          </p>
        </div>
      </div>

      {/* BILLING */}
      <div className="flex justify-between mb-8">
        <div>
          <p className="font-semibold mb-1">Bill To</p>
          <p>{booking.guestName}</p>
          <p className="text-sm text-gray-600">Room {booking.roomNumbers}</p>
          <p className="text-sm text-gray-600">
            Stay: {formatDate(booking.checkin)} – {formatDate(booking.checkout)}
          </p>
        </div>

        <div className="text-sm">
          <p><b>Booking Ref : </b> {booking.bookingRef}</p>
          <p><b>Sub Invoice : </b>{booking.subInvoiceNumber}</p>
          <p><b>Nights : </b> {booking.totalNights}</p>
        </div>
      </div>

      {/* ITEMS */}
      <table className="w-full border border-gray-300 text-sm">
        <thead className="bg-gray-100 text-gray-800">
          <tr>
            <th className="border p-2 text-left">No</th>
            <th className="border p-2 text-left">Service</th>
            <th className="border p-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border p-2">01</td>
            <td className="border p-2">Room Charges</td>
            <td className="border p-2 text-right">{money(booking.roomTotal)}</td>
          </tr>

          {(booking.mealTotal ?? 0) > 0 && (
            <tr>
              <td className="border p-2">02</td>
              <td className="border p-2">Meals</td>
              <td className="border p-2 text-right">{money(booking.mealTotal)}</td>
            </tr>
          )}

          {(booking.addonTotal ?? 0) > 0 && (
            <tr>
              <td className="border p-2">03</td>
              <td className="border p-2">Add-ons</td>
              <td className="border p-2 text-right">{money(booking.addonTotal)}</td>
            </tr>
          )}
          {(booking.totalAmount ?? 0) > 0 && (
            <tr className="text-gray-800 font-semibold">
              <td className="border p-2">04</td>
              <td className="border p-2">Total</td>
              <td className="border p-2 text-right">{money(booking.totalAmount)}</td>
            </tr>         
          )}
        </tbody>
      </table>

      {/* TOTALS */}
      <div className="flex justify-end mt-6">
        <div className="w-64 text-sm">

          <div className="flex justify-between py-1">
            <span className="text-gray-600">Subtotal</span>
            <span>{money(booking.totalAmount)}</span>
          </div>

          {/* Advance */}
          <div className={`flex justify-between py-1 ${booking.advanceAmount === 0 || !booking.advanceAmount ? "hidden" : ""}`}>
            <span className="text-gray-600">Advance</span>
            <span>{money(booking.advanceAmount)}</span>
          </div>

          <div className="flex justify-between py-1">
            <span className="text-gray-600">Paid</span>
            <span>{money(paidAmount)}</span>
          </div>

          <div className="flex justify-between py-1 font-semibold border-t border-gray-400 mt-2 pt-2 text-lg">
            <span>Total</span>
            <span>{money(balance)}</span>
          </div>

        </div>
      </div>


      {/* PAYMENTS */}
      <div className="mt-8">
        <p className="font-semibold mb-2">Payment Info</p>
        {payments.map((p, i) => (
          <p key={i} className="text-sm text-gray-700">
            {(p.method || "").toUpperCase()} — {money(p.amount)} ({p.status})
          </p>
        ))}
      </div>

      {/* FOOTER */}
      <div className="mt-10 pt-6 border-t border-gray-300 text-center text-sm text-gray-600">
        Thank you for staying with us
      </div>

    </div>
  );
}
