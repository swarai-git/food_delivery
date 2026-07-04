// src/components/layout/AuthLayout.jsx
import { Link } from "react-router-dom";

const AuthLayout = ({ children }) => (
  <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-orange-50 flex items-center justify-center px-4 py-12">
    <div className="w-full max-w-md">
      {/* Logo */}
      <div className="text-center mb-8">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
            <span className="text-white font-black text-lg">Q</span>
          </div>
          <span className="text-2xl font-black text-gray-900">
            Quick<span className="text-primary-500">Bite</span>
          </span>
        </Link>
      </div>
      {/* Card */}
      <div className="bg-white rounded-2xl shadow-card p-8">
        {children}
      </div>
    </div>
  </div>
);

export default AuthLayout;