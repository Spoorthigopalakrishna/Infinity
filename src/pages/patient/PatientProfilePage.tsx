import React, { useState } from "react";
import ProfilePage from '@/components/profile/ProfilePage';

/**
 * Patient Profile Page
 * Displays patient user profile with authentication-aware data
 * Uses generic ProfilePage component from shared components
 */

const PatientProfilePage = () => {

    // Simple Patient Consent Form (No Interface, Beginner Friendly)
    // React + TypeScript + Tailwind CSS

    const [formData, setFormData] = useState({
        hospitalName: "",
        address: "",
        contact: "",
        patientName: "",
        ageGender: "",
        uhid: "",
        patientAddress: "",
        patientContact: "",
        procedureName: "",
        diagnosis: "",
        doctorName: "",
        procedureDate: "",
        anesthesiaConsent: false,
        bloodTransfusion: "",
    });

    const handleChange = (e: any) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === "checkbox" ? checked : value,
        });
    };

    const handleSubmit = (e: any) => {
        e.preventDefault();
        console.log(formData);
        alert("Consent form submitted successfully");
    };

    return (
        <>
            <div className="min-h-screen bg-gray-100 p-6"> <form
                onSubmit={handleSubmit}
                className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow"
            > <h1 className="text-2xl font-bold text-center mb-6">
                    Patient Consent Form for Surgical / Medical Procedure </h1>

                ```
                {/* Hospital Details */}
                <h2 className="font-semibold mb-2">Hospital Details</h2>
                <input name="hospitalName" placeholder="Hospital / Clinic Name" className="input" onChange={handleChange} />
                <input name="address" placeholder="Address" className="input" onChange={handleChange} />
                <input name="contact" placeholder="Contact Number" className="input" onChange={handleChange} />

                {/* Patient Information */}
                <h2 className="font-semibold mt-6 mb-2">Patient Information</h2>
                <input name="patientName" placeholder="Patient Name" className="input" onChange={handleChange} />
                <input name="ageGender" placeholder="Age / Gender" className="input" onChange={handleChange} />
                <input name="uhid" placeholder="Patient ID / UHID" className="input" onChange={handleChange} />
                <textarea name="patientAddress" placeholder="Address" className="input" onChange={handleChange} />
                <input name="patientContact" placeholder="Contact Number" className="input" onChange={handleChange} />

                {/* Procedure Details */}
                <h2 className="font-semibold mt-6 mb-2">Procedure Details</h2>
                <input name="procedureName" placeholder="Procedure / Surgery Name" className="input" onChange={handleChange} />
                <input name="diagnosis" placeholder="Diagnosis / Medical Condition" className="input" onChange={handleChange} />
                <input name="doctorName" placeholder="Doctor / Surgeon Name" className="input" onChange={handleChange} />
                <input type="date" name="procedureDate" className="input" onChange={handleChange} />

                {/* Anesthesia Consent */}
                <div className="mt-6">
                    <label className="flex items-center gap-2">
                        <input type="checkbox" name="anesthesiaConsent" onChange={handleChange} />
                        I consent to anesthesia as required
                    </label>
                </div>

                {/* Blood Transfusion Consent */}
                <div className="mt-6">
                    <p className="font-semibold mb-2">Blood Transfusion Consent</p>
                    <label className="mr-4">
                        <input type="radio" name="bloodTransfusion" value="Yes" onChange={handleChange} /> Yes
                    </label>
                    <label>
                        <input type="radio" name="bloodTransfusion" value="No" onChange={handleChange} /> No
                    </label>
                </div>

                {/* Declaration */}
                <p className="text-sm text-gray-600 mt-6">
                    I declare that I have read and understood this consent form and agree voluntarily.
                </p>

                <button
                    type="submit"
                    className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
                >
                    Submit Consent
                </button>
            </form>

                <style>{`.input {
                        width: 100%;
                        margin-bottom: 10px;
                        padding: 10px;
                        border: 1px solid #d1d5db;
                        border-radius: 8px;}`}
                </style>
            </div>

        </>


    );
};

export default PatientProfilePage;
