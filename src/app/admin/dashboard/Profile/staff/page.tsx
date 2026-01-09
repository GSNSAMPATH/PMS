"use client";

import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import Image from "next/image";

import { FaEdit, FaTrash, FaUser, FaEnvelope, FaPhone, FaIdBadge, FaImage, FaUsers } from "react-icons/fa";
import { Label } from "@/app/components/label";
import { Input } from "@/app/components/input";
import { Button } from "@/app/components/button";
import { Select } from "@/app/components/Select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/app/components/table";

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [staffId, setStaffId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const token = Cookies.get("token");

  useEffect(() => {
    loadStaff();
  }, []);

  // Load staff list
  const loadStaff = async () => {
    try {
      const res = await fetch("http://localhost:5122/api/Staff");
      const data = await res.json();
      setStaff(data);
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setStaffId(null);
    setName("");
    setEmail("");
    setRole("");
    setPhone("");
    setPassword("");
    setProfileImage(null);
    setPreview(null);
  };

  const handleFileChange = (e: any) => {
    const file = e.target.files?.[0];
    setProfileImage(file);
    if (file) {
      setPreview(URL.createObjectURL(file));
    }
  };

  // CREATE or UPDATE
  const handleSave = async () => {
    const formData = new FormData();
    if (staffId) formData.append("StaffId", staffId.toString());

    formData.append("Name", name);
    formData.append("Email", email);
    formData.append("Role", role);
    formData.append("Phone", phone);
    if (!staffId) formData.append("Password", password); // only for create
    if (profileImage) formData.append("ProfileImage", profileImage);

    try {
      const url = staffId
        ? `http://localhost:5122/api/Staff/${staffId}`
        : "http://localhost:5122/api/Staff";

      const method = staffId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) throw new Error("Save failed");

      alert(staffId ? "Staff updated!" : "Staff added!");
      loadStaff();
      resetForm();

    } catch (err) {
      console.error(err);
      alert("Error occurred");
    }
  };

  // EDIT
  const handleEdit = (s: any) => {
    setStaffId(s.staffId);
    setName(s.name);
    setEmail(s.email);
    setRole(s.role);
    setPhone(s.phone);
    setPassword("");
    setPreview(s.profileImageUrl ? `http://localhost:5122${s.profileImageUrl}` : null);
  };

  // DELETE
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this staff?")) return;

    try {
      const res = await fetch(`http://localhost:5122/api/Staff/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Delete failed");

      alert("Deleted successfully");
      loadStaff();

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen text-gray-800 py-16">

        <div className="flex flex-row items-center justify-between  bg-white py-4 px-8 ">
          <h2 className="text-xl font-semibold">Staff Profile</h2>
        </div>
          <div className="p-6">
      {/* STAFF FORM */}
        <section className="rounded-xl p-8 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Name */}
          <div>
            <Label className="flex items-center gap-2 mb-1">
              <FaUser /> Name
            </Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
          </div>

          {/* Email */}
          <div>
            <Label className="flex items-center gap-2 mb-1">
              <FaEnvelope /> Email
            </Label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
          </div>

          {/* Role */}
            <div>
            <Label className="flex items-center gap-2 mb-1">
                <FaUsers size={18} /> Staff Role
            </Label>

            <Select
                value={role}
                onChange={(e) => setRole(e.target.value)}
            >
                <option value="">Select Role</option>

                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Frontmanager">Frontmanager</option>
                <option value="Housekeeper">Housekeeper</option>
                <option value="Staff">Staff</option>
            </Select>
            </div>


          {/* Phone */}
          <div>
            <Label className="flex items-center gap-2 mb-1">
              <FaPhone /> Phone
            </Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+94-xxxx" />
          </div>

          {/* Password (Only for Create) */}
          {!staffId && (
            <div>
              <Label className="flex items-center gap-2 mb-1">
                🔐 Password
              </Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
              />
            </div>
          )}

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
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-4 mt-8">
          <Button variant="borderBlue" onClick={resetForm} className="bg-gray-100">
            Reset
          </Button>
          <Button onClick={handleSave} className="bg-blue-500 text-white">
            {staffId ? "Update" : "Save"}
          </Button>
        </div>
      </section>

      {/* STAFF LIST */}
        <section className=" p-8 bg-white mt-8 rounded-xl">
        <h2 className="text-xl font-semibold mb-6">Staff Members</h2>
            
          <Table>
            <TableHeader>
            <TableRow className="bg-gray-100">
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Image</TableHead>
              <TableHead className="flex items-center justify-center ">Actions</TableHead>
            </TableRow>
            </TableHeader>

            <TableBody>
              {staff.map((s: any) => (
                <TableRow key={s.staffId}>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>{s.role}</TableCell>
                  <TableCell>{s.phone}</TableCell>
                    <TableCell>
                      {s.profileImageUrl ? (
                        <Image
                          alt="Room Image"
                          src={`http://localhost:5122/${s.profileImageUrl}`}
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
                        onClick={() => handleEdit(s)}
                        size="sm" variant="outline" className="rounded-full bg-yellow-400">
                        <FaEdit className="text-white" />
                      </Button>
                      <Button
                        onClick={() => handleDelete(s)} 
                        size="sm" variant="outline" className="rounded-full bg-red-600">
                        <FaTrash className="text-white" />
                      </Button>
                    </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        

      </section>
      </div>
    </div>
  );
}
