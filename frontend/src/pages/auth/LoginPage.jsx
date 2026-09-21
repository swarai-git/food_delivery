// src/pages/auth/LoginPage.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { useLogin, useResendVerification } from "../../hooks/useAuth";

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const { mutate: login, isPending, error } = useLogin();
  const { mutate: resendVerification, isPending: isResending } = useResendVerification();

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email.";
    if (!form.password) e.password = "Password is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) login(form);
  };

  return (
    <AuthLayout>
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
      <p className="text-gray-500 text-sm mb-7">Sign in to your QuickBite account</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          icon={Mail}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          error={errors.email}
        />

        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className={`input-field pl-10 pr-10 ${errors.password ? "border-red-400" : ""}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
        </div>

        <Button type="submit" fullWidth loading={isPending} size="lg">
          Sign In
        </Button>
      </form>

      {/* Unverified Email State */}
      {error?.response?.data?.message === "EMAIL_NOT_VERIFIED" && (
        <div className="mt-4 p-4 bg-orange-50 rounded-xl border border-orange-100 text-center">
          <p className="text-sm text-orange-800 mb-3 font-medium">
            Your email address is not verified yet.
          </p>
          <button
            type="button"
            onClick={() => resendVerification(form.email)}
            disabled={isResending}
            className="text-sm font-semibold bg-white border border-orange-200 text-orange-600 px-4 py-2 rounded-lg hover:bg-orange-50 disabled:opacity-50 transition-colors"
          >
            {isResending ? "Sending..." : "Resend Verification Email"}
          </button>
        </div>
      )}

      {/* Quick test login buttons */}
      <div className="mt-5 p-3 bg-gray-50 rounded-xl">
        <p className="text-xs text-gray-500 font-medium mb-2">Quick test logins:</p>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: "Customer", email: "customer1@foodapp.com" },
            { label: "Owner", email: "owner1@foodapp.com" },
            { label: "Admin", email: "admin@foodapp.com" },
          ].map((u) => (
            <button
              key={u.label}
              type="button"
              onClick={() => setForm({ email: u.email, password: "Test@1234" })}
              className="text-xs bg-white border border-gray-200 rounded-lg py-1.5 px-2 text-gray-600 hover:border-primary-300 hover:text-primary-600 transition-colors"
            >
              {u.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-center text-sm text-gray-500 mt-5">
        Don't have an account?{" "}
        <Link to="/register" className="text-primary-500 font-semibold hover:underline">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;