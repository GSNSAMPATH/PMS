"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/app/components/table";

import { FaEnvelope, FaDownload } from "react-icons/fa";
import html2pdf from "html2pdf.js";
import GuestPdfTemplate from "@/app/components/GuestPdfTemplate";
import SelectionDropdown from "@/app/components/SelectionButton";
import SendEmailModal from "@/app/components/SendEmailModal";

export default function GuestPage() {
  const [guests, setGuests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterBy, setFilterBy] = useState("name");
  const [selectedGuest, setSelectedGuest] = useState<any>(null);
  const pdfRef = useRef<HTMLDivElement>(null);
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailGuest, setEmailGuest] = useState<any>(null);


  useEffect(() => {
  fetch("http://localhost:5122/api/Booking/booking-guests")
    .then((res) => res.json())
    .then((data) => {
      const mapped = data.map((g: any) => {
        const names = g.name.split(" ");

        return {
          id: g.guestCode,
          firstName: names[0],
          lastName: names.slice(1).join(" "),
          idType: g.idType,
          idNumber: g.idNumber,
          email: g.email,
          phone: g.phone,
          gender: "-", // not provided by API
          country: g.country,
          address: g.address,
          bookingId: g.bookingId,
          bookingGuestId: g.bookingGuestId,
        };
      });

      setGuests(mapped);
      setLoading(false);
    });
}, []);


  /* ================= FILTER LOGIC ================= */
const filteredGuests = useMemo(() => {
  if (!search) return guests;
  return guests.filter((g) => {
    const value =
      filterBy === "email"
        ? g.email
        : filterBy === "id"
        ? g.idNumber
        : `${g.firstName} ${g.lastName}`;
    return value.toLowerCase().includes(search.toLowerCase());
  });
}, [search, filterBy, guests]);

  /* ================= ACTIONS ================= */
  const handleEmail = (email: string) => {
    window.location.href = `mailto:${email}`;
  };

const handleDownload = async (guest: any) => {
  setSelectedGuest(guest);

  // Wait until React finishes rendering GuestPdfTemplate
  await new Promise((resolve) => setTimeout(resolve, 300));

  if (!pdfRef.current) {
    alert("PDF not ready");
    return;
  }

  html2pdf()
    .set({
      filename: `Guest-${guest.id}.pdf`,
      margin: 10,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: "portrait",
      },
    })
    .from(pdfRef.current)
    .save();
};


  const clearSearch = () => {
    setSearch("");
    setFilterBy("name");
  };

  return (
    <div className="bg-gray-50 min-h-screen py-16 text-gray-500">

      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between mb-6 bg-white py-4 px-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-semibold text-gray-800">
          Guest Details
        </h2>

        <div className="flex items-center gap-3 z-10">
          <SelectionDropdown
            label="Filter By"
            items={[
              { label: "Name", value: "name" },
              { label: "Email", value: "email" },
              { label: "ID", value: "id" },
            ]}
            value={filterBy}
            onChange={setFilterBy}
          >
          </SelectionDropdown>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search"
            className="border border-gray-300 bg-gray-100 rounded-full px-4 py-2 text-[12px] w-64"
          />

          <button
            onClick={clearSearch}
            className="text-sm text-gray-600 font-semibold hover:underline"
          >
            Clear Search
          </button>
        </div>
      </div>

     {/* ================= TABLE ================= */}
<div className="p-6">

    <Table>
      {/* HEADER (FIXED) */}
      <TableHeader className="sticky top-0 bg-white z-1">
        <TableRow>
          <TableHead className="text-center w-20">ID</TableHead>
          <TableHead className="text-center w-30">First Name</TableHead>
          <TableHead className="text-center w-24">Last Name</TableHead>
          <TableHead className="text-center w-24">ID Type</TableHead>
          <TableHead className="text-center w-38">ID / Passport</TableHead>
          <TableHead className="text-center w-62">Email</TableHead>
          <TableHead className="text-center w-24">Phone</TableHead>
          <TableHead className="text-center w-20">Gender</TableHead>
          <TableHead>Country</TableHead>
          <TableHead className="text-center">Actions</TableHead>
        </TableRow>
      </TableHeader>
    </Table>

    {/* BODY (SCROLL ONLY HERE) */}
    <div className="max-h-[500px] overflow-y-auto hide-scrollbar">
      <Table>
        <TableBody>
          {filteredGuests.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={10}
                className="text-center py-10 text-gray-400"
              >
                No guests found
              </TableCell>
            </TableRow>
          )}

          {filteredGuests.map((g) => (
            <TableRow key={g.id}>
              <TableCell>{g.id}</TableCell>
              <TableCell>{g.firstName}</TableCell>
              <TableCell>{g.lastName}</TableCell>
              <TableCell>{g.idType}</TableCell>
              <TableCell>{g.idNumber}</TableCell>
              <TableCell>{g.email}</TableCell>
              <TableCell>{g.phone}</TableCell>
              <TableCell>{g.gender}</TableCell>
              <TableCell>{g.country}</TableCell>

              <TableCell className="text-center">
                <div className="flex justify-center gap-2">
                  <button
                      onClick={() => {
                            setEmailGuest(g);
                            setEmailOpen(true);
                          }}
                    className="p-2 border rounded-lg hover:bg-gray-100"
                  >
                    <FaEnvelope />
                  </button>

                  <button
                    onClick={() => handleDownload(g)}
                    className="p-2 border rounded-lg hover:bg-gray-100"
                  >
                    <FaDownload />
                  </button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
</div>
<SendEmailModal
  open={emailOpen}
  guest={emailGuest}
  onClose={() => {
    setEmailOpen(false);
    setEmailGuest(null);
  }}
/>


      <div style={{ position: "fixed", left: "-10000px", top: 0 }}>
        {selectedGuest && (
          <GuestPdfTemplate ref={pdfRef} guest={selectedGuest} />
        )}
      </div>
    </div>
  );
}
