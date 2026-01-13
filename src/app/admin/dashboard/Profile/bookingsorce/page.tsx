"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { FaClock, FaCreditCard, FaEdit, FaRandom, FaTag, FaTrash, FaUsers } from "react-icons/fa";
import { BiCategory } from "react-icons/bi";
import { RiMoneyDollarCircleFill } from "react-icons/ri";

import { Label } from "@/app/components/label";
import { Input } from "@/app/components/input";
import { Button } from "@/app/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/app/components/table";
import AlertBox from "@/app/components/alert-box";
import { Select } from "@/app/components/Select";

export default function BookingSourceProfilePage() {
  const token = Cookies.get("token");

  const [sources, setSources] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    id: "",
    label: "",
    sourceType: "",
    whoPays: "",
    paymentTiming: "",
    commissionPercent: "",
  });

  /* ---------------- FETCH ---------------- */
  useEffect(() => {
    fetch("http://localhost:5122/api/BookingSourceProfile")
      .then((res) => res.json())
      .then(setSources)
      .catch(console.error);
  }, []);

  /* ---------------- ALERT ---------------- */
  const [alert, setAlert] = useState({
    show: false,
    type: "success" as any,
    message: "",
  });

  const showAlert = (type: any, message: string) =>
    setAlert({ show: true, type, message });

  /* ---------------- HELPERS ---------------- */
  const updateField = (key: string, value: string) => {
    setForm((p) => ({ ...p, [key]: value }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      id: "",
      label: "",
      sourceType: "",
      whoPays: "",
      paymentTiming: "",
      commissionPercent: "",
    });
  };

  /* ---------------- SAVE / UPDATE ---------------- */
  const handleSave = async () => {
    const payload = {
      ...form,
      commissionPercent: Number(form.commissionPercent) || 0,
    };

    try {
      const res = await fetch(
        editingId
          ? `http://localhost:5122/api/BookingSourceProfile/${editingId}`
          : "http://localhost:5122/api/BookingSourceProfile",
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error("Save failed");

      showAlert("success", editingId ? "Updated successfully" : "Added successfully");

      const updated = await fetch(
        "http://localhost:5122/api/BookingSourceProfile"
      ).then((r) => r.json());

      setSources(updated);
      resetForm();
    } catch (err) {
      console.error(err);
      showAlert("error", "Operation failed");
    }
  };

  /* ---------------- EDIT ---------------- */
  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setForm({
      id: item.id,
      label: item.label,
      sourceType: item.sourceType,
      whoPays: item.whoPays,
      paymentTiming: item.paymentTiming,
      commissionPercent: item.commissionPercent?.toString(),
    });
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this booking source?")) return;

    try {
      const res = await fetch(
        `http://localhost:5122/api/BookingSourceProfile/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error("Delete failed");

      showAlert("success", "Deleted successfully");

      setSources((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      console.error(err);
      showAlert("error", "Delete failed");
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <>
      <AlertBox
        show={alert.show}
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, show: false })}
      />

      <div className="bg-gray-50 min-h-screen text-gray-800 py-16">
        <div className="flex flex-row items-center justify-between  bg-white py-4 px-8 ">
          <h2 className="text-xl font-semibold">Booking Source Profile</h2>
        </div>
        <div className="p-6">

          {/* FORM */}
          <section className="rounded-xl p-8 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

              <div>
                <Label className="flex items-center gap-2 mb-1">
                  <FaTag size={18} /> ID
                </Label>
                <Input
                  value={form.id}
                  disabled={!!editingId}
                  onChange={(e) => updateField("id", e.target.value)}
                  placeholder="BOOKING / AGODA"
                />
              </div>

              <div>
                <Label className="flex items-center gap-2 mb-1">
                  <BiCategory size={18} /> Label
                </Label>
                <Input
                  value={form.label}
                  onChange={(e) => updateField("label", e.target.value)}
                  placeholder="Booking.com / Agoda"
                />
              </div>

              <div>
                <Label className="flex items-center gap-2 mb-1">
                  <FaRandom size={18} /> Source Type
                </Label>
                <Select
                  value={form.sourceType}
                  onChange={(e) => updateField("sourceType", e.target.value)}
                >
                  <option value="">Select Source Type</option>
                  <option value="DIRECT">DIRECT</option>
                  <option value="OTA">OTA</option>
                  <option value="AGENT">AGENT</option>
                </Select>
              </div>

              <div>
                <Label className="flex items-center gap-2 mb-1">
                  <FaCreditCard size={18} /> Who Pays</Label>
                <Input
                  value={form.whoPays}
                  onChange={(e) => updateField("whoPays", e.target.value)}
                />
              </div>

              <div>
                <Label className="flex items-center gap-2 mb-1">
                  <FaClock size={18} /> Payment Timing</Label>
                <Select
                  value={form.paymentTiming}
                  onChange={(e) => updateField("paymentTiming", e.target.value)}
                >
                  <option value="">Select Payment Timing</option>
                  <option value="ARRIVAL">ARRIVAL</option>
                  <option value="DEPARTURE">DEPARTURE</option>
                  <option value="MONTHLY">BOTH</option>
                  <option value="MONTHLY">MONTHLY</option>
                <option value="YEARLY">YEARLY</option>
                </Select>
              </div>

              <div>
                <Label className="flex items-center gap-2 mb-1">
                  <RiMoneyDollarCircleFill /> Commission %
                </Label>
                <Input
                  type="number"
                  value={form.commissionPercent}
                  onChange={(e) =>
                    updateField("commissionPercent", e.target.value)
                  }
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-8">
              <Button variant="borderBlue" onClick={resetForm}>
                Reset
              </Button>
              <Button onClick={handleSave}>
                {editingId ? "Update" : "Save"}
              </Button>
            </div>
          </section>

          {/* TABLE */}
          <section className="mt-8 rounded-xl">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100">
                  <TableHead>ID</TableHead>
                  <TableHead>Label</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Who Pays</TableHead>
                  <TableHead>When</TableHead>
                  <TableHead>Commission</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {sources.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{s.id}</TableCell>
                    <TableCell>{s.label}</TableCell>
                    <TableCell>{s.sourceType}</TableCell>
                    <TableCell>{s.whoPays}</TableCell>
                    <TableCell>{s.paymentTiming}</TableCell>
                    <TableCell>{s.commissionPercent}%</TableCell>
                    <TableCell className="flex justify-center gap-4">
                      <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleEdit(s)}
                      className="rounded-xl"
                    >
                      <FaEdit className="text-gray-800 text-[14px]"/>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(s.id)}
                        className="rounded-xl"
                      >
                        <FaTrash className="text-red-500 text-[14px]"/>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        </div>
      </div>
    </>
  );
}
