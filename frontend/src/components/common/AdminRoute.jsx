import { ShieldAlert } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Button from "./Button";
import Card from "./Card";
import Loader from "./Loader";
import PageContainer from "./PageContainer";

/**
 * Guards administrator routes, enforcing authenticated session + admin role.
 */
export default function AdminRoute() {
  const { isAuthenticated, isAdmin, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAF8]">
        <Loader size="lg" label="Verifying administrator permissions..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAF8] py-16">
        <PageContainer size="narrow">
          <Card variant="elevated" className="p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-[#102B4E]">
              Administrator Access Denied
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B]">
              Your account does not have administrator permissions to view the Admin Console.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button to="/dashboard" variant="primary">
                Return to Dashboard
              </Button>
              <Button to="/" variant="outline">
                Home
              </Button>
            </div>
          </Card>
        </PageContainer>
      </div>
    );
  }

  return <Outlet />;
}
