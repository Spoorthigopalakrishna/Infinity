import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { AppointmentProvider } from "@/contexts/AppointmentContext";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

// Role-specific layouts
import AdminDashboardLayout from "@/components/layout/AdminDashboardLayout";
import DoctorDashboardLayout from "@/components/layout/DoctorDashboardLayout";
import StaffDashboardLayout from "@/components/layout/StaffDashboardLayout";
import PatientDashboardLayout from "@/components/layout/PatientDashboardLayout";

// Auth pages
import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import RegisterPage from "@/pages/RegisterPage";

// Admin pages
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminUsersPage from "@/pages/admin/AdminUsersPage";
import AdminProfilePage from "@/pages/admin/AdminProfilePage";
import AdminAppointmentsPage from "@/pages/admin/AdminAppointmentsPage";
import AdminReportsPage from "@/pages/admin/AdminReportsPage";


// Doctor pages
import DoctorDashboard from "@/pages/doctor/DoctorDashboard";
import DoctorSchedulePage from "@/pages/doctor/DoctorSchedulePage";
import DoctorPatientsPage from "@/pages/doctor/DoctorPatientsPage";
import PatientEditPage from "@/pages/doctor/PatientEditPage";
import DoctorAppointmentsPage from "@/pages/doctor/DoctorAppointmentsPage";
import DoctorRecordsPage from "@/pages/doctor/DoctorRecordsPage";
import DoctorProfilePage from "@/pages/doctor/DoctorProfilePage";
import RemindersManagementPage from "@/pages/doctor/RemindersManagementPage";
import DoctorQueuePage from "@/pages/doctor/DoctorQueuePage";

// Staff pages
import StaffDashboard from "@/pages/staff/StaffDashboard";
import StaffProfilePage from "@/pages/staff/StaffProfilePage";
import StaffSupportPage from "@/pages/staff/StaffSupportPage";
import PatientQueuePage from "@/pages/staff/PatientQueuePage";

// Patient pages
import PatientDashboard from "@/pages/patient/PatientDashboard";
import InteractiveCalendarDemoPage from '@/pages/InteractiveCalendarDemo';
import PatientAppointmentsPage from "@/pages/patient/PatientAppointmentsPage";
import BookAppointmentPage from "@/pages/patient/BookAppointmentPage";
import PatientSymptomCheckerPage from '@/pages/patient/PatientSymptomCheckerPage';
import PatientRecordsPage from "@/pages/patient/PatientRecordsPage";
import PatientMedicalRecordsPage from "@/pages/patient/PatientMedicalRecordsPage";
import PatientProfilePage from "@/pages/patient/PatientProfilePage";
import PrivacyDataControlPage from "@/pages/patient/PrivacyDataControlPage";
import MedicalImagingPage from "@/pages/patient/MedicalImagingPage";
import RiskPredictionPage from "@/pages/patient/RiskPredictionPage";
import NotFound from "./pages/NotFound";
import PatientProfileCompletionPage from "./pages/PatientProfileCompletionPage";

// Chat feature
import ChatPage from "@/pages/chat/ChatPage";

const queryClient = new QueryClient();

