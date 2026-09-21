import axiosInstance from "./axiosInstance";

export const getNotifications = async (page = 1, limit = 20) => {
  const response = await axiosInstance.get(`/notifications?page=${page}&limit=${limit}`);
  return response.data.data;
};

export const markNotificationAsRead = async (id) => {
  const response = await axiosInstance.patch(`/notifications/${id}/read`);
  return response.data.data;
};

export const markAllNotificationsAsRead = async () => {
  const response = await axiosInstance.patch("/notifications/read-all");
  return response.data;
};
