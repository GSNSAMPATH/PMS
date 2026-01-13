"use client";

import SelectionDropdown from "@/app/components/SelectionButton";
import { ReactNode, useEffect, useState } from "react";
import { FaSearch , FaBook, FaRestroom, FaBed } from "react-icons/fa";
import { FaRightFromBracket } from "react-icons/fa6";
import { IoIosWarning } from "react-icons/io";

type GuestBooking = {
  bookingRef: ReactNode;
  dueAmount: ReactNode;
  bookingId: ReactNode;
  id: number;
  guestName: string;
  phone: string;
  email: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  status: string;
  adults: number;
  children: number;
  nights: number;
  total: number;
};


export default function FrontOfficeDashboard() {

  const [selectedtype, setSelectedtype] = useState<string>("");
  const [searchBooking, setSearchBooking] = useState("");
  const [bookings, setBookings] = useState<GuestBooking[]>([]);
  const [loading, setLoading] = useState(true);


    useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await fetch(
          "http://localhost:5122/api/Booking/guest-management?month=1&year=2026&status=CheckedIn"
        );

        if (!res.ok) throw new Error("Failed to fetch bookings");

        const data = await res.json();
        setBookings(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  /* ---------------- SEARCH ---------------- */
  const filteredBookings = bookings.filter((b) =>
    b.guestName.toLowerCase().includes(searchBooking.toLowerCase())
  );



  const roomClean = [
    { room: "#123", status: "Allocated", task: "Clean", assignee: "Andrew" },
    { room: "#207", status: "Not Allocated", task: "Dirty", assignee: "John" },
    { room: "#101", status: "Allocated", task: "Clean", assignee: "Andrew" },
  ];

  const alerts = [
    { message: "Room 207: AC is not working.", time: "10:32 PM" },
    { message: "Room 105: TV Issue.", time: "10:30 PM" },
    { message: "Room 310: Water leakage.", time: "09:50 PM" },
  ];


  return (
    <div className="p-6 bg-gray-100 min-h-screen pt-20 text-gray-600">
      {/* ---------------------------------------------------- */}
      {/* TOP OVERVIEW CARDS */}
      {/* ---------------------------------------------------- */}
      <div className="flex flex-row w-full overflow-x-auto gap-4 ">
      <div className="shadow flex flex-col border border-gray-100 w-full">
        <div className="flex flex-col bg-white rounded-2xl mb-6">
          <div className="flex flex-row justify-between mt-4 items-center px-6">
          <h1 className="text-[16px] font-semibold font-[inter]">Overview</h1>
          <SelectionDropdown
            label="This Month"
            value= {selectedtype}
            items={[
              { label: "This Month", value: "thisMonth" },
              { label: "Last Month", value: "lastMonth" },
            ]}
            onChange={(value) => setSelectedtype(value)}
            />
          </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6  p-6">
        {/* New Bookings */}
        <div className="bg-gray-100 rounded-2xl  shadow flex flex-col border border-gray-200 px-6 py-4">
          <p className="flex flex-row font-bold text-gray-600 justify-between  p-1  text-[14px] rounded-xl text-lg mb-2">New Bookings <span className="text-sm text-blue-600 bg-blue-200 rounded rounded-full p-2 "><FaBook/> </span></p>
        <div className="">
          <h2 className="text-3xl font-bold ">130  <span className="text-sm text-gray-500 mt-2">3.5%</span></h2>
          <div className="flex flex-row justify-between gap-1 items-center">
           
          <span className="text-sm text-gray-500 mt-2 ">Total in Last Week</span>
          </div>
        </div>
        </div>

        {/* Check In */}
        <div className="bg-gray-100 rounded-2xl  shadow flex flex-col border border-gray-200 px-6 py-4">
          <p className="flex flex-row font-bold text-gray-600 justify-between  p-1  text-[14px] rounded-xl text-lg mb-2">Check In<span className="text-sm text-green-600 bg-green-200 rounded rounded-full p-2 "><FaRightFromBracket/> </span></p>
        <div className="">
          <h2 className="text-3xl font-bold ">130  <span className="text-sm text-gray-500 mt-2">3.5%</span></h2>
          <div className="flex flex-row justify-between gap-1 items-center">
           
          <span className="text-sm text-gray-500 mt-2 ">Total in Last Week</span>
          </div>
        </div>
        </div>

        {/* Check Out */}
        <div className="bg-gray-100 rounded-2xl  shadow flex flex-col border border-gray-200 px-6 py-4">
          <p className="flex flex-row font-bold text-gray-600 justify-between  p-1  text-[14px] rounded-xl text-lg mb-2">Check Out<span className="text-sm text-red-600 bg-red-200 rounded rounded-full p-2 "><FaRightFromBracket/> </span></p>
        <div className="">
          <h2 className="text-3xl font-bold ">130  <span className="text-sm text-gray-500 mt-2">3.5%</span></h2>
          <div className="flex flex-row justify-between gap-1 items-center">
           
          <span className="text-sm text-gray-500 mt-2 ">Total in Last Week</span>
          </div>
        </div>
        </div>

        {/* Rooms Available */}
        <div className="bg-gray-100 rounded-2xl  shadow flex flex-col border border-gray-200 px-6 py-4">
          <p className="flex flex-row font-bold text-gray-600 justify-between  p-1  text-[14px] rounded-xl text-lg mb-2">Rooms Available<span className="text-sm text-orange-600 bg-orange-200 rounded rounded-full p-2 "><FaBed/> </span></p>
        <div className="">
          <h2 className="text-3xl font-bold ">130  <span className="text-sm text-gray-500 mt-2">3.5%</span></h2>
          <div className="flex flex-row justify-between gap-1 items-center">
           
          <span className="text-sm text-gray-500 mt-2 ">Total in Last Week</span>
          </div>
        </div>
        </div>
      </div>
      </div>
  

    

    <div className="flex flex-col">
  <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">

    {/* Header */}
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-lg font-semibold">Guest List</h2>

      <div className="flex items-center gap-4">
        <div className="flex items-center bg-gray-100 px-4 py-2 rounded-full">
          <FaSearch className="text-gray-500 text-sm" />
          <input
            type="text"
            placeholder="Search Guest Name"
            className="ml-2 bg-transparent outline-none text-sm"
            onChange={(e) => setSearchBooking(e.target.value)}
          />
        </div>

        <a
          href="/frontdesk/reservations"
          className="bg-black text-white px-4 py-2 rounded-full text-sm font-semibold"
        >
          + New Guest
        </a>
      </div>
    </div>

    {/* Table */}
    <div className="max-h-[38vh] overflow-y-auto hide-scrollbar">
      <table className="w-full border-separate border-spacing-y-2 text-sm">

        {/* Sticky header */}
        <thead className="sticky top-0 bg-white z-10  rounded-xl">
          <tr className="text-gray-500 bg-gray-100 text-xs">
            <th className="text-left px-4 py-2">Booking ID</th>
            <th className="text-left px-4 py-2">Guest Name</th>
            <th className="text-left px-4 py-2">Check-In</th>
            <th className="text-left px-4 py-2">Check-Out</th>
            <th className="text-left px-4 py-2">Room Type</th>
            <th className="text-left px-4 py-2">Status</th>
            <th className="text-left px-4 py-2">Due Amount</th>
            <th className="text-left px-4 py-2">Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredBookings.map((b, index) => (
            <tr
              key={index}
              className="bg-gray-50 rounded-xl"
            >
              <td className="px-4 py-3 rounded-l-xl font-medium">
                {b.bookingRef}
              </td>
              <td className="px-4 py-3">{b.guestName}</td>
              <td className="px-4 py-3">{b.checkIn}</td>
              <td className="px-4 py-3">{b.checkOut || "-"}</td>
              <td className="px-4 py-3">{b.roomType}</td>
              <td className="px-4 py-3"><p className="bg-green-200 p-1 px-2.5 text-[12px] text-green-500 rounded-full">checkIn</p></td>
              <td className="px-4 py-3 font-medium">Rs.{b.total}</td>
              <td className="px-4 py-3 rounded-r-xl">
                <button className="bg-red-100 text-red-600 px-3 py-1 rounded-md text-xs font-semibold">
                  Check-Out
                </button>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>

  </div>
</div>
</div>


        
        <div className="space-y-8 w-100">
          {/* ROOMS CLEAN */}
          <div className="bg-white rounded-2xl shadow border border-gray-100 p-6">
            <h2 className="text-lg font-semibold mb-4">Rooms Clean</h2>

            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-gray-500 border-b">
                  <th className="py-2">Room</th>
                  <th>Status</th>
                  <th>Task</th>
                  <th>Assignee</th>
                </tr>
              </thead>

              <tbody>
                {roomClean.map((r, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-2">{r.room}</td>
                    <td>{r.status}</td>
                    <td>
                      <span
                        className={`px-3 py-1 rounded-full text-white text-xs ${
                          r.task === "Clean"
                            ? "bg-green-600"
                            : "bg-yellow-600"
                        }`}
                      >
                        {r.task}
                      </span>
                    </td>
                    <td>{r.assignee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ALERTS */}
          <div className="bg-white rounded-2xl shadow border border-gray-100 p-6 h-fit">
            <h2 className="text-lg font-semibold mb-4">Alert</h2>

            <div className="space-y-4">
              {alerts.map((a, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="bg-red-500 text-white p-2 rounded-full">
                    <IoIosWarning size={20} />
                  </div>

                  <div className="flex-1">
                    <p className="font-medium text-gray-700">
                      {a.message}
                    </p>
                    <p className="text-xs text-gray-500">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>

  );
}