/**
 * Main Application Router
 * 
 * Structure:
 * - Public routes: /login, /signup, /register (no authentication required)
 * - Admin routes: /admin/* (role: admin only)
 * - Doctor routes: /doctor/* (role: doctor only)
 * - Patient routes: /patient/* (role: patient only)
 * 
 * Each role has:
 * 1. Protected access via ProtectedRoute component
 * 2. Role-specific dashboard layout
 * 3. Role-specific navigation in sidebar/header
 * 4. Role-specific pages and features
 * 
 * Authentication flow:
 * - User logs in via AuthContext
 * - AuthContext redirects to role-specific dashboard
 * - ProtectedRoute validates role access
 * - Dashboard layout provides navigation UI
 */
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppointmentProvider>
            <main id="main-content" role="main">
              <Routes>
                {/* ==================== Public Routes ==================== */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* ==================== Admin Dashboard Routes ==================== */}
                {/* 
                Admin Portal Features:
                - User management (AdminUsersPage)
                - Dashboard overview (AdminDashboard)
                - Profile management (AdminProfilePage)
                - Reports (future expansion)
                - Appointments oversight (future expansion)
              */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminDashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="profile" element={<AdminProfilePage />} />
                  <Route path="settings" element={<AdminProfilePage />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="appointments" element={<AdminAppointmentsPage />} />
                </Route>


                {/* ==================== Doctor Dashboard Routes ==================== */}
                {/* 
                Doctor Portal Features:
                - Schedule management (DoctorSchedulePage)
                - Patient list (DoctorPatientsPage)
                - Appointment management (DoctorAppointmentsPage)
                - Patient records (DoctorRecordsPage)
                - Profile management (DoctorProfilePage)
              */}
                <Route
                  path="/doctor"
                  element={
                    <ProtectedRoute allowedRoles={["doctor"]}>
                      <DoctorDashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DoctorDashboard />} />
                  <Route path="schedule" element={<DoctorSchedulePage />} />
                  <Route path="patients" element={<DoctorPatientsPage />} />
                  <Route path="patients/:id/edit" element={<PatientEditPage />} />
                  <Route path="appointments" element={<DoctorAppointmentsPage />} />
                  <Route path="queue" element={<DoctorQueuePage />} />
                  <Route path="reminders" element={<RemindersManagementPage />} />
                  <Route path="messages" element={<ChatPage />} />
                  <Route path="records" element={<DoctorRecordsPage />} />
                  <Route path="profile" element={<DoctorProfilePage />} />
                  <Route path="settings" element={<DoctorProfilePage />} />
                </Route>

                {/* ==================== Staff Dashboard Routes ==================== */}
                {/* 
                Staff Portal Features:
                - Patient queue management (PatientQueuePage)
                - Support ticket handling (StaffSupportPage)
                - Profile management (StaffProfilePage)
              */}
                <Route
                  path="/staff"
                  element={
                    <ProtectedRoute allowedRoles={["staff"]}>
                      <StaffDashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<StaffDashboard />} />
                  <Route path="queue" element={<PatientQueuePage />} />
                  <Route path="support" element={<StaffSupportPage />} />
                  <Route path="profile" element={<StaffProfilePage />} />
                  <Route path="settings" element={<StaffProfilePage />} />
                </Route>

                {/* ==================== Patient Dashboard Routes ==================== */}
                {/* 
                Patient Portal Features:
                - View appointments (PatientAppointmentsPage)
                - Book appointments (BookAppointmentPage)
                - Medical records (PatientRecordsPage)
                - Profile management (PatientProfilePage)
              */}
                <Route
                  path="/patient"
                  element={
                    <ProtectedRoute allowedRoles={["patient"]}>
                      <PatientDashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="interactive-calendar" element={<InteractiveCalendarDemoPage />} />
                  <Route index element={<PatientDashboard />} />
                  <Route path="symptom-checker" element={<PatientSymptomCheckerPage />} />
                  <Route path="imaging" element={<MedicalImagingPage />} />
                  <Route path="risk-prediction" element={<RiskPredictionPage />} />
                  <Route path="appointments" element={<PatientAppointmentsPage />} />
                  <Route path="appointments/book" element={<BookAppointmentPage />} />
                  <Route path="messages" element={<ChatPage />} />
                  <Route path="records" element={<PatientRecordsPage />} />
                  <Route path="medical-records" element={<PatientMedicalRecordsPage />} />
                  <Route path="profile" element={<PatientProfilePage />} />
                  <Route path="settings" element={<PatientProfilePage />} />
                  <Route path="privacy" element={<PrivacyDataControlPage />} />
                </Route>

                {/* ==================== Patient Profile Completion Route ==================== */}
                <Route path="/complete-profile" element={<PatientProfileCompletionPage />} />

                {/* ==================== Catch-all Route ==================== */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </AppointmentProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
