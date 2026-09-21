import { useState, useEffect } from "react";
import { Bell, Check, Trash2, CheckCircle2, XCircle, Bike, MapPin, CreditCard, RefreshCw } from "lucide-react";
import { useNotifications, useMarkAsRead, useMarkAllAsRead } from "../../hooks/useNotifications";
import { getSocket } from "../../socket/socketClient";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

// Helper to get an icon based on notification type
const getNotificationIcon = (type) => {
  switch (type) {
    case "ORDER_CONFIRMED":
    case "ORDER_DELIVERED":
      return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    case "ORDER_CANCELLED":
      return <XCircle className="w-5 h-5 text-red-500" />;
    case "DELIVERY_PARTNER_ASSIGNED":
    case "ORDER_OUT_FOR_DELIVERY":
      return <Bike className="w-5 h-5 text-orange-500" />;
    case "PAYMENT_FAILED":
      return <CreditCard className="w-5 h-5 text-red-500" />;
    case "REFUND_PROCESSED":
      return <RefreshCw className="w-5 h-5 text-blue-500" />;
    default:
      return <Bell className="w-5 h-5 text-gray-500" />;
  }
};

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { data, isLoading } = useNotifications(1, 10); // Fetch top 10 for bell
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();
  const socket = getSocket();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  // Listen for real-time notifications via Socket
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = (notificationData) => {
      // Create a nice custom toast
      toast.custom((t) => (
        <div
          className={`${
            t.visible ? 'animate-enter' : 'animate-leave'
          } max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}
        >
          <div className="flex-1 w-0 p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 pt-0.5">
                {getNotificationIcon(notificationData.type)}
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-bold text-gray-900">
                  {notificationData.title}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {notificationData.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      ), { duration: 4000 });
      
      // Invalidate queries to fetch the fresh list & update unread count
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, [socket, queryClient]);

  const handleToggle = () => setIsOpen(!isOpen);

  const handleMarkRead = (id, e) => {
    e.stopPropagation();
    markAsRead.mutate(id);
  };

  const handleMarkAllRead = () => {
    markAllAsRead.mutate();
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      markAsRead.mutate(notification.id);
    }
    setIsOpen(false);
    
    // Navigate if there is an orderId
    if (notification.orderId) {
      navigate(`/orders/${notification.orderId}`);
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={handleToggle}
        className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition relative focus:outline-none"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center w-5 h-5 text-[10px] font-bold text-white bg-orange-500 rounded-full border-2 border-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 md:w-96 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-white">
            <h3 className="font-bold text-lg text-gray-900">Notifications</h3>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllRead}
                disabled={markAllAsRead.isPending}
                className="text-xs font-semibold text-orange-600 hover:text-orange-700 transition"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-[400px] overflow-y-auto">
            {isLoading ? (
              <div className="p-6 text-center text-sm text-gray-500">Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <div className="px-6 py-10 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                  <Bell className="w-8 h-8 text-gray-300" />
                </div>
                <h4 className="text-gray-900 font-bold mb-1">No notifications yet</h4>
                <p className="text-sm text-gray-500">
                  When you have important updates about your orders, they'll appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    onClick={() => handleNotificationClick(notification)}
                    className={`p-4 transition hover:bg-gray-50 cursor-pointer flex gap-4 ${
                      notification.isRead ? "bg-white" : "bg-orange-50/40"
                    }`}
                  >
                    <div className="flex-shrink-0 mt-1">
                       {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm ${notification.isRead ? "text-gray-700" : "font-bold text-gray-900"}`}>
                          {notification.title}
                        </p>
                        {!notification.isRead && (
                          <div className="w-2 h-2 rounded-full bg-orange-500 flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className={`text-xs mt-1 line-clamp-2 ${notification.isRead ? "text-gray-500" : "text-gray-600"}`}>
                        {notification.message}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-2 font-medium">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-100 bg-gray-50/50 text-center">
              <span className="text-xs font-medium text-gray-500">Showing recent notifications</span>
            </div>
          )}
        </div>
      )}
      
      {/* Click outside overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default NotificationBell;
