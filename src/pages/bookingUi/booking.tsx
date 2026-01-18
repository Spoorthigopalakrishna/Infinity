import React, { useState } from "react";

// Simple Medical Appointment Booking UI
// Tech: React + TypeScript + Tailwind CSS

interface Doctor {
  id: number;
  name: string;
  specialization: string;
  availableSlots: string[];
}

const doctorsData: Doctor[] = [
  {
    id: 1,
    name: "Dr. A. Sharma",
    specialization: "Cardiologist",
    availableSlots: ["10:00 AM", "11:30 AM", "02:00 PM"],
  },
  {
    id: 2,
    name: "Dr. P. Verma",
    specialization: "Dermatologist",
    availableSlots: ["09:30 AM", "01:00 PM", "04:00 PM"],
  },
];

const BookingUI: React.FC = () => {
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [patientName, setPatientName] = useState<string>("");

  const handleBooking = () => {
    if (!selectedDoctor || !selectedSlot || !patientName) {
      alert("Please fill all details");
      return;
    }

    alert(
      `Appointment booked!\n\nPatient: ${patientName}\nDoctor: ${selectedDoctor.name}\nTime: ${selectedSlot}`
    );

    // Reset form
    setPatientName("");
    setSelectedDoctor(null);
    setSelectedSlot("");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-center text-blue-600 mb-6">
          Book Medical Appointment
        </h1>

        {/* Patient Name */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Patient Name
          </label>
          <input
            type="text"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 p-2 focus:ring-2 focus:ring-blue-500"
            placeholder="Enter patient name"
          />
        </div>

        {/* Doctor Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Select Doctor
          </label>
          <select
            className="mt-1 w-full rounded-lg border border-gray-300 p-2"
            onChange={(e) =>
              setSelectedDoctor(
                doctorsData.find((d) => d.id === Number(e.target.value)) || null
              )
            }
          >
            <option value="">Choose doctor</option>
            {doctorsData.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name} - {doc.specialization}
              </option>
            ))}
          </select>
        </div>

        {/* Slot Selection */}
        {selectedDoctor && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Available Slots
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              {selectedDoctor.availableSlots.map((slot) => (
                <button
                  key={slot}
                  onClick={() => setSelectedSlot(slot)}
                  className={`px-3 py-2 rounded-lg border text-sm transition ${
                    selectedSlot === slot
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-700 hover:bg-blue-100"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Book Button */}
        <button
          onClick={handleBooking}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
        >
          Confirm Booking
        </button>
      </div>
    </div>
  );
};

export default BookingUI;
