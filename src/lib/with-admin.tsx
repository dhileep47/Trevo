import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";

export function withAdmin<T extends object>(
  Component: React.ComponentType<T>
): React.FC<T> {
  return async function AdminComponent(props: T) {
    const isUserAdmin = await isAdmin();

    if (!isUserAdmin) {
      redirect("/dashboard");
    }

    return <Component {...props} />;
  };
}
