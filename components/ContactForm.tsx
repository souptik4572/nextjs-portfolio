"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";

interface ContactFormProps {
  /** Optional id-prefix to avoid duplicate ids when the form appears in multiple places */
  idPrefix?: string;
}

const EMPTY = { name: "", email: "", message: "" };
type FormValues = typeof EMPTY;
type FieldName = keyof FormValues;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LABEL_CLASS = "mb-2 block font-medium text-foreground";
const FIELD_CLASS =
  "w-full rounded-lg border bg-surface px-4 py-3 text-foreground placeholder:text-subtle transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25";

function validate(values: FormValues): FormValues {
  const errors = { ...EMPTY };
  if (!values.name.trim()) errors.name = "Please enter your name";
  if (!values.email.trim()) errors.email = "Please enter your email address";
  else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address";
  }
  if (!values.message.trim()) errors.message = "Please write a message";
  else if (values.message.trim().length < 10) {
    errors.message = "Please write at least 10 characters";
  }
  return errors;
}

function FieldError({ id, message }: { id: string; message: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-1.5 text-sm text-red-700 dark:text-red-300">
      <AlertCircle size={14} aria-hidden className="shrink-0" />
      {message}
    </p>
  );
}

export default function ContactForm({ idPrefix = "" }: ContactFormProps) {
  const { personal } = usePortfolioData();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const fieldId = (name: FieldName) => (idPrefix ? `${idPrefix}-${name}` : name);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = e.target.name as FieldName;
    setValues((prev) => ({ ...prev, [name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setStatus("idle");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const found = validate(values);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as FieldName[]).find((name) => found[name]);
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({ error: "" }));
        throw new Error(error);
      }
      setStatus("success");
      setValues(EMPTY);
    } catch (error) {
      const message = error instanceof TypeError ? "" : (error as Error).message;
      setErrorMessage(message || "Your message couldn't be sent. Please check your connection.");
      setStatus("error");
    }
  };

  /** Everything the three fields have in common. */
  const fieldProps = (name: FieldName) => ({
    id: fieldId(name),
    name,
    value: values[name],
    onChange: handleChange,
    required: true,
    // Read-only while sending, so nothing typed meanwhile is lost when the form clears.
    readOnly: status === "sending",
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${fieldId(name)}-error` : undefined,
    className: `${FIELD_CLASS} ${errors[name] ? "border-red-500" : "border-line"}`,
  });

  // Offered when sending fails, so a message that was already written isn't lost.
  const mailto = `mailto:${personal.email}?subject=${encodeURIComponent(
    `Portfolio enquiry from ${values.name}`,
  )}&body=${encodeURIComponent(`${values.message}\n\n— ${values.name} (${values.email})`)}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label htmlFor={fieldId("name")} className={LABEL_CLASS}>
          Your name
        </label>
        <input
          {...fieldProps("name")}
          type="text"
          autoComplete="name"
          placeholder="Jane Recruiter"
          maxLength={100}
        />
        <FieldError id={`${fieldId("name")}-error`} message={errors.name} />
      </div>

      <div>
        <label htmlFor={fieldId("email")} className={LABEL_CLASS}>
          Email
        </label>
        <input
          {...fieldProps("email")}
          type="email"
          autoComplete="email"
          placeholder="jane@company.com"
          maxLength={254}
        />
        <FieldError id={`${fieldId("email")}-error`} message={errors.email} />
      </div>

      <div>
        <label htmlFor={fieldId("message")} className={LABEL_CLASS}>
          Message
        </label>
        <textarea
          {...fieldProps("message")}
          rows={5}
          placeholder="We're hiring a senior backend engineer and your profile caught my eye…"
          maxLength={5000}
        />
        <FieldError id={`${fieldId("message")}-error`} message={errors.message} />
      </div>

      <button
        type="submit"
        // Not `disabled`, which would drop keyboard focus out of the form while sending.
        aria-disabled={status === "sending"}
        className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-fill px-6 font-medium text-white transition-opacity hover:opacity-90 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
      >
        {status === "sending" ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Sending…
          </>
        ) : (
          <>
            Send message
            <ArrowRight
              size={16}
              aria-hidden
              className="transition-transform group-hover:translate-x-0.5"
            />
          </>
        )}
      </button>

      {/* Always present, so screen readers announce the result when it appears. */}
      <div aria-live="polite">
        <AnimatePresence mode="wait">
          {status === "success" && (
            <motion.p
              key="success"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-start gap-2 rounded-lg border border-emerald-600/30 bg-emerald-500/10 p-4 text-emerald-800 dark:text-emerald-200"
            >
              <CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0" />
              Thanks — your message is on its way. I&apos;ll get back to you soon.
            </motion.p>
          )}
          {status === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-start gap-2 rounded-lg border border-red-600/30 bg-red-500/10 p-4 text-red-800 dark:text-red-200"
            >
              <AlertCircle size={20} aria-hidden className="mt-0.5 shrink-0" />
              <div>
                <p>{errorMessage}</p>
                {personal.email && (
                  <a href={mailto} className="mt-1 inline-block font-medium underline">
                    Send it from your email app instead
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
