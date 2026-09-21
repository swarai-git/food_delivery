import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Store, MapPin, Building, Hash } from "lucide-react";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import { restaurantApi } from "../api/restaurant.api";
import Input from "../components/common/Input";
import Button from "../components/common/Button";

const ApplyOwnerPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    cuisineType: "",
    address: "",
    city: "",
    pincode: "",
  });

  const { mutate: submitApplication, isPending } = useMutation({
    mutationFn: restaurantApi.apply,
    onSuccess: () => {
      toast.success("Application submitted! Awaiting admin approval.");
      navigate("/");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to submit application.");
    },
  });

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.cuisineType || !form.address || !form.city || !form.pincode) {
      return toast.error("Please fill all fields");
    }
    submitApplication(form);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-card p-6 md:p-8">
        <h1 className="text-2xl font-black text-gray-900 mb-2">Become a Restaurant Owner</h1>
        <p className="text-gray-500 mb-8">Submit your restaurant details to partner with us.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Restaurant Name" placeholder="e.g. Bella Italia" icon={Store} value={form.name} onChange={set("name")} />
          <Input label="Cuisine Type" placeholder="e.g. Italian, Continental" icon={Building} value={form.cuisineType} onChange={set("cuisineType")} />
          <Input label="Address" placeholder="Full street address" icon={MapPin} value={form.address} onChange={set("address")} />
          
          <div className="grid grid-cols-2 gap-4">
            <Input label="City" placeholder="City name" icon={MapPin} value={form.city} onChange={set("city")} />
            <Input label="Pincode" placeholder="6 digit code" icon={Hash} value={form.pincode} onChange={set("pincode")} />
          </div>

          <div className="pt-4">
            <Button type="submit" fullWidth size="lg" loading={isPending}>
              Submit Application
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyOwnerPage;
