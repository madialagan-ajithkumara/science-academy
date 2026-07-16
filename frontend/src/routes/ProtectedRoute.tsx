import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import type { Role } from "../types/auth";

interface Props {
  allowedRoles: Role[];
}

/**
 * Route guard: redirects to /login if unauthenticated, or to the user's own
 * portal home if they're logged in but trying to access a different role's routes.
 */
export function ProtectedRoute({ allowedRoles }: Props) {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  return <Outlet />;
}

export function roleHome(role: Role): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "/admin";
    case "TEACHER":
      return "/teacher";
    case "STUDENT":
      return "/student";
    case "PARENT":
      return "/parent";
  }
}
