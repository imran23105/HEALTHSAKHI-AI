import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, KeyRound, Mail } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  PageContainer,
  notify,
} from "../components/common";
import { forgotPassword } from "../services/authService";
import { getApiErrorMessage } from "../utils/formatters";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    setEmailError("");
    setSubmitting(true);
    try {
      await forgotPassword({ email: trimmed });
      setSubmitted(true);
      notify.success("Password reset instructions sent.");
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setApiError(msg);
      notify.error("Request could not be completed", msg);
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
              Account Recovery
            </Badge>
            <h1 className="text-2xl font-bold text-[#102B4E]">Forgot Password</h1>
            <p className="text-sm text-[#64748B]">
              Enter your registered email address to request a password reset link.
            </p>
          </div>

          {apiError && (
            <ErrorState className="mt-5" title="Reset request failed" message={apiError} />
          )}

          {submitted ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#0C6849]">
              If an account matches <strong>{email}</strong>, recovery instructions have been
              dispatched.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                leftIcon={Mail}
                required
                value={email}
                error={emailError}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError("");
                }}
              />

              <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
                Send Reset Link
              </Button>
            </form>
          )}

          <div className="mt-6 flex items-center justify-between text-sm">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-semibold text-[#0C6849] hover:text-[#16A36A]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Sign In</span>
            </Link>
            <Link
              to="/reset-password"
              className="font-semibold text-[#102B4E] hover:text-[#16A36A]"
            >
              Have a reset token?
            </Link>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
}
