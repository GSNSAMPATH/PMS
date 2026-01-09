"use client";

import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { FaEdit, FaTrash } from "react-icons/fa";
import { BiBed, BiCategory } from "react-icons/bi";
import { MdDescription } from "react-icons/md";
import { RiMoneyDollarCircleFill } from "react-icons/ri";
import { FaUsers } from "react-icons/fa";
import { FaChild } from "react-icons/fa6";
import { TbRulerMeasure } from "react-icons/tb";
import { Label } from "@/app/components/label";
import { Input } from "@/app/components/input";
import { Button } from "@/app/components/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/app/components/table";
import AlertBox from "@/app/components/alert-box";
import { Bed } from "lucide-react";

export default function RoomPage() {
  const token = Cookies.get("token");
  const [rooms, setRooms] = useState([]);

  const [roomId, setRoomId] = useState(null);
  const [roomTypeCode, setRoomTypeCode] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    basePrice: "",
    maxAdults: "",
    maxChildren: "",
    size: "",
    bedType: "",
  });

  // Fetch Existing Data
  useEffect(() => {
    fetch("http://localhost:5122/api/RoomTypes")
      .then((res) => res.json())
      .then((data) => setRooms(data))
      .catch((err) => console.error(err));
      console.log(rooms);
  }, []);

  const [alertBox, setAlertBox] = useState({
  show: false,
  type: "success" as "success" | "error" | "warning" | "info",
  message: "",
});

// Helper function
const showAlert = (type: any, message: string) => {
  setAlertBox({ show: true, type, message });
};

  // Update field
  const updateField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Save room
  const handleSave = async () => {
    if (!roomId) {
        try {
        const res = await fetch("http://localhost:5122/api/RoomTypes", {
            method: "POST",
            headers: { "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(form),
        });

        if (!res.ok) throw new Error("Failed to save");

        showAlert("success", "Room type added successfully!");

        // Refresh table
        const updated = await fetch("http://localhost:5122/api/RoomTypes").then((res) => res.json());
        setRooms(updated);

        handleReset();
        } catch (err) {
        console.error(err);
        showAlert("error", "Error adding room type");
        }
    }
    else {
        try {
            const res = await fetch(`http://localhost:5122/api/RoomTypes/${roomId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    roomTypeId: roomId,
                    roomTypeCode: roomTypeCode,
                    name: form.name,
                    description: form.description,
                    basePrice: form.basePrice,
                    maxAdults: form.maxAdults,
                    maxChildren: form.maxChildren,
                    size: form.size,
                    bedType: form.bedType,
                    rooms: []
                }),
            });

            if (!res.ok) {
                throw new Error("Failed to update");
            }

            showAlert("success", "Room type updated successfully!");
            // Refresh table
            const updated = await fetch("http://localhost:5122/api/RoomTypes").then((res) => res.json());
            setRooms(updated);
            handleReset();
        } catch (err) {
        console.error(err);
        showAlert("error", "Error updating room type");
        }
    }
  };

  // Reset form
  const handleReset = () => {

    setRoomTypeCode(null);
    setRoomId(null);
    setForm({
      name: "",
      description: "",
      basePrice: "",
      maxAdults: "",
      maxChildren: "",
      size: "",
      bedType: "",
    });
  };

    function handleEdit(room: any): void {
      // Set the form fields with the room data
      setRoomId(room.roomTypeId);
      setRoomTypeCode(room.roomTypeCode);
      console.log(roomId);
      setForm({
        name: room.name,
        description: room.description,
        basePrice: room.basePrice,
        maxAdults: room.maxAdults,
        maxChildren: room.maxChildren,
        size: room.size,
        bedType: room.bedType
      });
    }

  return (
    <><AlertBox
      type={alertBox.type}
      message={alertBox.message}
      show={alertBox.show}
      onClose={() => setAlertBox({ ...alertBox, show: false })} />
      
      <div className="bg-gray-50 min-h-screen text-gray-800 py-16">

      <div className="flex flex-row items-center justify-between  bg-white py-4 px-8 ">
        <h2 className="text-xl font-semibold ">Add Room Type</h2>
      </div>
      <div className="p-6">
        {/* =============================== */}
        {/*        ADD ROOM FORM            */}
        {/* =============================== */}
        <section className="rounded-xl p-8 bg-white">


          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

            {/* Room Name */}
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <BiCategory size={18} /> Room Type Name
              </Label>
              <Input
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Enter room type" />
            </div>

            {/* Description */}
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <MdDescription size={18} /> Description
              </Label>
              <Input
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Enter description" />
            </div>

            {/* Base Price */}
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <RiMoneyDollarCircleFill size={18} /> Base Price
              </Label>
              <Input
                value={form.basePrice}
                onChange={(e) => updateField("basePrice", e.target.value)}
                placeholder="Enter base price" />
            </div>

            {/* Max Adults */}
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <FaUsers size={18} /> Max Adults
              </Label>
              <Input
                value={form.maxAdults}
                onChange={(e) => updateField("maxAdults", e.target.value)}
                placeholder="Enter max adults" />
            </div>

            {/* Max Children */}
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <FaChild size={18} /> Max Children
              </Label>
              <Input
                value={form.maxChildren}
                onChange={(e) => updateField("maxChildren", e.target.value)}
                placeholder="Enter max children" />
            </div>

            {/* Size */}
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <TbRulerMeasure size={18} /> Size (Sqft/m²)
              </Label>
              <Input
                value={form.size}
                onChange={(e) => updateField("size", e.target.value)}
                placeholder="Enter room size" />
            </div>
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <BiBed size={18} /> Bed Type
              </Label>
              <Input
                value={form.bedType}
                onChange={(e) => updateField("bedType", e.target.value)}
                placeholder="Enter bed type" />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-4 mt-8">
            <Button variant="borderBlue" onClick={handleReset} className="bg-gray-100">
              Reset
            </Button>
            <Button onClick={handleSave} className="bg-blue-400 text-white">{roomId ? "Update" : "Save"}</Button>
          </div>
        </section>

        {/* =============================== */}
        {/*        ROOM TABLE LIST          */}
        {/* =============================== */}
        <section className="p-8 bg-white mt-8 rounded-xl">
          <h2 className="text-xl font-semibold mb-6">Room Type List</h2>

          <Table>
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead>Room Code</TableHead>
                <TableHead>Room Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Base Price</TableHead>
                <TableHead>Adults</TableHead>
                <TableHead>Children</TableHead>
                <TableHead>Bed Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {rooms.length > 0 ? (
                rooms.map((room: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell>{room.roomTypeCode}</TableCell>
                    <TableCell>{room.name}</TableCell>
                    <TableCell>
                    {room.description
                      ? room.description.split(" ").slice(0, 8).join(" ") +
                        (room.description.split(" ").length > 8 ? "..." : "")
                      : ""}
                  </TableCell>
                    <TableCell>Rs :{room.basePrice}</TableCell>
                    <TableCell>{room.maxAdults}</TableCell>
                    <TableCell>{room.maxChildren}</TableCell>
                    <TableCell>{room.bedType}</TableCell>
                    <TableCell>{room.size} Sqft</TableCell>

                    <TableCell className="text-center flex justify-center gap-4">
                      <Button
                        onClick={() => handleEdit(room)}
                        size="sm" variant="outline" className="rounded-full bg-yellow-500">
                        <FaEdit className="text-white" />
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-full bg-red-600">
                        <FaTrash className="text-white" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-gray-500">
                    No rooms available
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </section>
        </div>
      </div></>
  );
}
