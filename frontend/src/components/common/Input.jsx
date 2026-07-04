// src/components/common/Input.jsx
const Input = ({ label, error, icon: Icon, className = "", ...props }) => (
  <div className="w-full">
    {label && <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>}
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <Icon size={18} />
        </div>
      )}
      <input
        className={`input-field ${Icon ? "pl-10" : ""} ${error ? "border-red-400 focus:border-red-400 focus:ring-red-100" : ""} ${className}`}
        {...props}
      />
    </div>
    {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
  </div>
);

export default Input;