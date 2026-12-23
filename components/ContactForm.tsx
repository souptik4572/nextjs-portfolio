"use client";
import { useEffect, useRef, useState } from "react";
import { usePortfolioData } from "@/contexts/PortfolioDataContext";

const EMPTY = { name: "", email: "", message: "" };
type FormValues = typeof EMPTY;
type FieldName = keyof FormValues;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LABEL_CLASS = "mb-1.5 block text-[15px] font-semibold text-head";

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
    <p id={id} className="cli-bad mt-1.5 text-[15px]">
      {message}
    </p>
  );
}

export default function ContactForm() {
  const { personal } = usePortfolioData();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const confirmation = useRef<HTMLDivElement>(null);

  // The form is gone by then, and the keyboard focus with it.
  useEffect(() => {
    if (status === "sent") confirmation.current?.focus();
  }, [status]);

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
      document.getElementById(firstInvalid)?.focus();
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
      setStatus("sent");
    } catch (error) {
      const message = error instanceof TypeError ? "" : (error as Error).message;
      setErrorMessage(message || "Your message couldn't be sent. Please check your connection.");
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div ref={confirmation} tabIndex={-1} role="status" data-tour="contact" className="pop py-[30px]">
        <p className="text-[22px] font-semibold text-head">Message sent.</p>
        <p className="mt-2">I will reply to the email address you gave.</p>
      </div>
    );
  }

  /** Everything the three fields have in common. */
  const fieldProps = (name: FieldName) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    required: true,
    // Read-only while sending, so what was typed is what gets sent.
    readOnly: status === "sending",
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: "field",
  });

  // Offered when sending fails, so a message that was already written isn't lost.
  const mailto = `mailto:${personal.email}?subject=${encodeURIComponent(
    `Portfolio enquiry from ${values.name}`,
  )}&body=${encodeURIComponent(`${values.message}\n\n— ${values.name} (${values.email})`)}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[18px]">
      <div>
        <label htmlFor="name" className={LABEL_CLASS}>
          Your name
        </label>
        <input {...fieldProps("name")} type="text" autoComplete="name" maxLength={100} />
        <FieldError id="name-error" message={errors.name} />
      </div>
      <div>
        <label htmlFor="email" className={LABEL_CLASS}>
          Your email
        </label>
        <input {...fieldProps("email")} type="email" autoComplete="email" maxLength={254} />
        <FieldError id="email-error" message={errors.email} />
      </div>
      <div>
        <label htmlFor="message" className={LABEL_CLASS}>
          Message
        </label>
        <textarea {...fieldProps("message")} rows={4} maxLength={5000} />
        <FieldError id="message-error" message={errors.message} />
      </div>
      <button
        type="submit"
        data-tour="contact"
        // Not `disabled`, which would drop keyboard focus out of the form while sending.
        aria-disabled={status === "sending"}
        className="btn btn-fill self-start aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
      {/* Always present, so screen readers announce the error when it appears. */}
      <div aria-live="polite" className="empty:hidden">
        {status === "error" && (
          <div className="pop rounded-lg border border-[var(--term-bad)] px-4 py-3">
            <p className="cli-bad">{errorMessage}</p>
            {personal.email && <a href={mailto}>Send it from your email app instead</a>}
          </div>
        )}
      </div>
    </form>
  );
}
