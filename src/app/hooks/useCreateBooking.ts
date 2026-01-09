export function useCreateBooking() {
  const createBooking = async (payload: any) => {
    const res = await fetch("http://localhost:5122/api/Booking", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload), // ✅ no dto
    });

    if (!res.ok) {
      throw new Error(await res.text());
    }

    return res.json();
  };

  return { createBooking };
}
