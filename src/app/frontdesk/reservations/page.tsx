"use client";

import { useCallback, useEffect, useState } from "react";
import { Input } from "@/app/components/input";
import { Button } from "@/app/components/button";
import { CardContent } from "@/app/components/card";
import { Select } from "@/app/components/Select";
import { Label } from "@/app/components/label";
import { FaAddressCard, FaBed, FaBrush, FaCalendar, FaCalendarAlt, FaChild, FaClock, FaConciergeBell, FaEnvelope, FaFemale, FaIdBadge, FaIdCard, FaLocationArrow, FaMoon, FaPhone, FaUser } from "react-icons/fa";
import { FaPersonCirclePlus, FaUsers } from "react-icons/fa6";
import { BiCategory } from "react-icons/bi";
import { useFetchData } from "@/app/hooks/useFetchData";
import { useCreateBooking } from "@/app/hooks/useCreateBooking";
import { buildBookingPayload } from "@/app/login/utils/bookingPayload";
import BookingButton from "@/app/components/BookingButton";
import { usePopup } from "@/app/components/PopupContext";


const Section = ({ title, children }: any) => (
  <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
    <div className="flex items-center justify-between border-b-2 border-gray-200 pb-2">
      <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
    </div>
    <div className="bg-gray-200" />
    {children}
  </div>
);



