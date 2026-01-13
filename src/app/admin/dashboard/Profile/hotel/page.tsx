"use client";

import { Button } from "@/app/components/button";
import { Input } from "@/app/components/input";
import { Label } from "@/app/components/label";
import { Building2, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";


export default function Hotel() {
  const [hotelId, setHotelId] = useState<number | null>(null);
  const token = Cookies.get("token");

  const [form, setForm] = useState({
    hotelName: "",
    address: "",
    phone: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);

  // 🔹 Load hotel data
  useEffect(() => {
    fetch("http://localhost:5122/api/hotel")
      .then((res) => res.json())
      .then((data) => {
        const hotel = data[0];

        console.log("GET RESPONSE →", hotel);

        // Correct ID from your API
        setHotelId(hotel.hotelId);

        setForm({
          hotelName: hotel.name,
          address: hotel.address,
          phone: hotel.phone,
          email: hotel.email,
        });
      })
      .catch((err) => console.error("Fetch error:", err))
      .finally(() => setLoading(false));
  }, []);

  // 🔹 Update field values
  const updateField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // 🔹 Save / Update API Call
  const handleUpdate = async () => {
    if (!hotelId) {
      alert("❌ Hotel ID not found.");
      return;
    }

    const payload = {
      hotelId: hotelId,
      name: form.hotelName,
      address: form.address,
      phone: form.phone,
      email: form.email,
    };

    try {
      const res = await fetch(
        `http://localhost:5122/api/Hotel/${hotelId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error("Update failed");

      alert("Updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Error updating hotel");
    }
  };

  const handleReset = () => {
  setForm({
    hotelName: "",
    address: "",
    phone: "",
    email: "",
  });
};




  if (loading) return <p>Loading...</p>;


  return (
    <div className="bg-gray-50 min-h-screen text-gray-800 py-16">
      <div className="flex flex-row items-center justify-between  bg-white py-4 px-8 ">
        <h2 className="text-xl font-semibold">Hotel Profile</h2>
      </div>
   <div className="p-6">
     <section className="rounded-xl p-8 bg-white">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Hotel Name */}
        <div>
          <Label className="flex items-center gap-2 mb-1">
            <Building2 size={18} /> Hotel Name
          </Label>
          <Input
          value={form.hotelName}
          onChange={(e) => updateField("hotelName", e.target.value)} 
          placeholder="Enter your hotel name" />
        </div>

        {/* Address */}
        <div>
          <Label className="flex items-center gap-2 mb-1">
            <MapPin size={18} /> Address
          </Label>
          <Input 
          value={form.address}
          onChange={(e) => updateField("address", e.target.value)}
          placeholder="Enter your address" />
        </div>

        {/* Phone Number */}
        <div>
          <Label className="flex items-center gap-2 mb-1">
            <Phone size={18} /> Phone Number
          </Label>
          <Input  
          value={form.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          placeholder="Enter your phone number" />
        </div>

        {/* Email */}
        <div>
          <Label className="flex items-center gap-2 mb-1">
            <Mail size={18} /> Email Address
          </Label>
          <Input 
          value={form.email} 
          onChange={(e) => updateField("email", e.target.value)}
          placeholder="Enter your email address" />
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-4 mt-8">
        <Button variant="borderBlue" size="md" onClick={handleReset} className="bg-gray-100 ">Reset</Button>
        <Button size="md" onClick={handleUpdate} className="bg-gray-800">Save</Button>
      </div>
      </section>
    </div>
    </div>
  );
}
