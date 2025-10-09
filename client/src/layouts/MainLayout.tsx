import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";
import { useApiNotificationStore } from "../stores/apiNotificationStore";
import { useRole } from "../hooks/useRole";
import { useSocket } from "../hooks/useSocket";
import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  ShoppingBag,
  ShoppingCart,
  MessageSquare,
  Calendar,
  Upload,
  Link2,
  LogOut,
  Menu,
  X,
  Bell,
  AlertTriangle,
} from "lucide-react";
import { useState, useEffect } from "react";
import NotificationPanel from "../components/NotificationPanel";
import AdminBadge from "../components/AdminBadge";
import Modal from "../components/Modal";

const MainLayout = () => {
  const { user, logout } = useAuthStore();
  const { notifications, fetchNotifications, addNotification } =
    useApiNotificationStore();
  const { isAdmin } = useRole();
  const socket = useSocket();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Listen for real-time notifications via Socket.io
  useEffect(() => {
    if (socket && user) {
      // Join user's personal notification room
      socket.emit("joinNotificationRoom", user.id);

      // Listen for new notifications
      socket.on("newNotification", (notification: any) => {
        console.log("📬 Received real-time notification:", notification);
        addNotification(notification);
      });

      return () => {
        socket.off("newNotification");
      };
    }
  }, [socket, user, addNotification]);

  // Update unread count when notifications change
  useEffect(() => {
    if (notifications && Array.isArray(notifications)) {
      const unread = notifications.filter((n) => !n.read).length;
      setUnreadCount(unread);
    }
  }, [notifications]);

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    logout();
    setShowLogoutModal(false);
    navigate("/login");
  };

  const navItems = [
    {
      path: "/dashboard",
      icon: LayoutDashboard,
      label: "Dashboard",
      roles: ["admin", "user"],
    },
    {
      path: "/tasks",
      icon: CheckSquare,
      label: "Tasks",
      roles: ["admin", "user"],
    },
    { path: "/blog", icon: BookOpen, label: "Blog", roles: ["admin", "user"] },
    {
      path: "/products",
      icon: ShoppingBag,
      label: "Products",
      roles: ["admin", "user"],
    },
    { path: "/cart", icon: ShoppingCart, label: "Cart", roles: ["user"] }, // Only users
    {
      path: "/chat",
      icon: MessageSquare,
      label: "Chat",
      roles: ["admin", "user"],
    },
    {
      path: "/events",
      icon: Calendar,
      label: "Events",
      roles: ["admin", "user"],
    },
    { path: "/files", icon: Upload, label: "Files", roles: ["admin", "user"] },
    { path: "/urls", icon: Link2, label: "URLs", roles: ["admin", "user"] },
  ];

  // Filter navigation items based on user role
  const filteredNavItems = navItems.filter((item) =>
    item.roles.includes(user?.role || "user")
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm fixed w-full top-0 z-30">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="text-xl font-bold text-primary-600">
              Task Manager Pro
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setNotificationPanelOpen(!notificationPanelOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg relative"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                {user?.username?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="hidden sm:flex flex-col items-start">
                <span className="font-medium">{user?.username}</span>
                {isAdmin && <AdminBadge />}
              </div>
            </div>
            <button
              onClick={handleLogoutClick}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 hover:text-red-600"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-16 bottom-0 w-64 bg-white shadow-lg transition-transform duration-300 z-20 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <nav className="p-4 space-y-2">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 mt-16 p-6">
        <Outlet />
      </main>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-10 lg:hidden animate-fadeIn"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Notification Panel */}
      <NotificationPanel
        isOpen={notificationPanelOpen}
        onClose={() => setNotificationPanelOpen(false)}
      />

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Confirm Logout"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <AlertTriangle className="text-yellow-600" size={24} />
            <p className="text-gray-700">Are you sure you want to logout?</p>
          </div>

          <div className="flex gap-3">
            <button onClick={confirmLogout} className="btn-danger flex-1">
              <LogOut size={20} className="inline mr-2" />
              Yes, Logout
            </button>
            <button
              onClick={() => setShowLogoutModal(false)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MainLayout;
