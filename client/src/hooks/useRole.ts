import { useAuthStore } from "../stores/authStore";

export const useRole = () => {
  const { user } = useAuthStore();

  const isAdmin = user?.role === "admin";
  const isUser = user?.role === "user";

  const hasRole = (...roles: string[]) => {
    return user?.role && roles.includes(user.role);
  };

  return {
    isAdmin,
    isUser,
    hasRole,
    currentRole: user?.role,
  };
};
