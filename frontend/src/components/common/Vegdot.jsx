// src/components/common/VegBadge.jsx
// The green/red square dot indicator used in Indian food apps

const VegDot = ({ isVeg, size = "md" }) => {
  const sizes = { sm: "w-3 h-3", md: "w-4 h-4", lg: "w-5 h-5" };
  const dotSizes = { sm: "w-1.5 h-1.5", md: "w-2 h-2", lg: "w-2.5 h-2.5" };

  return (
    <div
      className={`${sizes[size]} border-2 flex items-center justify-center flex-shrink-0 rounded-sm ${
        isVeg ? "border-green-600" : "border-red-600"
      }`}
    >
      <div
        className={`${dotSizes[size]} rounded-full ${
          isVeg ? "bg-green-600" : "bg-red-600"
        }`}
      />
    </div>
  );
};

export default VegDot;