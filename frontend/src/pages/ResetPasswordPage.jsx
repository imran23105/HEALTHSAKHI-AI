import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, KeyRound, Lock } from "lucide-react";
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
import { resetPassword } from "../services/authService";
import { getApiErrorMessage } from "../utils/formatters";

const resetSchema = z
  .object({
    token: z.string().trim().min(10, "Enter a valid reset token."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(8, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get("token") || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");

    const parsed = resetSchema.safeParse({ token, password, confirmPassword });
    if (!parsed.success) {
      const next = {};
      parsed.error.issues.forEach((issue) => {
        next[issue.path[0]] = issue.message;
      });
      setFieldErrors(next);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await resetPassword({
        token: parsed.data.token,
        password: parsed.data.password,
      });
      notify.success("Password updated", "You can now sign in with your new password.");
      navigate("/login", { replace: true });
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setApiError(msg);
      notify.error("Password reset failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer size="narrow" className="py-14 sm:py-20">
      <div className="mx-auto max-w-md">
        <Card variant="elevated" className="p-6 sm:p-8">
          <div className="space-y-2 text-center">
            <Badge variant="primary" icon={KeyRound}>
              Reset Password
            </Badge>
            <h1 className="text-2xl font-bold text-[#102B4E]">Set a New Password</h1>
            <p className="text-sm text-[#64748B]">
              Enter your reset token and choose a strong new password.
            </p>
          </div>

          {apiError && (
            <ErrorState className="mt-5" title="Unable to reset password" message={apiError} />
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Reset Token"
              placeholder="Paste token from reset link"
              leftIcon={KeyRound}
              required
              value={token}
              error={fieldErrors.token}
              onChange={(e) => setToken(e.target.value)}
            />

            <Input
              label="New Password"
              type="password"
              placeholder="At least 8 characters"
              leftIcon={Lock}
              required
              value={password}
              error={fieldErrors.password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Re-enter your new password"
              leftIcon={Lock}
              required
              value={confirmPassword}
              error={fieldErrors.confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              Reset Password
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0C6849] hover:text-[#16A36A]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
}
