// src/pages/NotFoundPage.jsx
import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";
import Button from "../components/common/Button";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* Illustration */}
        <div className="relative mb-8">
          <div className="text-[120px] font-black text-gray-100 leading-none select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl">🍽️</div>
          </div>
        </div>

        {/* Text */}
        <h1 className="text-2xl font-black text-gray-900 mb-2">
          Page not found
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Looks like this page went out for delivery and never came back.
          Let's get you back on track.
        </p>

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft size={15} /> Go Back
          </Button>
          <Button variant="primary" onClick={() => navigate("/")}>
            <Home size={15} /> Browse Restaurants
          </Button>
        </div>

        {/* Brand */}
        <div className="mt-10">
          <p className="text-sm font-black text-gray-400">
            Quick<span className="text-primary-500">Bite</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;