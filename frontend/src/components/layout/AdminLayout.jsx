// src/components/layout/AdminLayout.jsx
import Navbar from "./Navbar";
import AdminSidebar from "../admin/AdminSidebar";

const AdminLayout = ({ children }) => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex gap-6">
        <AdminSidebar />
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  </div>
);

export default AdminLayout;