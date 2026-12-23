
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { sendEmail } from "@/lib/email";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing");
}

const client = new MongoClient(mongoUri);
const db = client.db("covermaker");

export const auth = betterAuth({
  database: mongodbAdapter(db),

  // Email & Password Authentication
 emailAndPassword: {
  enabled: true,
  autoSignIn: true,
  minPasswordLength: 8,
  requireEmailVerification: false,
},

    // Password Reset Email
//     sendResetPassword: async ({ user, url }) => {
//       void sendEmail({
//         to: user.email,
//         subject: "Reset Your CoverMaker Password",
//         html: `
//           <div style="font-family: Arial; padding: 24px;">
//             <h2>Reset Your Password</h2>
//             <p>Hello ${user.name},</p>
//             <p>We received a request to reset your CoverMaker password.</p>
//             <a href="${url}"
//               style="display:inline-block;padding:12px 20px;
//               background:#047857;color:white;text-decoration:none;
//               border-radius:6px;">
//               Reset Password
//             </a>
//             <p>If you did not request this, you can ignore this email.</p>
//           </div>
//         `,
//       });
//     },
//   },

  // Email Verification
//   emailVerification: {
//     sendOnSignUp: true,
//     autoSignInAfterVerification: true,

//     sendVerificationEmail: async ({ user, url }) => {
//       void sendEmail({
//         to: user.email,
//         subject: "Verify Your CoverMaker Email",
//         html: `
//           <div style="font-family: Arial; padding: 24px;">
//             <h2>Welcome to CoverMaker!</h2>
//             <p>Hello ${user.name},</p>
//             <p>Please verify your email address to activate your account.</p>
//             <a href="${url}"
//               style="display:inline-block;padding:12px 20px;
//               background:#047857;color:white;text-decoration:none;
//               border-radius:6px;">
//               Verify Email
//             </a>
//             <p>This verification link will expire after the configured period.</p>
//           </div>
//         `,
//       });
//     },
//   },

  // Google Authentication
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  // User Role
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },

  trustedOrigins: [
    "http://localhost:3000",
    // Deployed origin (and test-environment origin) from the environment.
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
  ],
});
