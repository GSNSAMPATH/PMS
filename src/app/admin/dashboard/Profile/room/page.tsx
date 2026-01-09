"use client";

import { useState, useEffect } from "react";
import { FaEdit, FaTrash, FaBed, FaImage } from "react-icons/fa";
import { MdDescription } from "react-icons/md";
import { RiMoneyDollarCircleFill } from "react-icons/ri";
import { FaUsers } from "react-icons/fa";
import { Label } from "@/app/components/label";
import { Input } from "@/app/components/input";
import { Button } from "@/app/components/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/app/components/table";
import { Select } from "@/app/components/Select";
import Cookies from "js-cookie";
import AlertBox from "@/app/components/alert-box";
import Image from "next/image";

export default function RoomPage() {
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [roomId, setRoomId] = useState<number | null>(null);
  const token = Cookies.get("token");

  const [roomImage, setRoomImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [alertBox, setAlertBox] = useState({
    show: false,
    type: "success" as "success" | "error" | "warning" | "info",
    message: "",
  });

  const showAlert = (type: any, message: string) => {
    setAlertBox({ show: true, type, message });

    setTimeout(() => {
      setAlertBox((prev) => ({ ...prev, show: false }));
    }, 2500);
  };

  const [form, setForm] = useState({
    roomNumber: "",
    floor: "",
    status: "",
    roomTypeId: "",
  });

  useEffect(() => {
    loadRooms();
    loadRoomTypes();
  }, []);

  // Load all rooms
  const loadRooms = async () => {
    try {
      const res = await fetch("http://localhost:5122/api/rooms");
      const data = await res.json();
      setRooms(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Load room types
  const loadRoomTypes = async () => {
    try {
      const res = await fetch("http://localhost:5122/api/RoomTypes");
      const data = await res.json();
      setRoomTypes(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Form handler
  const updateField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // File Upload
  const handleFileChange = (e: any) => {
    const file = e.target.files?.[0];
    setRoomImage(file);
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  // Reset Form
  const handleReset = () => {
    setForm({
      roomNumber: "",
      floor: "",
      status: "",
      roomTypeId: "",
    });
    setRoomId(null);
    setRoomImage(null);
    setPreview(null);
  };

  // Edit existing
  const handleEdit = (room: any) => {
    setRoomId(room.roomId);
    setForm({
      roomNumber: room.roomNumber,
      floor: room.floor,
      status: room.status,
      roomTypeId: room.roomTypeId,
    });

    setPreview(
      room.imageUrl ? `http://localhost:5122/${room.imageUrl}` : null
    );
  };


  // Save OR Update Room
  const handleSave = async () => {
  const isUpdate = !!roomId;

  const formData = new FormData();
  formData.append("RoomNumber", form.roomNumber);
  formData.append("Floor", form.floor);
  formData.append("Status", form.status);
  formData.append("RoomTypeId", form.roomTypeId);

  // Correct image field name
  if (roomImage) {
    formData.append("Image", roomImage);
  }

  // For PUT request
  if (isUpdate) {
    formData.append("RoomId", String(roomId));
  }

  const url = isUpdate
    ? `http://localhost:5122/api/rooms/${roomId}`
    : `http://localhost:5122/api/rooms`;

  const method = isUpdate ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        // DO NOT ADD content-type
      },
      body: formData,
    });

    if (!res.ok) throw new Error("Request failed");

    showAlert("success", isUpdate ? "Room updated!" : "Room added!");

    loadRooms();
    handleReset();
  } catch (err) {
    console.error(err);
    showAlert("error", isUpdate ? "Update failed" : "Save failed");
  }
};



  return (
    <><AlertBox
      type={alertBox.type}
      message={alertBox.message}
      show={alertBox.show}
      onClose={() => setAlertBox({ ...alertBox, show: false })} />
      

      <div className="bg-gray-50 min-h-screen text-gray-800 py-16">

          <div className="flex flex-row items-center justify-between  bg-white py-4 px-8 ">
          <h2 className="text-xl font-semibold">Add Room</h2>
          </div>
      <div className="p-6">

        {/* =============================== */}
        {/*        ADD ROOM FORM            */}
        {/* =============================== */}
        <section className="rounded-xl p-8 bg-white">


          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-gray-600 ">

          
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <FaBed size={18} /> Room Name/Room Number
              </Label>
              <Input
                value={form.roomNumber}
                onChange={(e) => updateField("roomNumber", e.target.value)}
                placeholder="Enter room name" />
            </div>


            <div>
              <Label className="flex items-center gap-2 mb-1">
                <MdDescription size={18} /> Floor
              </Label>
              <Input
                value={form.floor}
                onChange={(e) => updateField("floor", e.target.value)}
                placeholder="Enter floor" />
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-1">
                <RiMoneyDollarCircleFill size={18} /> Status
              </Label>
              <Select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                > <option value="">Select Status</option>
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </Select>
            </div>

            {/* Max Adults */}
            <div>
              <Label className="flex items-center gap-2 mb-1">
                <FaUsers size={18} /> Room Type
              </Label>
              <Select
                value={form.roomTypeId}
                onChange={(e) => updateField("roomTypeId", e.target.value)}
              >
                <option value="">Select Room Type</option>
                {roomTypes.map((rt: any) => (
                  <option key={rt.roomTypeId} value={rt.roomTypeId}>
                    {rt.name}
                  </option>
                ))}
              </Select>
            </div>

          {/* Profile Image */}
          <div>
            <Label className="flex items-center gap-2 mb-1">
              <FaImage /> Profile Image
            </Label>
            <Input type="file" accept="image/*" onChange={handleFileChange} />

            {preview && (
              <img
                src={preview}
                className="w-20 h-20 mt-2 rounded-xl border object-cover"
              />
            )}
          </div>

    {/* Size */}
            {/* <div>
      <Label className="flex items-center gap-2 mb-1">
        <TbRulerMeasure size={18} /> Size (Sqft/m²)
      </Label>
      <Input
        value={form.size}
        onChange={(e) => updateField("size", e.target.value)}
        placeholder="Enter room size"
      />
    </div>  */}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-4 mt-8">
            <Button variant="borderBlue" onClick={handleReset} className="bg-gray-100">
              Reset
            </Button>
            <Button onClick={handleSave} className="bg-blue-400 text-white ">{roomId ? "Update" : "Save"}</Button>
          </div>
        </section>

        {/* =============================== */}
        {/*        ROOM TABLE LIST          */}
        {/* =============================== */}
        <section className=" p-8 bg-white mt-8 rounded-xl">
          <h2 className="text-xl font-semibold mb-6">Room List</h2>

          <Table>
            <TableHeader>
              <TableRow className=" bg-gray-100">
                <TableHead>Room Code</TableHead>
                <TableHead>Room Number</TableHead>
                <TableHead>Floor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Room Type</TableHead>
                <TableHead>Bed Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Base Price</TableHead>
                <TableHead>Image</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {rooms.length > 0 ? (
                rooms.map((room: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell>{room.roomCode}</TableCell>
                    <TableCell>{room.roomNumber}</TableCell>
                    <TableCell>{room.floor}</TableCell>
                    <TableCell>{room.status}</TableCell>
                    <TableCell>{room.roomTypeName}</TableCell>
                    <TableCell>{room.bedType}</TableCell>
                    <TableCell>
                      {(() => {
                        const desc = room.roomTypeDescription ?? ""; // safe fallback

                        const words = desc.split(" ");
                        const limited = words.slice(0, 8).join(" ");

                        return words.length > 8 ? limited + "..." : limited;
                      })()}
                    </TableCell>

                    <TableCell>{room.roomTypeBasePrice}</TableCell>
                    <TableCell>
                      {room.imageUrl ? (
                        <Image
                          alt="Room Image"
                          src={`http://localhost:5122/${room.imageUrl}`}
                          width={100}
                          height={100}
                          className="w-16 h-16 rounded-md object-cover"
                        />
                      ) : (
                        "No Image"
                      )}
                    </TableCell>


                    <TableCell className="text-center flex justify-center gap-4">
                      <Button
                        onClick={() => handleEdit(room)}
                        size="sm" variant="outline" className="rounded-full bg-yellow-400">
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
