// src/components/admin/StatCard.jsx
import { TrendingUp, TrendingDown } from "lucide-react";

const StatCard = ({ label, value, sub, icon: Icon, color = "primary", trend }) => {
  const colors = {
    primary: { bg: "bg-primary-50", icon: "bg-primary-500",  text: "text-primary-600" },
    green:   { bg: "bg-green-50",   icon: "bg-green-500",    text: "text-green-600"   },
    blue:    { bg: "bg-blue-50",    icon: "bg-blue-500",     text: "text-blue-600"    },
    purple:  { bg: "bg-purple-50",  icon: "bg-purple-500",   text: "text-purple-600"  },
    orange:  { bg: "bg-orange-50",  icon: "bg-orange-500",   text: "text-orange-600"  },
  };

  const c = colors[color] || colors.primary;

  return (
    <div className={`${c.bg} rounded-2xl p-5`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 ${c.icon} rounded-xl flex items-center justify-center`}>
          <Icon size={20} className="text-white" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-semibold ${
            trend >= 0 ? "text-green-600" : "text-red-500"
          }`}>
            {trend >= 0
              ? <TrendingUp size={13} />
              : <TrendingDown size={13} />
            }
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-black text-gray-900">{value}</p>
      <p className={`text-sm font-semibold ${c.text} mt-0.5`}>{label}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
};

export default StatCard;