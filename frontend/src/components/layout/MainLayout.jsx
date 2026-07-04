// src/components/layout/MainLayout.jsx
import Navbar from "./Navbar";

const MainLayout = ({ children }) => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <main>{children}</main>
    <footer className="bg-white border-t border-gray-100 mt-16 py-8">
      <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-400">
        © {new Date().getFullYear()} QuickBite. All rights reserved.
      </div>
    </footer>
  </div>
);

export default MainLayout;