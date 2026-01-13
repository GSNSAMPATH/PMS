"use client";

import { useState } from "react";

export default function SendEmailModal({
  open,
  onClose,
  guest,
}: {
  open: boolean;
  onClose: () => void;
  guest: any;
}) {
  const [subject, setSubject] = useState("Regarding Your Booking");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open || !guest) return null;

  const handleSend = async () => {
    if (!message.trim()) {
      setError("Message is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        "http://localhost:5122/api/Booking/send-email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            to: guest.email,
            subject,
            body: message,
            attachments: [],
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to send email");
      }

      onClose();
      setMessage("");
    } catch (err) {
      setError("Email sending failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white w-[600px] rounded-xl shadow-xl p-6">
        <h2 className="text-lg font-semibold mb-1">Send Email to</h2>
        <p className="text-sm text-gray-500 mb-4">{guest.email}</p>

        {/* SUBJECT */}
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Email subject"
          className="w-full border rounded-lg px-3 py-2 text-sm mb-3"
        />

        {/* MESSAGE */}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter your message..."
          className="w-full h-40 border rounded-lg p-3 text-sm"
        />

        {error && (
          <p className="text-sm text-red-500 mt-2">{error}</p>
        )}

        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-full"
            disabled={loading}
          >
            Cancel
          </button>

          <button
            onClick={handleSend}
            disabled={loading}
            className="px-5 py-2 bg-black text-white rounded-full disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
