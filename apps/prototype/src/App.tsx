import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import NewOrder from "./pages/NewOrder";
import OrderHistory from "./pages/OrderHistory";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Signup from "./pages/Signup";
import StudentDashboard from "./pages/StudentDashboard";
import StudentOrderDetail from "./pages/StudentOrderDetail";
import VendorDashboard from "./pages/VendorDashboard";
import VendorOrderDetail from "./pages/VendorOrderDetail";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route element={<AppShell />}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/new" element={<NewOrder />} />
        <Route path="/student/orders" element={<OrderHistory />} />
        <Route path="/student/orders/:orderId" element={<StudentOrderDetail />} />
        <Route path="/student/profile" element={<Profile />} />
        <Route path="/student/settings" element={<Settings />} />

        <Route path="/vendor" element={<VendorDashboard />} />
        <Route path="/vendor/orders" element={<OrderHistory />} />
        <Route path="/vendor/orders/:orderId" element={<VendorOrderDetail />} />
        <Route path="/vendor/profile" element={<Profile />} />
        <Route path="/vendor/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