export default function BookingScreen() {

  const [idType, setIdType] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [loadingGuest, setLoadingGuest] = useState(false);
  const [guest, setGuest] = useState<any>({});
  const [stay, setStay] = useState<any>({});
  const [selectedRooms, setSelectedRooms] = useState<any[]>([]);
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [nights, setNights] = useState(0);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [source, setSource] = useState<any>(null);
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState<string>("");
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [totalAmount, setTotalAmount] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [paymentType, setPaymentType] = useState("");
  const [paidAmount, setPaidAmount] = useState(0);
  const [selectedMealPlan, setSelectedMealPlan] = useState<any>(null);
  const [selectedMealPlanId, setSelectedMealPlanId] = useState<string>("");
  const [selectedAddons, setSelectedAddons] = useState<any[]>([]);
  const [bookingSourceId, setBookingSourceId] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [totalAdvance, setTotalAdvance] = useState(0);
  const [status, setStatus] = useState(""); // e.g., "Confirmed", "Checking"
  const [bookingId, setBookingId] = useState<number | null>(null);
  const { showInvoice } = usePopup()!; // ✅ note the "!" at the end


const { createBooking } = useCreateBooking();

const sourceId = source?.id || "";

const submitBooking = async () => {
  try {
    const payload = buildBookingPayload({
      guest,
      idType,
      idNumber,
      sourceId,
      checkin,
      checkout,
      adults,
      children,
      selectedRooms,
      selectedAddons,
      selectedMealPlanId,
      mealPlans,
      totalAmount,
      discount,
      paymentMethod,
      paymentType,
      paidAmount,
    });

    console.log("Payload:", payload);

    const result = await createBooking(payload);

    console.log("Result:", result);

    setBookingId(result.bookingId);
    const nights =
      (new Date(result.checkoutDate).getTime() -
        new Date(result.checkinDate).getTime()) /
      (1000 * 60 * 60 * 24);

      console.log("Nights:", nights);


    const roomTotal = selectedRooms.reduce(
      (sum, r) => sum + (r.pricePerNight || 0) * nights,
      0
    );

    const totalGuests = adults + children;

      const selectedMealPlan = mealPlans.find(
    (m: any) => m.mealPlanId === Number(selectedMealPlanId)
  );
    const mealTotal = selectedMealPlan
      ? selectedMealPlan.price * totalGuests * nights
      : 0;

      console.log("Selected Meal Plan:", selectedMealPlan);
      
    const addonTotal = selectedAddons.reduce(
      (sum, a) =>
        a.chargeType === "PerNight"
          ? sum + a.price * nights
          : sum + a.price,
      0
    );

     console.log("Addon Total:", addonTotal);


    showInvoice({
      booking: {
        bookingRef: result.bookingRef,
        guestName: result.name,
        checkin: result.checkinDate,
        checkout: result.checkoutDate,
        subInvoiceNumber: result.subInvoiceNumber, // 🔥 FIXED
        totalNights: nights,
        roomNumbers: selectedRooms.map(r => r.roomNumber).join(", "),
        roomTotal,
        mealTotal,
        addonTotal,
        totalAmount: result.totalAmount,
      },

      payments: [
        {
          method: result.method,
          amount: result.amount,
          status: "paid",
          paymentDate: result.paymentDate,
        },
      ],
    });

    
  } catch (err) {
    console.error(err);
    
  }
};


const getAddonChargeType = (addonId: number) => {
  const addon = addons.find((a: any) => a.addonId === addonId);

  if (!addon?.chargeType) return "per_booking";

  return addon.chargeType === "PerNight"
    ? "per_night"
    : "per_booking";
};




  const { data: bookingSources, loading: loadingSources } =
    useFetchData<any[]>(
      "http://localhost:5122/api/BookingSourceProfile",
      []
    );

  const { data: mealPlans } =
    useFetchData<any[]>(
      "http://localhost:5122/api/MealPlans",
      []
    );

  const { data: roomTypes } =
    useFetchData<any[]>(
      "http://localhost:5122/api/RoomTypes",
      []
    );

const roomsUrl =
  checkin && checkout
    ? `http://localhost:5122/api/Rooms/available?checkin=${encodeURIComponent(checkin)}&checkout=${encodeURIComponent(checkout)}`
    : null;

const { data: rooms, loading: roomsLoading } =
  useFetchData<any[]>(roomsUrl, []);


const filteredRooms = rooms.filter(
  (r: any) =>
    r.roomTypeId === Number(selectedRoomTypeId) &&
    r.status === "Available"
);

const { data: addons } =
  useFetchData<any[]>(
    "http://localhost:5122/api/Addons",
    []
  );

  const activeAddons = addons.filter((a: any) => a.isActive);

  const fetchGuestById = async () => {
  if (!idType || !idNumber) return;

  try {
    setLoadingGuest(true);

    const res = await fetch(
      `http://localhost:5122/api/Booking/guest?idType=${idType}&idNumber=${idNumber}`
    );

    if (!res.ok) {
      console.log("Guest not found");
      return;
    }

    const data = await res.json();
    console.log("Guest Data:", data);

    setSelectedMealPlanId(data.mealPlans?.[0]?.mealPlanId);
    console.log("Selected Meal Plan ID:", data.addons?.[0]?.mealPlanId);

    // 🔹 Split name safely
    const [firstName = "", lastName = ""] =
      data.guests?.[0]?.name?.split(" ") || [];

    const [HomeAddress = "", City = ""] =
      data.guests?.[0]?.address?.split(",") || [];

    // 🔹 Auto-fill guest fields
    setGuest((prev: any) => ({
      ...prev,
      firstName,
      lastName,
      HomeAddress,
      City,
      email: data.guests?.[0]?.email,
      phone: data.guests?.[0]?.phone,
      country: data.guests?.[0]?.country,
    }));

    // 🔹 Auto-fill stay details (optional)
    setStay((prev: any) => ({
      ...prev,
      checkin: data.checkinDate?.split("T")[0],
      checkout: data.checkoutDate?.split("T")[0],
    }));

    const autofillBookingDates = (data: any) => {
    const checkin = data.checkinDate?.split("T")[0];
    const checkout = data.checkoutDate?.split("T")[0];
    const adults = data.adalts;
    const children = data.children;

    setCheckin(checkin || "");
    setCheckout(checkout || "");
    setAdults(adults || "");
    setChildren(children || "");
  };

    autofillBookingDates(data); 

    setStatus(data?.status ?? "");
    setBookingId(data?.bookingId ?? null);


    // 🔹 Auto-select addons
    if (data.addons?.length) {
      setSelectedAddons(
        data.addons.map((a: any) => ({
          addonId: a.addonId,
          name: a.name,
          price: a.price,
          chargeType: getAddonChargeType(a.addonId),
        }))
      );
    }

    // 🔹 Auto-set booking source id
    if (data.sourceId) {
      setBookingSourceId(data.sourceId);
    }

    const payments = data?.payments ?? [];
    const totalAdvance = payments
  .filter((p: any) => p.status === "advance")
  .reduce((sum: number, p: any) => sum + Number(p.amount || 0), 0);


  setTotalAdvance(totalAdvance);

    const status = data?.status;
    if (status) {
      setStatus(status);
    }

    // 🔹 Auto-select rooms (optional)
    if (data.rooms?.length) {
      setSelectedRooms(
        data.rooms.map((r: any) => ({
          roomId: r.roomId,
          roomNumber: r.roomNumber,
          roomTypeId: r.roomTypeId,
          pricePerNight: r.pricePerNight,
        }))
      );
    }
  } catch (err) {
    console.error("Fetch guest error:", err);
  } finally {
    setLoadingGuest(false);
  }
};

  useEffect(() => {
    if (!checkin || !checkout) {
      setNights(0);
      return;
    }

    const checkInDate = new Date(checkin);
    const checkOutDate = new Date(checkout);

    const diffTime = checkOutDate.getTime() - checkInDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    setNights(diffDays > 0 ? diffDays : 0);
  }, [checkin, checkout]);

const addSelectedRoom = (roomId: string) => {
  const room = rooms.find(r => r.roomId === Number(roomId));
  if (!room) return;

  const exists = selectedRooms.some(
    sr => sr.roomId === room.roomId
  );
  if (exists) return;

  // ✅ NORMALIZED STRUCTURE
  const normalizedRoom = {
    roomId: room.roomId,
    roomNumber: room.roomNumber,
    roomTypeId: room.roomTypeId,
    pricePerNight: room.roomTypeBasePrice, // 👈 THIS IS KEY
  };

  setSelectedRooms(prev => [...prev, normalizedRoom]);
  setSelectedRoomId("");
};

const totalGuests = adults + children;



useEffect(() => {
  const selectedMealPlan = mealPlans.find(
    (m: any) => m.mealPlanId === Number(selectedMealPlanId)
  );

  console.log("Selected Meal Plan:", selectedMealPlan);

  const roomTotal = selectedRooms.reduce((sum, room) => {
    return sum + (room.pricePerNight || 0) * nights;
  }, 0);

  console.log("nights", nights);
  console.log("Room total:", roomTotal);

  const mealTotal = selectedMealPlan
    ? selectedMealPlan.price * totalGuests * nights
    : 0;

  
  console.log("Meal total:", mealTotal);

  const addonTotal = selectedAddons.reduce((sum, addon) => {
  const type = (addon.chargeType || "").toLowerCase();
  if (type === "per_night" || type === "pernight") return sum + addon.price * nights;
  return sum + addon.price; // per_booking
}, 0);


console.log("Addon total:", addonTotal);


  setTotalAmount(roomTotal + mealTotal + addonTotal);
}, [
  selectedRooms,
  nights,
  mealPlans,
  selectedMealPlanId,
  totalGuests,
  selectedAddons
]);


const toggleAddon = (addon: any) => {
  setSelectedAddons(prev => {
    const exists = prev.find(a => a.addonId === addon.addonId);
    console.log("exists", exists);
    if (exists) {
      // ❌ remove addon
      return prev.filter(a => a.addonId !== addon.addonId);
    }

    // ✅ add normalized addon
    return [
      ...prev,
      {
        addonId: addon.addonId,
        name: addon.name,
        price: addon.price,
        chargeType: addon.chargeType,
      },
    ];
  });
};

console.log("selectedAddons", selectedAddons);

useEffect(() => {
  if (!bookingSourceId) return;
  if (!bookingSources.length) return;

  const matchedSource = bookingSources.find(
    (s) => s.id === bookingSourceId
  );

  if (matchedSource) {
    setSource(matchedSource);
  }
}, [bookingSourceId, bookingSources]);


const handleSave = useCallback(async () => {
  await submitBooking();
}, [submitBooking]);


const handleReset = useCallback(() => {
  setIdType("");
  setIdNumber("");
  setGuest({});
  setStay({});
  setSelectedRooms([]);
  setCheckin("");
  setCheckout("");
  setNights(0);
  setAdults(1);
  setChildren(0);
  setSource(null);
  setSelectedRoomTypeId("");
  setSelectedRoomId("");
  setTotalAmount(0);
  setDiscount(0);
  setPaymentMethod("cash");
  setPaymentType("");
  setPaidAmount(0);
  setSelectedMealPlan(null);
  setSelectedMealPlanId("");
  setSelectedAddons([]);
  setBookingSourceId("");
  setTotalAdvance(0);
  setStatus("");
}, []);



  /* ---------------- HELPERS ---------------- */
  const section = (title: string) => (
    <div className="bg-indigo-50 border-b-2 border-indigo-500 px-4 py-2 font-semibold rounded-t roun">
      {title}
    </div>
  );

  useEffect(() => {
  console.log("Selected Rooms:", selectedRooms);
}, [selectedRooms]);


useEffect(() => {
  setSelectedRooms([]);
  setSelectedRoomId("");
}, [checkin, checkout]);


const checkoutPayload = {
  bookingId: bookingId,
  payments: [
    {
      amount: totalAmount - totalAdvance,     // remaining amount to close
      method: paymentMethod,                  // cash / card / bank / online
      transactionId: "POS-" + Date.now(),     // or from UI input
      paymentDate: new Date().toISOString(),
      status: paymentType
    }
  ]
};

  
  /* ---------------- UI ---------------- */
  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 py-16">
        <div className="flex flex-row items-center justify-between  bg-white py-5 px-4 ">
          <h2 className="text-xl pl-4 font-semibold">Reservation</h2>
        </div>
      <div className="text-gray-800">
      <CardContent className="rounded-2xl shadow-lg space-y-8 pt-6">

        {/* GUEST REGISTRATION */}
        <Section title="Guest Registration">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaIdBadge size={12} /> ID Type
            </Label>
           <Select
           value={idType}
           onChange={(e) => setIdType(e.target.value)}
           >
              <option value="" disabled selected >
                Select ID Type   
              </option> 
              <option value="NIC">NIC</option>
              <option value="Passport">Passport</option>
            </Select></div>
          <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaIdCard size={12} /> ID Number
            </Label>
          <Input
            placeholder="ID/Passport Number"
            value={idNumber}
            onChange={(e) => setIdNumber(e.target.value)}
            onBlur={fetchGuestById}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                fetchGuestById();
              }
            }}
          />

          </div>
          <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaPhone size={12} className="rotate-90" /> Phone
            </Label>
          <Input 
            placeholder="Phone Number"
            value={guest.phone || ""}
            onChange={(e) => setGuest({ ...guest, phone: e.target.value })} /></div>
          <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaEnvelope  size={12} /> Email
            </Label>
          <Input
           placeholder="Email Address"
           value={guest.email || ""}
           onChange={(e) => setGuest({ ...guest, email: e.target.value })} />
          </div>
          <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaFemale size={12} /> Gender
            </Label>
          <Select>
          <option value="" disabled selected>
                Select Gender
              </option> 
            <option>Male</option>
            <option>Female</option>
          </Select>
          </div>
        <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaUser size={12} /> First Name
            </Label>
          <Input
           placeholder="First Name"
           value={guest.firstName || ""}
           onChange={(e) => setGuest({ ...guest, firstName: e.target.value })
  } />
        </div>
        <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaUser size={12} /> Last Name
            </Label>
          <Input
           placeholder="Last Name"
           value={guest.lastName || ""}
           onChange={(e) => setGuest({ ...guest, lastName: e.target.value })} />
        </div>
                <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaAddressCard size={12} />Home Address
            </Label>
          <Input
           placeholder="Home Address"
           value={guest.HomeAddress || ""}
           onChange={(e) => setGuest({ ...guest, HomeAddress: e.target.value })} />
        </div>
                        <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaAddressCard size={12} />City
            </Label>
          <Input
           placeholder="City"
           value={guest.City || ""}
           onChange={(e) => setGuest({ ...guest, City: e.target.value })} />
        </div>
        <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaLocationArrow size={12} /> Country
            </Label>
          <Select
            value={guest.country || ""}
            onChange={(e) =>
              setGuest({ ...guest, country: e.target.value })
            }
          >
            <option value="" disabled>
              Select Nationality
            </option>
            <option value="Sri Lankan">Sri Lankan</option>
            <option value="Kenyan">Kenyan</option>
            <option value="Ugandan">Ugandan</option>
          </Select>

        </div>
        </div>
        </Section>

        {/* RESERVATION INFO */}
        <Section title="Reservation Info">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex gap-6">
            <div className="w-full">
              <Label className="flex items-center gap-2 mb-1 text-sm">
                <FaCalendar size={12} /> Check-In
              </Label>
                <div className="relative w-full">
                  <Input
                    value={checkin} 
                    type="date" 
                    placeholder="Check-In"
                    onChange={(e) => setCheckin(e.target.value)}
                    className="
                          pr-12
                          appearance-none
                          // [&::-webkit-calendar-picker-indicator]:opacity-0
                          [&::-webkit-calendar-picker-indicator]:absolute
                          [&::-webkit-calendar-picker-indicator]:right-3
                        "
                    />
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center border-l px-3 text-gray-400">
                    <FaCalendarAlt size={14} />
                  </div>
                </div>
            </div>
            <div className="w-full">
              <Label className="flex items-center gap-2 mb-1 text-sm">
                <FaCalendar size={12} /> Check-Out
              </Label>
            <div className="relative w-full">
              {/* Input */}
              <Input
                type="date"
                value={checkout}
                onChange={(e) => setCheckout(e.target.value)}
                className="
                  pr-12
                  appearance-none
                  // [&::-webkit-calendar-picker-indicator]:opacity-0
                  [&::-webkit-calendar-picker-indicator]:absolute
                  [&::-webkit-calendar-picker-indicator]:right-3
                "
              />
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center border-l px-3 text-gray-400">
            <FaCalendarAlt size={14} />
          </div>
        </div>
            </div>
        </div>
          <div className="flex gap-4">
            <div>
              <Label className="flex items-center gap-2 mb-1 text-sm">
                <FaMoon size={12} /> Night
              </Label>
            <Input placeholder="Nights" disabled value={nights} />
            </div>
       
          <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaUsers size={12} /> Adults
            </Label>
            <Input 
            placeholder="Adults" 
            value={adults || ""}
            onChange={(e) => setAdults(Number(e.target.value))}>
             </Input>
          </div>
          <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaChild size={12} /> Children
            </Label>
            <Input
             placeholder="Children"
             value={children || ""}
             onChange={(e) => setChildren(Number(e.target.value))} />
            </div>
            </div>
          </div>
        </Section>
        {/* ROOM INFO */}
        <Section title="Room Info">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
          <Label className="flex items-center gap-2 mb-1 text-sm">
            <BiCategory size={12} /> Room Type
          </Label>
          <Select
            value={selectedRoomTypeId}
            onChange={(e) => {
              setSelectedRoomTypeId(e.target.value);
              setSelectedRoomId("");
            } }>
          <option value="">Select Room Type</option>
          {roomTypes.map((rt) => (
            <option key={rt.roomTypeId} value={rt.roomTypeId}>
              {rt.name}
            </option>
          ))}
            </Select>
          </div>
          <div>
            <Label className="flex items-center gap-2 mb-1 text-sm">
              <FaBed size={12} /> Room Number
            </Label>
          <Select
            value={selectedRoomId}
            onChange={(e) => {
              setSelectedRoomId(e.target.value);
              addSelectedRoom(e.target.value);
            }}
            disabled={!selectedRoomTypeId}
          >
            <option value="">Select Room</option>
            {filteredRooms.map((r) => (
              <option key={r.roomId} value={r.roomId}>
                {r.roomNumber}
              </option>
            ))}
          </Select>

          </div>
        </div>

       <div className="flex gap-4 flex-wrap">
      {selectedRooms.map((r) => (
        <div
          key={r.roomId}
          className="flex flex-col w-[160px] bg-gray-100 rounded-xl p-4 flex justify-between gap-4"
        >
          <div className="flex items-center gap-6">
            <p className="text-[12px] w-full">
              {roomTypes.find(rt => rt.roomTypeId === r.roomTypeId)?.name}
            </p>
          <button
            type="button"
            className="h-2 w-2 p-2 flex items-center justify-center border rounded-full text-xs"
            onClick={() =>
              setSelectedRooms((prev) =>
                prev.filter((sr) => sr.roomId !== r.roomId)
              )
            }
          >
            ✕
          </button>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-[16px] font-bold">{r.roomNumber || rooms.find(r => r.roomId === r.roomId)?.roomNumber}</p>
            <div className="w-full h-4 flex items-center justify-end gap-3">
              <FaBrush size={18} className="rotate-220 text-green-400" />
            <div className="w-4 h-4 bg-blue-600 rounded-sm  flex items-center justify-center gap-4"/>
            </div>
          </div>

        </div>
        
      ))}
    </div>
        </Section>


        {/* ADD-ON */}
        <Section title="Add-On">
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
          <div className="flex flex-wrap w-1/4 gap-4">
          <Label className="flex items-center gap-2 mb-1 text-sm">
            <FaConciergeBell size={12} /> Meal Plan
          </Label>
          <Select
            value={selectedMealPlanId}
            onChange={(e) => setSelectedMealPlanId(e.target.value)}
          >
            <option value="">Select Meal Plan</option>

            {mealPlans.map((m) => (
              <option key={m.mealPlanId} value={m.mealPlanId}>
                {m.name} (Rs {m.price})
              </option>
            ))}
          </Select>
          </div>

         <div>
          <div className="w-full flex gap-4"/>
          <Label className="flex items-center gap-2 mb-1 text-sm">
            <FaPersonCirclePlus size={14} /> Add-On
          </Label>

          <div className="flex flex-row w-full gap-4">
            {activeAddons.map((addon: any) => (
              <label
                key={addon.addonId}
                className={`flex items-center gap-3 border p-4 rounded-lg cursor-pointer
                  ${
                    selectedAddons.some(a => a.addonId === addon.addonId)
                      ? "border-blue-700 bg-blue-50"
                      : ""
                  }`}
              >
                <input
                  type="checkbox"
                  checked={selectedAddons.some(a => a.addonId === addon.addonId)}
                  onChange={() => toggleAddon(addon)}
          
                />

                <div>
                  <p className="font-medium">{addon.name}</p>
                  <p className="text-sm text-gray-500">
                    Rs {addon.price.toLocaleString()}{" "}
                    {addon.chargeType === "per_night" ? "/ night" : "/ booking"}
                  </p>
                </div>
              </label>
            ))}
          </div>


          </div>
        </div>
        </Section>

        {/* PAYMENT DETAILS */}
        <Section title="Payment Details">

        <div className="bg-white  space-y-6">


                    {/* SUMMARY */}
          <div className="space-y-4 text-[20px]">
            <div className="flex justify-between bg-gray-50 p-3 rounded-lg">
              <span>Total Payment</span>
              <span className="font-semibold">
                Rs. {totalAmount.toLocaleString()}
              </span>
            </div>

            <div className="flex justify-between bg-gray-50 p-3 rounded-lg">
              <span>Discount</span>
              <span className="text-red-600">
                (Rs. {discount.toLocaleString()})
              </span>
            </div>

            <div className="flex justify-between bg-gray-50 p-3 rounded-lg">
              <span>Total Advance Payment</span>
              <span className="text-green-600">
                (Rs. {totalAdvance.toLocaleString()})
              </span>
            </div>

            <div className="flex justify-between bg-gray-50 p-3 rounded-lg text-base font-semibold text-[24px]">
              <span>Due amount</span>
              <span>
                Rs. {(totalAmount - discount-totalAdvance).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 grid grid-cols-1 md:grid-cols-4">


          <Select
            value={source?.id || ""}
            onChange={(e) =>
              setSource(
                bookingSources.find((s) => s.id === e.target.value)
              )
            }
          >
            <option value="" disabled>
              Select Booking Source
            </option>
            {bookingSources.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>



        {source?.sourceType === "AGENT" && (
          <>
            <Select>
              <option value="">Select Agent</option>
              <option>ABC Travels</option>
              <option>XYZ Tours</option>
            </Select>

            <Input placeholder="Agent Ref No" />

            <Input
              disabled
              value={`Commission ${source.commissionPercent}%`}
            />

            {/* <Select>
              <option>Credit</option>
              <option>Cash</option>
            </Select> */}
          </>
        )}

         {source?.sourceType === "DIRECT" && (
          <>
            <Input placeholder="Coopent Ref No" />
          </>
        )}

          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          {source && (
          <div className="grid grid-cols-1 gap-4 text-sm bg-gray-50 p-3 rounded-lg border border-gray-400">
            <div>
              <span className="font-semibold">Who Pays:</span> {source.whoPays}
            </div>
            <div>
              <span className="font-semibold">When:</span> {source.paymentTiming}
            </div>
          </div>
        )}

          </div>




          {/* PAYMENT METHOD */}
        {source?.sourceType === "DIRECT" && (
          <div className="flex gap-4">
            {[
              { id: "cash", label: "Cash", icon: "💵" },
              { id: "card", label: "Card Payment", icon: "💳" },
              { id: "bank", label: "Bank Transfer", icon: "🏦" },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setPaymentMethod(m.id)}
                className={`flex items-center gap-3 px-5 py-4 rounded-xl border w-48
                  ${paymentMethod === m.id
                    ? "border-indigo-500 bg-indigo-50"
                    : "bg-gray-100"
                  }`}
              >
                <span className="text-lg">{m.icon}</span>
                <span className="text-sm font-medium">{m.label}</span>
              </button>
            ))}
          </div>

        )}
         {source?.sourceType === "DIRECT" && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <Label className="text-sm mb-1">Payment Type</Label>
              <Select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
              >
                <option value="">Select a payment type</option>
                <option>Advance</option>
                <option>closed</option>
                <option>Partial</option>
              </Select>
            </div>

            <div>
              <Label className="text-sm mb-1">Amount</Label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value))}
              />
            </div>
          </div>
        )}
        </div>
        
        {/* ACTIONS */}
 
        <div className="flex justify-end gap-4 pt-6">
        <Button
          variant="outline"
          onClick={handleReset}
        >
          Reset
        </Button>

<BookingButton
  status={status}
  bookingId={bookingId}
  checkoutPayload={checkoutPayload}
  guest={guest}
  totalAmount={totalAmount}
  paymentMethod={paymentMethod}
  paidAmount={paidAmount}
  paymentType={paymentType}
  selectedRooms={selectedRooms}
  selectedMealPlan={selectedMealPlan}
  selectedAddons={selectedAddons}
  nights={nights}
  totalGuests={adults + children}
  onSave={handleSave}
  onStatusUpdate={setStatus}
  onCheckoutSuccess={(invoiceData) => {
    // ✅ Directly pass the data from BookingButton
    showInvoice(invoiceData);
  }}
/>

        </div>
        </Section>

      
      </CardContent>
    </div>
    </div>
  );
}


