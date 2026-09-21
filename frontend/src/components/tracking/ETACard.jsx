// ============================================================
// src/components/tracking/ETACard.jsx
// ============================================================

import { Clock, MapPin, Bike, CheckCircle2 } from "lucide-react";

const ETACard = ({ eta, agentName, status, distanceText }) => {
  if (status === "DELIVERED") {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <CheckCircle2 className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <p className="font-bold text-green-800">Order Delivered!</p>
          <p className="text-sm text-green-600 mt-0.5">Enjoy your meal 😋</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <Bike className="w-4 h-4 text-red-500" />
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm">{agentName ?? "Your delivery agent"}</p>
            <p className="text-xs text-gray-400">is on the way</p>
          </div>
        </div>

        {/* ETA badge */}
        {eta && (
          <div className="bg-red-500 text-white px-3 py-1.5 rounded-xl text-center">
            <p className="text-lg font-black leading-none">{eta.minutes}</p>
            <p className="text-[10px] font-medium opacity-90">min</p>
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="flex gap-3">
        {eta && (
          <>
            <div className="flex-1 bg-gray-50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
              </div>
              <p className="text-sm font-bold text-gray-900">{eta.etaText}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Estimated time</p>
            </div>

            <div className="flex-1 bg-gray-50 rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <MapPin className="w-3.5 h-3.5 text-gray-400" />
              </div>
              <p className="text-sm font-bold text-gray-900">{eta.distanceText}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">Distance away</p>
            </div>
          </>
        )}

        {!eta && (
          <div className="flex-1 bg-gray-50 rounded-xl p-3 text-center">
            <p className="text-xs text-gray-500">Calculating ETA...</p>
          </div>
        )}
      </div>

      {/* Live indicator */}
      <div className="flex items-center gap-1.5 mt-3">
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-xs text-gray-400 font-medium">Live tracking active</span>
      </div>
    </div>
  );
};

export default ETACard;
