// src/pages/ProfilePage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User, MapPin, Lock, Trash2, Plus,
  Edit2, Check, X, Star, LogOut,
} from "lucide-react";
import MainLayout from "../components/layout/MainLayout";
import AddressCard from "../components/profile/AddressCard";
import AddressForm from "../components/profile/AddressForm";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import { PageSpinner } from "../components/common/Spinner";
import {
  useProfile,
  useUpdateProfile,
  useChangePassword,
  useAddresses,
  useAddAddress,
  useUpdateAddress,
  useDeleteAddress,
  useSetDefaultAddress,
} from "../hooks/useUser";
import { useLogout } from "../hooks/useAuth";
import { formatShortDate } from "../utils/format";
import toast from "react-hot-toast";

// ─── Tab config ──────────────────────────────────────────────
const TABS = [
  { key: "profile",   label: "Profile",   icon: User },
  { key: "addresses", label: "Addresses", icon: MapPin },
  { key: "security",  label: "Security",  icon: Lock },
];

// ─── Profile Tab ─────────────────────────────────────────────
const ProfileTab = ({ user }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const { mutate: updateProfile, isPending } = useUpdateProfile();

  const handleSave = () => {
    if (!form.name.trim() || form.name.length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }
    updateProfile(form, { onSuccess: () => setEditing(false) });
  };

  return (
    <div className="space-y-5">
      {/* Avatar + name card */}
      <div className="bg-white rounded-2xl shadow-card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-black text-primary-500">
              {user?.name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-xl font-black text-gray-900">{user?.name}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
            <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-100 text-primary-600">
              {user?.role?.replace("_", " ")}
            </span>
          </div>
        </div>

        {/* Editable fields */}
        {editing ? (
          <div className="space-y-4">
            <Input
              label="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
            />
            <Input
              label="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit mobile number"
              maxLength={10}
            />
            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => setEditing(false)}>
                <X size={14} /> Cancel
              </Button>
              <Button variant="primary" fullWidth loading={isPending} onClick={handleSave}>
                <Check size={14} /> Save Changes
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <InfoRow label="Full Name"  value={user?.name} />
            <InfoRow label="Email"      value={user?.email} note="Cannot be changed" />
            <InfoRow label="Phone"      value={user?.phone || "Not added"} />
            <InfoRow label="Member Since" value={formatShortDate(user?.createdAt)} />
            <InfoRow label="Total Orders" value={user?._count?.orders || 0} />

            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditing(true)}
              className="mt-2"
            >
              <Edit2 size={14} /> Edit Profile
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const InfoRow = ({ label, value, note }) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
    <span className="text-sm text-gray-500">{label}</span>
    <div className="text-right">
      <span className="text-sm font-medium text-gray-900">{value}</span>
      {note && <p className="text-xs text-gray-400">{note}</p>}
    </div>
  </div>
);

// ─── Addresses Tab ───────────────────────────────────────────
const AddressesTab = () => {
  const { data: addresses, isLoading } = useAddresses();
  const { mutate: addAddress,    isPending: adding    } = useAddAddress();
  const { mutate: updateAddress, isPending: updating  } = useUpdateAddress();
  const { mutate: deleteAddress, isPending: deleting  } = useDeleteAddress();
  const { mutate: setDefault,    isPending: settingDefault } = useSetDefaultAddress();

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId,   setEditingId]   = useState(null);
  const [editForm,    setEditForm]    = useState(null);

  if (isLoading) return <PageSpinner />;

  const handleAdd = (data) => {
    addAddress(data, { onSuccess: () => setShowAddForm(false) });
  };

  const handleEdit = (addr) => {
    setEditingId(addr.id);
    setEditForm({
      label: addr.label, line1: addr.line1, line2: addr.line2 || "",
      city: addr.city, state: addr.state, pincode: addr.pincode,
      isDefault: addr.isDefault,
    });
  };

  const handleUpdate = (data) => {
    updateAddress(
      { id: editingId, data },
      { onSuccess: () => { setEditingId(null); setEditForm(null); } }
    );
  };

  return (
    <div className="space-y-4">
      {/* Add new button */}
      {!showAddForm && (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full border-2 border-dashed border-gray-300 rounded-2xl p-4 flex items-center justify-center gap-2 text-gray-500 hover:border-primary-400 hover:text-primary-500 transition-colors"
        >
          <Plus size={18} /> Add New Address
        </button>
      )}

      {/* Add form */}
      {showAddForm && (
        <div className="bg-white rounded-2xl shadow-card p-5">
          <p className="font-bold text-gray-900 mb-4">Add New Address</p>
          <AddressForm
            onSubmit={handleAdd}
            onCancel={() => setShowAddForm(false)}
            loading={adding}
          />
        </div>
      )}

      {/* Address list */}
      {addresses?.length === 0 && !showAddForm ? (
        <div className="text-center py-12 text-gray-400">
          <MapPin size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No saved addresses yet.</p>
        </div>
      ) : (
        addresses?.map((addr) => (
          <div key={addr.id}>
            {/* Edit form inline */}
            {editingId === addr.id ? (
              <div className="bg-white rounded-2xl shadow-card p-5">
                <p className="font-bold text-gray-900 mb-4">Edit Address</p>
                <AddressForm
                  initialValues={editForm}
                  onSubmit={handleUpdate}
                  onCancel={() => { setEditingId(null); setEditForm(null); }}
                  loading={updating}
                />
              </div>
            ) : (
              <AddressCard
                address={addr}
                action={
                  <div className="flex items-center gap-2 flex-wrap">
                    {!addr.isDefault && (
                      <button
                        onClick={() => setDefault(addr.id)}
                        disabled={settingDefault}
                        className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium"
                      >
                        <Star size={11} fill="currentColor" /> Set Default
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(addr)}
                      className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary-500 font-medium ml-auto"
                    >
                      <Edit2 size={11} /> Edit
                    </button>
                    <button
                      onClick={() => deleteAddress(addr.id)}
                      disabled={deleting}
                      className="flex items-center gap-1 text-xs text-red-400 hover:text-red-500 font-medium"
                    >
                      <Trash2 size={11} /> Delete
                    </button>
                  </div>
                }
              />
            )}
          </div>
        ))
      )}
    </div>
  );
};

// ─── Security Tab ────────────────────────────────────────────
const SecurityTab = () => {
  const navigate = useNavigate();
  const { mutate: changePassword, isPending: changingPwd } = useChangePassword();
  const { mutate: logout } = useLogout();

  const [pwdForm, setPwdForm] = useState({
    currentPassword: "", newPassword: "", confirmPassword: "",
  });
  const [pwdErrors, setPwdErrors] = useState({});
  const [showDeactivate, setShowDeactivate] = useState(false);
  const [deactivatePassword, setDeactivatePassword] = useState("");

  const validatePwd = () => {
    const e = {};
    if (!pwdForm.currentPassword) e.currentPassword = "Current password is required.";
    if (!pwdForm.newPassword) e.newPassword = "New password is required.";
    else if (pwdForm.newPassword.length < 8) e.newPassword = "At least 8 characters.";
    else if (!/[A-Z]/.test(pwdForm.newPassword)) e.newPassword = "Must include an uppercase letter.";
    else if (!/[0-9]/.test(pwdForm.newPassword)) e.newPassword = "Must include a number.";
    if (pwdForm.newPassword !== pwdForm.confirmPassword) e.confirmPassword = "Passwords do not match.";
    setPwdErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!validatePwd()) return;
    changePassword(
      { currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword },
      {
        onSuccess: () => {
          setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
          setTimeout(() => { logout(); }, 1500);
        },
      }
    );
  };

  return (
    <div className="space-y-5">
      {/* Change password */}
      <div className="bg-white rounded-2xl shadow-card p-5">
        <div className="flex items-center gap-2 mb-5">
          <Lock size={16} className="text-primary-500" />
          <h3 className="font-bold text-gray-900">Change Password</h3>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            placeholder="••••••••"
            value={pwdForm.currentPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
            error={pwdErrors.currentPassword}
          />
          <Input
            label="New Password"
            type="password"
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            value={pwdForm.newPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
            error={pwdErrors.newPassword}
          />
          <Input
            label="Confirm New Password"
            type="password"
            placeholder="Repeat new password"
            value={pwdForm.confirmPassword}
            onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
            error={pwdErrors.confirmPassword}
          />
          <Button type="submit" variant="primary" loading={changingPwd}>
            Update Password
          </Button>
        </form>

        <div className="mt-4 p-3 bg-yellow-50 rounded-xl text-xs text-yellow-700">
          ⚠️ Changing your password will log you out of all devices.
        </div>
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-2xl shadow-card p-5 border border-red-100">
        <h3 className="font-bold text-red-600 mb-1">Danger Zone</h3>
        <p className="text-sm text-gray-500 mb-4">
          Deactivating your account will remove access. Your order history will be preserved.
        </p>

        {!showDeactivate ? (
          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeactivate(true)}
          >
            <Trash2 size={14} /> Deactivate Account
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-medium text-red-700">
              Enter your password to confirm deactivation:
            </p>
            <Input
              type="password"
              placeholder="Your password"
              value={deactivatePassword}
              onChange={(e) => setDeactivatePassword(e.target.value)}
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={() => { setShowDeactivate(false); setDeactivatePassword(""); }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                fullWidth
                disabled={!deactivatePassword}
                onClick={() => toast.error("Deactivation available in production only.")}
              >
                Confirm Deactivate
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Main ProfilePage ────────────────────────────────────────
const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const { data: user, isLoading } = useProfile();

  if (isLoading) return <MainLayout><PageSpinner /></MainLayout>;

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-black text-gray-900 mb-6">My Account</h1>

        <div className="flex flex-col sm:flex-row gap-5">

          {/* Sidebar tabs */}
          <aside className="sm:w-48 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-card overflow-hidden">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium transition-colors border-b border-gray-100 last:border-0 ${
                      activeTab === tab.key
                        ? "bg-primary-50 text-primary-600 border-l-2 border-l-primary-500"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={16} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Tab content */}
          <div className="flex-1 min-w-0">
            {activeTab === "profile"   && <ProfileTab user={user} />}
            {activeTab === "addresses" && <AddressesTab />}
            {activeTab === "security"  && <SecurityTab />}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default ProfilePage;