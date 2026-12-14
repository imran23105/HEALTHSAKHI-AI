import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { z } from "zod";
import {
  Button,
  Card,
  Dropdown,
  ErrorState,
  Input,
  PageContainer,
  SectionHeading,
  Textarea,
  notify,
} from "../components/common";
import { submitContactForm } from "../services/authService";
import { getApiErrorMessage } from "../utils/formatters";

const TOPIC_OPTIONS = [
  { label: "General Platform Question", value: "general" },
  { label: "Health Tools Feedback", value: "tools" },
  { label: "Content & Accuracy Inquiry", value: "accuracy" },
  { label: "Technical Support", value: "support" },
];

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email address."),
  topic: z.string().min(1),
  message: z.string().trim().min(10, "Please provide at least 10 characters."),
});

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("general");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");

    const parsed = contactSchema.safeParse({ name, email, topic, message });
    if (!parsed.success) {
      const nextErrors = {};
      parsed.error.issues.forEach((issue) => {
        nextErrors[issue.path[0]] = issue.message;
      });
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await submitContactForm(parsed.data);
      notify.success("Message sent", "Thank you for contacting Arogya Guard.");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      const msg = getApiErrorMessage(err);
      setApiError(msg);
      notify.error("Could not send message", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer size="narrow" className="py-14 sm:py-20">
      <SectionHeading
        eyebrow="Contact"
        eyebrowIcon={Mail}
        title="Get in Touch With Arogya Guard"
        description="Have a question about our educational resources or platform design? Send us a message below."
      />

      <Card variant="elevated" className="mt-10 p-6 sm:p-8">
        {apiError && (
          <ErrorState className="mb-5" title="Submission failed" message={apiError} />
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Full Name"
              placeholder="Enter your name"
              required
              value={name}
              error={fieldErrors.name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              required
              value={email}
              error={fieldErrors.email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <Dropdown
            label="Inquiry Topic"
            options={TOPIC_OPTIONS}
            value={topic}
            onChange={(val) => setTopic(val)}
          />

          <Textarea
            label="Message"
            placeholder="Share your question or feedback..."
            required
            value={message}
            error={fieldErrors.message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="md" rightIcon={Send} loading={submitting}>
              Send Message
            </Button>
          </div>
        </form>
      </Card>
    </PageContainer>
  );
}
