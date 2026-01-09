// app/admin/page.tsx
"use client";

import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { FaCalendarAlt, FaSearch } from "react-icons/fa";
import { IoIosWarning } from "react-icons/io";

type GuestRow = {
  bookingId: string;
  guestName: string;
  checkIn: string;
  checkOut: string | null;
  roomType: string;
  status: string;
  dueAmount: number;
};

export default function AdminDashboard() {
  // -----------------------
  // Dummy / Array Data
  // -----------------------
  const overview = {
    totalRooms: 130,
    occupiedRooms: 86,
    availableRooms: 30,
    roomsOutOfOrder: 4,
    todaysBookings: 12,
    todaysRevenue: 456000,
  };

  const revenueData = [
    { month: "JAN", revenue: 2200 },
    { month: "FEB", revenue: 2800 },
    { month: "MAR", revenue: 2300 },
    { month: "APR", revenue: 3300 },
    { month: "MAY", revenue: 4200 },
    { month: "JUN", revenue: 3800 },
    { month: "JUL", revenue: 3500 },
    { month: "AUG", revenue: 3348 },
    { month: "SEP", revenue: 3000 },
    { month: "OCT", revenue: 2600 },
    { month: "NOV", revenue: 3100 },
    { month: "DEC", revenue: 3900 },
  ];

  const roomsAvailability = [
    { name: "Occupied", value: 410, color: "#FF8A00" },
    { name: "Reserved", value: 120, color: "#3B82F6" },
    { name: "Available", value: 260, color: "#10B981" },
    { name: "Not Ready", value: 30, color: "#EF4444" },
  ];

  const bookingSource = [
    { name: "Website", value: 410 },
    { name: "Booking.com", value: 310 },
    { name: "Agoda", value: 210 },
    { name: "Walk-in", value: 110 },
    { name: "Travel Agent", value: 90 },
  ];

  const guests: GuestRow[] = [
    {
      bookingId: "#123",
      guestName: "Andrew Rasel",
      checkIn: "NOV 15, 12:32:04",
      checkOut: "-",
      roomType: "Family Room",
      status: "Check-In",
      dueAmount: 75,
    },
    {
      bookingId: "#124",
      guestName: "Michael Perera",
      checkIn: "NOV 16, 10:12:04",
      checkOut: "-",
      roomType: "Deluxe Room",
      status: "Check-In",
      dueAmount: 120,
    },
    {
      bookingId: "#125",
      guestName: "Nayana Silva",
      checkIn: "-",
      checkOut: null,
      roomType: "Family Room",
      status: "Pending Arrival",
      dueAmount: 75,
    },
    {
      bookingId: "#126",
      guestName: "Saman Kumara",
      checkIn: "NOV 12, 09:30:00",
      checkOut: "NOV 14, 10:00:00",
      roomType: "Standard",
      status: "Check-Out",
      dueAmount: 0,
    },
    {
      bookingId: "#127",
      guestName: "Kamal",
      checkIn: "NOV 15, 16:00:00",
      checkOut: "-",
      roomType: "Suite",
      status: "Check-In",
      dueAmount: 200,
    },
  ];

  const alerts = [
    { room: "207", message: "AC is not working.", time: "10:32 PM" },
    { room: "105", message: "TV not responding.", time: "10:30 PM" },
    { room: "310", message: "Water leakage reported.", time: "09:50 PM" },
  ];

  // -----------------------
  // UI state
  // -----------------------
  const [searchGuest, setSearchGuest] = useState("");
  const [timeRange, setTimeRange] = useState<"Today" | "Weekly" | "Monthly" | "Annually">("Annually");

  const filteredGuests = useMemo(
    () =>
      guests.filter((g) =>
        g.guestName.toLowerCase().includes(searchGuest.toLowerCase())
      ),
    [searchGuest]
  );

  const COLORS = roomsAvailability.map((r) => r.color);

  return (
    <div className="min-h-screen bg-gray-100 p-6 text-gray-500 border-gray-100">
      {/* Header / Top actions */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 px-3 py-2 rounded-full border bg-white">
            <FaCalendarAlt /> {timeRange}
          </button>
          <button className="px-3 py-2 rounded-full border bg-white">+ Reservation</button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        <StatCard title="Total Rooms" value={overview.totalRooms} color="blue" />
        <StatCard title="Occupied Rooms" value={overview.occupiedRooms} color="blue" />
        <StatCard title="Available Rooms" value={overview.availableRooms} color="green" />
        <StatCard title="Rooms Out of Order" value={overview.roomsOutOfOrder} color="red" />
        <StatCard title="Today's Bookings" value={overview.todaysBookings} color="orange" />
        <StatCard title="Today's Revenue" value={`LKR ${overview.todaysRevenue.toLocaleString()}`} color="purple" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (wide) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue Chart */}
          <div className="bg-white rounded-2xl p-6 shadow border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Revenue Chart</h2>

              <div className="flex items-center gap-2">
                <button
                  className={`px-3 py-1 rounded-full ${timeRange === "Monthly" ? "bg-black text-white" : "bg-gray-100"}`}
                  onClick={() => setTimeRange("Monthly")}
                >
                  Monthly
                </button>
                <button
                  className={`px-3 py-1 rounded-full ${timeRange === "Annually" ? "bg-black text-white" : "bg-gray-100"}`}
                  onClick={() => setTimeRange("Annually")}
                >
                  Annually
                </button>
                <button
                  className={`px-3 py-1 rounded-full ${timeRange === "Today" ? "bg-black text-white" : "bg-gray-100"}`}
                  onClick={() => setTimeRange("Today")}
                >
                  Custom
                </button>
              </div>
            </div>

            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#5B21B6" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Guests table */}
          <div className="bg-white rounded-2xl p-6 shadow border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Guests</h2>

              <div className="flex items-center gap-3">
                <div className="flex items-center bg-gray-100 px-3 py-2 rounded-lg">
                  <FaSearch />
                  <input
                    className="ml-2 bg-transparent outline-none text-sm"
                    placeholder="Search Guest Name"
                    onChange={(e) => setSearchGuest(e.target.value)}
                  />
                </div>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">+ New Guest</button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-gray-500">
                  <tr>
                    <th className="py-3 text-left">Booking ID</th>
                    <th className="py-3 text-left">Guest Name</th>
                    <th className="py-3 text-left">Check-In</th>
                    <th className="py-3 text-left">Check-Out</th>
                    <th className="py-3 text-left">Room Type</th>
                    <th className="py-3 text-left">Status</th>
                    <th className="py-3 text-left">Due Amount</th>
                    <th className="py-3 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGuests.map((g, i) => (
                    <tr key={i} className="border-b last:border-b-0">
                      <td className="py-3">{g.bookingId}</td>
                      <td>{g.guestName}</td>
                      <td>{g.checkIn}</td>
                      <td>{g.checkOut ?? "-"}</td>
                      <td>{g.roomType}</td>
                      <td>
                        <StatusBadge status={g.status} />
                      </td>
                      <td>${g.dueAmount}</td>
                      <td>
                        <button className="px-3 py-1 rounded text-sm bg-red-500 text-white">Check-Out</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (sidebar) */}
        <div className="space-y-6">
          {/* Rooms Availability donut */}
          <div className="bg-white rounded-2xl p-6 shadow border border-gray-100">
            <h3 className="text-lg font-semibold mb-3">Rooms Availability</h3>
            <div className="flex items-center gap-4">
              <div style={{ width: 140, height: 140 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roomsAvailability}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={40}
                      outerRadius={60}
                    >
                      {roomsAvailability.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex-1">
                {roomsAvailability.map((r, idx) => (
                  <div key={idx} className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ background: r.color }} />
                      <span className="text-sm">{r.name}</span>
                    </div>
                    <div className="text-sm text-gray-600">{r.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Booking Source */}
          <div className="bg-white rounded-2xl p-6 shadow border border-gray-100">
            <h3 className="text-lg font-semibold mb-3">Booking Source</h3>

            <div className="flex gap-4">
              <div style={{ width: 120, height: 120 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={bookingSource}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={50}
                      innerRadius={20}
                    >
                      {bookingSource.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={["#3B82F6", "#6366F1", "#60A5FA", "#93C5FD", "#BFDBFE"][index % 5]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex-1">
                {bookingSource.map((b, i) => (
                  <div key={i} className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ background: ["#3B82F6", "#6366F1", "#60A5FA", "#93C5FD", "#BFDBFE"][i % 5] }} />
                      <span className="text-sm">{b.name}</span>
                    </div>
                    <div className="text-sm text-gray-600">{b.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Alerts */}
          <div className="bg-white rounded-2xl p-6 shadow border">
            <h3 className="text-lg font-semibold mb-3">Alert</h3>
            <div className="space-y-4">
              {alerts.map((a, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="bg-red-500 text-white p-2 rounded-full">
                    <IoIosWarning size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium">{a.message}</div>
                    <div className="text-xs text-gray-500">{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 text-center text-sm text-gray-400">©2025 Novrith Technology</div>
    </div>
  );
}

/* ---------------------------
   Small Presentational Parts
   --------------------------- */

function StatCard({ title, value, color }: { title: string; value: number | string; color?: string }) {
  const colorClasses =
    color === "green"
      ? "text-green-600"
      : color === "red"
      ? "text-red-600"
      : color === "orange"
      ? "text-orange-600"
      : color === "purple"
      ? "text-purple-600"
      : "text-blue-600";

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <div className={`text-sm font-medium ${colorClasses}`}>{title}</div>
        <div className="bg-gray-100 rounded-full px-2 py-1 text-xs">Weekly</div>
      </div>
      <div className="mt-4">
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-gray-400 mt-1">3.5% Last Week</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    "Check-In": "bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs",
    "Check-Out": "bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs",
    "Pending Arrival": "bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs",
  };
  return <span className={map[status] ?? "bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs"}>{status}</span>;
}
