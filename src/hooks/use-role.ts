import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { UserRole } from "@/types";

export function useUserRole() {
  const { userId } = useAuth();

  return useQuery<UserRole>({
    queryKey: ["userRole", userId],
    queryFn: async () => {
      if (!userId) return "USER";

      const response = await fetch("/api/auth/role");
      if (!response.ok) return "USER";

      const data = await response.json();
      return data.role as UserRole;
    },
    enabled: !!userId,
  });
}

export function useIsAdmin() {
  const roleQuery = useUserRole();
  return {
    isAdmin: roleQuery.data === "ADMIN",
    isLoading: roleQuery.isLoading,
  };
}
