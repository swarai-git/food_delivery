// src/components/common/Spinner.jsx
const Spinner = ({ size = "md", className = "" }) => {
  const sizes = { sm: "h-4 w-4", md: "h-8 w-8", lg: "h-12 w-12" };
  return (
    <div className={`${sizes[size]} animate-spin rounded-full border-2 border-gray-200 border-t-primary-500 ${className}`} />
  );
};

export const PageSpinner = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <Spinner size="lg" />
  </div>
);

export default Spinner;