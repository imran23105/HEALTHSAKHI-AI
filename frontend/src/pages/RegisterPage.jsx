import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Mail, User } from "lucide-react";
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

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters."),
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Confirm your password."),
    acceptedTerms: z.literal(true, {
      errorMap: () => ({ message: "Please accept the Terms and Privacy Policy." }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");

  const { isAuthenticated, register, authLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");

    const parsed = registerSchema.safeParse({
      name,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });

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
      await register({
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      notify.success("Account created successfully");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setApiError(msg);
      notify.error("Registration failed", msg);
    }
  };

  return (
    <PageContainer size="narrow" className="py-14 sm:py-20">
      <div className="mx-auto max-w-md">
        <Card variant="elevated" className="p-6 sm:p-8">
          <div className="space-y-2 text-center">
            <Badge variant="primary">Get Started</Badge>
            <h1 className="text-2xl font-bold text-[#102B4E]">Create Your Account</h1>
            <p className="text-sm text-[#64748B]">
              Verify Health Information. Understand Your Health. Live Better.
            </p>
          </div>

          {apiError && (
            <ErrorState className="mt-5" title="Unable to create account" message={apiError} />
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Full Name"
              type="text"
              placeholder="Enter your full name"
              leftIcon={User}
              required
              value={name}
              error={fieldErrors.name}
              onChange={(e) => setName(e.target.value)}
            />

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
              placeholder="Create a secure password"
              hint="Use at least 8 characters."
              leftIcon={Lock}
              required
              value={password}
              error={fieldErrors.password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Input
              label="Confirm Password"
              type="password"
              placeholder="Re-enter your password"
              leftIcon={Lock}
              required
              value={confirmPassword}
              error={fieldErrors.confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <div>
              <label className="flex items-start gap-2.5 text-xs text-[#64748B]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#16A36A] focus:ring-[#16A36A]"
                />
                <span>
                  I agree to the{" "}
                  <Link to="/terms" className="font-semibold text-[#0C6849] underline">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link
                    to="/privacy-policy"
                    className="font-semibold text-[#0C6849] underline"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {fieldErrors.acceptedTerms && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.acceptedTerms}
                </p>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={authLoading}>
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#0C6849] hover:text-[#16A36A] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </PageContainer>
  );
}
