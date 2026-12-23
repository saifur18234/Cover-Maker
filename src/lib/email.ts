import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
  throw new Error("RESEND_API_KEY is missing in .env.local");
}

export const resend = new Resend(apiKey);

interface SendEmailProps {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async ({
  to,
  subject,
  html,
}: SendEmailProps) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "CoverMaker <onboarding@resend.dev>",
      to,
      subject,
      html,
    });

    if (error) {
      console.error("Email Sending Error:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Email Service Error:", error);
    return { success: false, error };
  }
};