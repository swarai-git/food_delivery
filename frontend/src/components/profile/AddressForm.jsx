// src/components/profile/AddressForm.jsx
import { useState } from "react";
import Input from "../common/Input";
import Button from "../common/Button";

const LABELS = ["Home", "Work", "Other"];

const defaultForm = {
  label: "Home", line1: "", line2: "",
  city: "", state: "", pincode: "", isDefault: false,
};

const AddressForm = ({ onSubmit, onCancel, loading, initialValues = {} }) => {
  const [form, setForm] = useState({ ...defaultForm, ...initialValues });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.line1.trim()) e.line1 = "Address line 1 is required.";
    if (!form.city.trim())  e.city  = "City is required.";
    if (!form.state.trim()) e.state = "State is required.";
    if (!/^\d{6}$/.test(form.pincode)) e.pincode = "Enter a valid 6-digit pincode.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Label selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Save as
        </label>
        <div className="flex gap-2">
          {LABELS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setForm((f) => ({ ...f, label: l }))}
              className={`px-4 py-1.5 rounded-lg border text-sm font-medium transition-all ${
                form.label === l
                  ? "border-primary-500 bg-primary-50 text-primary-600"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <Input
        label="Address Line 1"
        placeholder="House no, Street name"
        value={form.line1}
        onChange={set("line1")}
        error={errors.line1}
      />

      <Input
        label="Address Line 2 (optional)"
        placeholder="Landmark, Area"
        value={form.line2}
        onChange={set("line2")}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="City"
          placeholder="Mumbai"
          value={form.city}
          onChange={set("city")}
          error={errors.city}
        />
        <Input
          label="State"
          placeholder="Maharashtra"
          value={form.state}
          onChange={set("state")}
          error={errors.state}
        />
      </div>

      <Input
        label="Pincode"
        placeholder="400001"
        value={form.pincode}
        onChange={set("pincode")}
        error={errors.pincode}
        maxLength={6}
      />

      {/* Default toggle */}
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
          className="w-4 h-4 accent-primary-500"
        />
        <span className="text-sm text-gray-600">Set as default address</span>
      </label>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" fullWidth onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" fullWidth loading={loading}>
          Save Address
        </Button>
      </div>
    </form>
  );
};

export default AddressForm;