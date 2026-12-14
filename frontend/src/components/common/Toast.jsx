import { Toaster, toast as sonnerToast } from "sonner";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

/**
 * Application-wide Sonner toaster configured with Arogya Guard surface styling.
 */
export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      closeButton
      toastOptions={{
        style: {
          background: "#FFFFFF",
          color: "#1F2937",
          border: "1px solid #E2E8F0",
          borderRadius: "14px",
          fontFamily: "Inter, Plus Jakarta Sans, sans-serif",
        },
      }}
    />
  );
}

/**
 * Consistent toast notification helpers across the application.
 */
export const notify = {
  success: (title, description) =>
    sonnerToast.success(title, {
      description,
      icon: <CheckCircle2 className="h-4 w-4 text-[#16A36A]" />,
    }),
  error: (title, description) =>
    sonnerToast.error(title, {
      description,
      icon: <XCircle className="h-4 w-4 text-rose-600" />,
    }),
  info: (title, description) =>
    sonnerToast.info(title, {
      description,
      icon: <Info className="h-4 w-4 text-[#102B4E]" />,
    }),
  warning: (title, description) =>
    sonnerToast.warning(title, {
      description,
      icon: <AlertTriangle className="h-4 w-4 text-amber-600" />,
    }),
};

export default AppToaster;
