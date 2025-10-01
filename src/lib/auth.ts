import { auth, clerkClient } from "@clerk/nextjs/server";
import { UserRole } from "@/types";

export async function getUserRole(): Promise<UserRole> {
  const { userId } = await auth();

  if (!userId) {
    return "USER";
  }

  try {
    const clerk = await clerkClient();
    const user = await clerk.users.getUser(userId);

    // Check if user has metadata indicating admin role
    const role = user.publicMetadata.role as string;
    return role === "ADMIN" ? "ADMIN" : "USER";
  } catch (error) {
    console.error("Error fetching user role:", error);
    return "USER";
  }
}

export async function isAdmin(): Promise<boolean> {
  const role = await getUserRole();
  return role === "ADMIN";
}

interface WithRoleProps {
  children: React.ReactNode;
  role: UserRole;
}

export async function WithRole({ children, role }: WithRoleProps) {
  const userRole = await getUserRole();

  if (role === "ADMIN" && userRole !== "ADMIN") {
    return null;
  }

  return children;
}
