import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";

export async function POST() {
  const result = await sendEmail({
    to: "alexaqueen741@gmail.com",
    subject: "CoverMaker Test Email",
    html: `
      <div style="font-family: Arial; padding: 20px;">
        <h2 style="color: #047857;">Welcome to CoverMaker!</h2>
        <p>Your email service is working successfully.</p>
      </div>
    `,
  });

  if (!result.success) {
    return NextResponse.json(
      { success: false, message: "Email sending failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: "Test email sent successfully!",
  });
}