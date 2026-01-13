"use client";

import React, { useEffect, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

/* ---------------- TYPES ---------------- */
type BookingStatus =
  | "confirmed"
  | "arrived"
  | "checkedout"
  | "new"
  | "checkedin";

type Booking = {
  booking_ref: string;
  roomNumber: string;
  start: string;
  end: string;
  label: string;
  status: BookingStatus;
};

type Room = {
  number: string;
  type: string;
  status: string;
};


/* ---------------- DATE HELPERS ---------------- */
const startOfMonth = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), 1);
const endOfMonth = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth() + 1, 0);

const eachDayOfMonth = (d: Date) => {
  const days: Date[] = [];
  const cur = new Date(startOfMonth(d));
  const end = endOfMonth(d);
  while (cur <= end) {
    days.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
};

const iso = (d: Date) => d.toISOString().split("T")[0];

/* ---------------- STYLES ---------------- */
const bookingColor = (s: BookingStatus) => {
  if (s === "confirmed") return "bg-sky-400/60 border-sky-500";
  if (s === "arrived" || s === "checkedin") return "bg-green-400/60 border-green-500";
  if (s === "checkedout") return "bg-red-400/60 border-red-500";
  return "bg-orange-400";
};

const statusBar = (s: string) => {
  if (s === "Ready") return "bg-green-500";
  if (s === "Clean Up") return "bg-orange-400";
  return "bg-red-500";
};

const months = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const years = Array.from({ length: 50 }, (_, i) => 2010 + i);

/* ---------------- VISUAL GAP ---------------- */
const GAP_PX = 2; // visual separation

/* ---------------- COMPONENT ---------------- */
export default function BookingCalendar() {
  const [current, setCurrent] = useState(() => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
});

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  const days = eachDayOfMonth(current);
  const totalDays = days.length;

  /* -------- FETCH CALENDAR API -------- */
  useEffect(() => {
    const fetchCalendar = async () => {
      const month = current.getMonth() + 1;
      const year = current.getFullYear();

      try {
        const res = await fetch(
          `http://localhost:5122/api/Booking/calendar?month=${month}&year=${year}`
        );
        const data = await res.json();

        const mapped: Booking[] = data.map((b: any) => ({
          roomNumber: b.roomNumber,
          start: b.checking,
          end: b.checkout,
          label: b.booking_ref,
          status: b.status,
        }));

        setBookings(mapped);
      } catch (err) {
        console.error("Calendar API error", err);
      }
    };

    fetchCalendar();
  }, [current]);

  useEffect(() => {
  const fetchRooms = async () => {
    try {
      const res = await fetch("http://localhost:5122/api/Rooms");
      const data = await res.json();

      const mapped: Room[] = data.map((r: any) => ({
        number: r.roomNumber,                 // "001"
        type: r.roomTypeName,                 // "Standard Room"
        status:
          r.status === "Available"
            ? "Ready"
            : r.status === "Occupied"
            ? "Dirty"
            : "Clean Up",
      }));

      setRooms(mapped);
    } catch (err) {
      console.error("Rooms API error", err);
    }
  };

  fetchRooms();
}, []);


  return (
    <section className="bg-gray-100 min-h-screen py-16">
      <div className="flex flex-row items-center bg-white py-2.5 px-8 text-gray-600">
        <h2 className="text-xl font-semibold flex flex-1">Reservation Calendar</h2>
                {/* ---------- HEADER ---------- */}
        <div className="flex items-center justify-between px-4 py-3 border-indigo-500 bg-white w-full flex-4">
          <button onClick={() =>
            setCurrent(new Date(current.getFullYear(), current.getMonth() - 1, 1))
          }><FaChevronLeft/></button>

          <div className="flex gap-3 text-[14px] font-semibold">
            <select
              value={current.getMonth()}
              onChange={(e) =>
                setCurrent(new Date(current.getFullYear(), +e.target.value, 1))
              }
            >
              {months.map((m, i) => (
                <option key={m} value={i}>{m}</option>
              ))}
            </select>

            <select
              value={current.getFullYear()}
              onChange={(e) =>
                setCurrent(new Date(+e.target.value, current.getMonth(), 1))
              }
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <button onClick={() =>
            setCurrent(new Date(current.getFullYear(), current.getMonth() + 1, 1))
          }><FaChevronRight/></button>
        </div>
      </div>
      <div className=" text-gray-800 p-6">
        <div className=" pb-10 space-y-1 ">



        {/* ---------- GRID HEADER ---------- */}
        <div className="grid bg-white py-2 text-sm rounded-xl "
          style={{ gridTemplateColumns: "80px 115px 110px 1fr" }}>
  
          <div className="col-span-31 text-center py-2 font-medium ">
            {current.toLocaleString("default", { month: "long" })}
          </div>
        </div>
        <div className="grid text-sm bg-white rounded-xl py-2 text-right "
          style={{ gridTemplateColumns: "80px 115px 110px 1fr" }}>
          <div className="p-2 font-semibold border-r border-gray-300">Room No</div>
          <div className="p-2 font-semibold border-r border-gray-300">Type</div>
          <div className="p-2 font-semibold border-r border-gray-300">Status</div>
      <div className="grid grid-cols-31 text-center text-xs">
        {days.map((d) => {
          const isWeekend = d.getDay() === 0 || d.getDay() === 6;

          return (
            <div
              key={iso(d)}
              className={`py-2 border-l border-gray-200 ${
                isWeekend ? "text-red-500 font-semibold" : "text-gray-700"
              }`}
            >
              {String(d.getDate()).padStart(2, "0")}
            </div>
          );
        })}
      </div>
 
          </div>
        

        {/* ---------- ROOMS ---------- */}
        {rooms.map((room) => (
          <div key={room.number}
            className="relative grid border-b bg-white rounded-xl text-gray-200"
            style={{ gridTemplateColumns: "80px 110px 115px 1fr" }}>

            <div className="p-2 text-gray-500 border-r border-gray-300">{room.number}</div>
            <div className="p-2 text-gray-500 ">{room.type}</div>

            <div className="flex items-center gap-2 text-gray-500 border-r border-gray-300">
              <span className={`w-2 h-10 rounded-full ${statusBar(room.status)}`} />
              {room.status}
            </div>

            {/* ---------- CALENDAR CELLS ---------- */}
            <div className="relative grid grid-cols-31 h-full text-gray-200">
              {days.map((d) => (
                <div key={iso(d)} className="border-l" />
              ))}

              {/* ---------- BOOKINGS ---------- */}
           {bookings
            .filter((b) => b.roomNumber === room.number)
            .map((b, i) => {
              const ms = startOfMonth(current);
              const me = endOfMonth(current);

              const start = new Date(b.start);
              const end = new Date(b.end);

              if (end < ms || start > me) return null;

              const clampedStart = start < ms ? ms : start;
              const clampedEnd = end > me ? me : end;

              const startDay =
                (clampedStart.getTime() - ms.getTime()) / 86400000 +
                (start < ms ? 0 : 0.5 - 0.3); // 👈 no centering if started before month

              const endDay =
                (clampedEnd.getTime() - ms.getTime()) / 86400000 +
                (end > me ? 1 : 0.5 - 0.2); // 👈 full width if ends after month


                  const leftPct = (startDay / totalDays) * 100;
                  const widthPct = ((endDay - startDay) / totalDays) * 100;

                  const startsBeforeMonth = start < ms;
              const endsAfterMonth = end > me;
              const endsInsideMonth = !endsAfterMonth;


              return (
                <div
                  key={i}
                  className={`absolute top-2 h-[45px] text-black border border-l-7 border-gray-200 text-xs px-2 flex items-center ${bookingColor(
                    b.status
                  )}`}
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    borderRadius: startsBeforeMonth && endsInsideMonth
                      ? "0 8px 8px 0"
                      : "8px",
                  }}
                  >
                     {!startsBeforeMonth && <span>{b.label}</span>}
                    
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}
