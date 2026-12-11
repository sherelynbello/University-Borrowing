import { NextResponse } from "next/server";
import { withIdempotency } from "@/lib/idempotency";
import { validateStrongPassword } from "@/lib/password";
import {
  EMAIL_REGEX,
  getLibraryState,
  normalizeEmail,
} from "@/lib/library-store";
import { checkRateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/request-helpers";

interface ChangePasswordPayload {
  email?: string;
  currentPassword?: string;
  newPassword?: string;
}

export async function POST(request: Request) {
  const limited = checkRateLimit(request, "auth:change-password", 5, 15_000);
  if (limited) return limited;
  const parsed = await readJsonBody<ChangePasswordPayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(
    request,
    "auth:change-password",
    parsed.rawBody,
    async () => {
      const email = normalizeEmail(parsed.data.email ?? "");
      const currentPassword = parsed.data.currentPassword ?? "";
      const newPassword = parsed.data.newPassword ?? "";

      if (!EMAIL_REGEX.test(email)) {
        return {
          status: 400,
          body: { error: "Valid email address is required." },
        };
      }

      if (!currentPassword) {
        return {
          status: 400,
          body: { error: "Enter your current password." },
        };
      }

      const passwordError = validateStrongPassword(newPassword);
      if (passwordError) {
        return {
          status: 400,
          body: { error: passwordError },
        };
      }

      const { students } = getLibraryState();
      const account = students.get(email);
      if (!account || account.deactivated) {
        return { status: 404, body: { error: "Account not found." } };
      }

      if (account.password !== currentPassword) {
        return {
          status: 401,
          body: { error: "Current password is incorrect." },
        };
      }

      if (newPassword === currentPassword) {
        return {
          status: 400,
          body: {
            error: "New password must be different from your current password.",
          },
        };
      }

      account.password = newPassword;

      return {
        status: 200,
        body: { message: "Password updated successfully." },
      };
    }
  );
}
