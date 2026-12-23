import { Resend } from "resend";
import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/getPortfolioData";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

function sendFailed(status: number) {
  return NextResponse.json(
    { error: "Your message couldn't be sent just now." },
    { status },
  );
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const [name, email, message] = [body?.name, body?.email, body?.message].map(
    (value) => (typeof value === "string" ? value.trim() : ""),
  );

  if (!name || !email || !message) return badRequest("All fields are required");
  if (name.length > 100) return badRequest("Name is too long");
  if (email.length > 254) return badRequest("Email is too long");
  if (message.length > 5000) {
    return badRequest("Message is too long (max 5000 characters)");
  }
  if (!EMAIL_PATTERN.test(email)) return badRequest("Invalid email address");

  // Created per request: the constructor throws without a key, and at module
  // level that would fail the whole build rather than just this form.
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact form: RESEND_API_KEY is not set");
    return sendFailed(503);
  }

  try {
    const { personal } = await getPortfolioData();

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

    // Resend reports failures in the result instead of throwing.
    const { error } = await new Resend(apiKey).emails.send({
      from: "Portfolio Contact <onboarding@resend.dev>",
      to: [personal.email],
      replyTo: email,
      subject: `Portfolio Contact from ${name.replace(/\s+/g, " ")}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4f46e5;">New Contact Form Submission</h2>
          <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0;"><strong>Name:</strong> ${safeName}</p>
            <p style="margin: 10px 0;"><strong>Email:</strong> ${safeEmail}</p>
            <p style="margin: 10px 0;"><strong>Message:</strong></p>
            <p style="background-color: white; padding: 15px; border-radius: 4px; border-left: 4px solid #4f46e5;">
              ${safeMessage}
            </p>
          </div>
          <p style="color: #64748b; font-size: 14px;">
            This message was sent from your portfolio contact form.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("Contact form: Resend rejected the message:", error);
      return sendFailed(502);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form: failed to send:", error);
    return sendFailed(500);
  }
}
