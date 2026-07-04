// src/pages/auth/RegisterPage.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Lock, User, Phone, Eye, EyeOff } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { useRegister } from "../../hooks/useAuth";

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", role: "CUSTOMER",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const { mutate: register, isPending } = useRegister();

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.length < 2) e.name = "Name must be at least 2 characters.";
    if (!form.email) e.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email.";
    if (!form.password) e.password = "Password is required.";
    else if (form.password.length < 8) e.password = "At least 8 characters.";
    else if (!/[A-Z]/.test(form.password)) e.password = "Must include an uppercase letter.";
    else if (!/[0-9]/.test(form.password)) e.password = "Must include a number.";
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) e.phone = "Enter a valid 10-digit mobile number.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) register(form);
  };

  return (
    <AuthLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Create account</h1>
      <p className="text-gray-500 text-sm mb-6">Join QuickBite and order your favourite food</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Full name" placeholder="John Doe" icon={User}
          value={form.name} onChange={set("name")} error={errors.name} />

        <Input label="Email address" type="email" placeholder="you@example.com" icon={Mail}
          value={form.email} onChange={set("email")} error={errors.email} />

        <Input label="Phone number (optional)" type="tel" placeholder="9876543210" icon={Phone}
          value={form.phone} onChange={set("phone")} error={errors.phone} />

        {/* Password */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              value={form.password}
              onChange={set("password")}
              className={`input-field pl-10 pr-10 ${errors.password ? "border-red-400" : ""}`}
            />
            <button type="button" onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
        </div>

        {/* Role */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">I am a</label>
          <div className="grid grid-cols-2 gap-2">
            {["CUSTOMER", "RESTAURANT_OWNER"].map((r) => (
              <button key={r} type="button"
                onClick={() => setForm({ ...form, role: r })}
                className={`py-2.5 px-4 rounded-xl border-2 text-sm font-medium transition-all ${
                  form.role === r
                    ? "border-primary-500 bg-primary-50 text-primary-600"
                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                }`}
              >
                {r === "CUSTOMER" ? "🧑 Customer" : "🍽 Restaurant Owner"}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" fullWidth loading={isPending} size="lg">
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-5">
        Already have an account?{" "}
        <Link to="/login" className="text-primary-500 font-semibold hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;