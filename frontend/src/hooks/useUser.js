// ============================================================
// src/hooks/useUser.js
// ============================================================

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { userApi } from "../api/user.api";
import useAuthStore from "../store/authStore";

export const useProfile = () => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: () => userApi.getProfile().then((r) => r.data.data.user),
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { updateUser } = useAuthStore();

  return useMutation({
    mutationFn: userApi.updateProfile,
    onSuccess: ({ data }) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      updateUser(data.data.user);
      toast.success("Profile updated.");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Update failed."),
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: userApi.changePassword,
    onSuccess: () => toast.success("Password changed. Please log in again."),
    onError: (err) => toast.error(err.response?.data?.message || "Failed to change password."),
  });
};

export const useAddresses = () => {
  return useQuery({
    queryKey: ["addresses"],
    queryFn: () => userApi.getAddresses().then((r) => r.data.data.addresses),
  });
};

export const useAddAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userApi.addAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Address added.");
    },
    onError: (err) => toast.error(err.response?.data?.message || "Failed to add address."),
  });
};

export const useUpdateAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => userApi.updateAddress(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address updated.");
    },
  });
};

export const useDeleteAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userApi.deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Address deleted.");
    },
  });
};

export const useSetDefaultAddress = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userApi.setDefaultAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      toast.success("Default address updated.");
    },
  });
};