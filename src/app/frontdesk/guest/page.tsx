"use client";

import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";


const sampleGuests = [
  {
    id: 1,
    guestName: "Mr. Sumal Nadeera",
    phone: "076 584 0515",
    email: "sumal@gmail.com",
    roomNumber: "001",
    roomType: "Standard Room",
    checkIn: "2025-12-02",
    checkOut: "2025-12-05",
    status: "Confirmed",
    adults: 2,
    children: 1,
    nights: 3,
    total: 22500,
  },
  {
    id: 2,
    guestName: "Ms. Kaweesha Perera",
    phone: "071 223 8899",
    email: "kaweesha@gmail.com",
    roomNumber: "201",
    roomType: "Deluxe Room",
    checkIn: "2025-12-01",
    checkOut: "2025-12-07",
    status: "Checked In",
    adults: 2,
    children: 0,
    nights: 6,
    total: 72000,
  },
  {
    id: 3,
    guestName: "Mr. Nimal Fernando",
    phone: "077 998 3322",
    email: "nimal@gmail.com",
    roomNumber: "002",
    roomType: "Deluxe Room",
    checkIn: "2025-11-28",
    checkOut: "2025-12-02",
    status: "Checked Out",
    adults: 1,
    children: 0,
    nights: 4,
    total: 48000,
  },
];


export default function GuestReservationPage() {
  const [guests, setGuests] = useState(sampleGuests);
  const [selectedGuest, setSelectedGuest] = useState<any | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (guests.length > 0) setSelectedGuest(guests[0]);
  }, [guests]);

  const filteredGuests = guests.filter((g) => {
    const text = search.toLowerCase();
    return (
      g.guestName.toLowerCase().includes(text) ||
      g.roomNumber.includes(text) ||
      g.status.toLowerCase().includes(text)
    );
  });

  const statusColor = (status: string) => {
    if (status === "Checked In") return "bg-green-100 text-green-700";
    if (status === "Checked Out") return "bg-gray-200 text-gray-600";
    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <div className="bg-gray-50 min-h-screen py-16 text-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between bg-white px-8 py-4">
        <h2 className="text-xl font-semibold">Reservations</h2>

        <div className="hidden md:flex items-center bg-gray-100 px-3 py-1 rounded-full w-96">
          <FaSearch className="text-gray-700" />
          <input
            placeholder="Search guest, room, or status..."
            className="bg-transparent outline-none text-sm ml-2 w-full"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="p-6">
        <section className="bg-white rounded-xl p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* LEFT LIST */}
            <div className="lg:col-span-2 space-y-4">
              {filteredGuests.map((g) => (
                <div
                  key={g.id}
                  onClick={() => setSelectedGuest(g)}
                  className="cursor-pointer border rounded-2xl p-4 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">{g.guestName}</h3>
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-medium ${statusColor(
                        g.status
                      )}`}
                    >
                      {g.status}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600 mt-2 grid grid-cols-2 gap-2">
                    <span>
                      <strong>Room:</strong> {g.roomNumber}
                    </span>
                    <span>
                      <strong>Type:</strong> {g.roomType}
                    </span>
                    <span>
                      <strong>Check-in:</strong> {g.checkIn}
                    </span>
                    <span>
                      <strong>Check-out:</strong> {g.checkOut}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT DETAILS */}
            <div className="hidden lg:block border rounded-2xl p-6 h-fit">
              {selectedGuest ? (
                <>
                  <h3 className="text-xl font-semibold">
                    {selectedGuest.guestName}
                  </h3>

                  <span
                    className={`inline-block mt-2 text-xs px-3 py-1 rounded-full font-medium ${statusColor(
                      selectedGuest.status
                    )}`}
                  >
                    {selectedGuest.status}
                  </span>

                  <div className="mt-4 space-y-2 text-sm text-gray-700">
                    <p>
                      <strong>Email:</strong> {selectedGuest.email}
                    </p>
                    <p>
                      <strong>Phone:</strong> {selectedGuest.phone}
                    </p>
                    <p>
                      <strong>Room:</strong> {selectedGuest.roomNumber} (
                      {selectedGuest.roomType})
                    </p>
                    <p>
                      <strong>Stay:</strong>{" "}
                      {selectedGuest.checkIn} → {selectedGuest.checkOut}
                    </p>
                    <p>
                      <strong>Guests:</strong>{" "}
                      {selectedGuest.adults} Adults /{" "}
                      {selectedGuest.children} Kids
                    </p>
                    <p>
                      <strong>Nights:</strong> {selectedGuest.nights}
                    </p>
                    <p className="font-semibold text-lg mt-3">
                      Total: Rs {selectedGuest.total}
                    </p>
                  </div>

                  <div className="flex gap-2 mt-6">
                    <button className="px-4 py-1 text-sm rounded-md border">
                      View
                    </button>
                    <button className="px-4 py-1 text-sm rounded-md bg-blue-600 text-white">
                      Edit
                    </button>
                    {selectedGuest.status === "Confirmed" && (
                      <button className="px-4 py-1 text-sm rounded-md bg-green-600 text-white">
                        Check In
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500">
                  Select a reservation
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
