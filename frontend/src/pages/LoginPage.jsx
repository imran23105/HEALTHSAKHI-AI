import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import { z } from "zod";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  PageContainer,
  notify,
} from "../components/common";
import useAuth from "../hooks/useAuth";
import { getApiErrorMessage } from "../utils/formatters";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");

  const { user, isAuthenticated, login, authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname;

  useEffect(() => {
    if (isAuthenticated) {
      const target = fromPath || (user?.role === "admin" ? "/admin" : "/dashboard");
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, fromPath, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors = {};
      parsed.error.issues.forEach((issue) => {
        nextErrors[issue.path[0]] = issue.message;
      });
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    try {
      const response = await login(parsed.data);
      notify.success("Signed in successfully");
      const target =
        fromPath || (response?.user?.role === "admin" ? "/admin" : "/dashboard");
      navigate(target, { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setApiError(msg);
      notify.error("Sign in failed", msg);
    }
  };

  return (
    <PageContainer size="narrow" className="py-14 sm:py-20">
      <div className="mx-auto max-w-md">
        <Card variant="elevated" className="p-6 sm:p-8">
          <div className="space-y-2 text-center">
            <Badge variant="primary">Member Access</Badge>
            <h1 className="text-2xl font-bold text-[#102B4E]">Welcome Back</h1>
            <p className="text-sm text-[#64748B]">
              Sign in to access your Arogya Guard guidance and wellness routines.
            </p>
          </div>

          {apiError && (
            <ErrorState className="mt-5" title="Unable to sign in" message={apiError} />
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              leftIcon={Mail}
              required
              value={email}
              error={fieldErrors.email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              leftIcon={Lock}
              required
              value={password}
              error={fieldErrors.password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#0C6849] hover:text-[#16A36A] hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={authLoading}>
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            New to Arogya Guard?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#0C6849] hover:text-[#16A36A] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </Card>
      </div>
    </PageContainer>
  );
}
