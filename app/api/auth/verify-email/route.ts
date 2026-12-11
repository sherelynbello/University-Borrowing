import { NextResponse } from "next/server";
import { withIdempotency } from "@/lib/idempotency";
import {
  EMAIL_REGEX,
  getLibraryState,
  normalizeEmail,
  serializeStudent,
  StudentAccount,
} from "@/lib/library-store";
import { readJsonBody } from "@/lib/request-helpers";

interface VerifyEmailPayload {
  email?: string;
  code?: string;
}

export async function POST(request: Request) {
  const parsed = await readJsonBody<VerifyEmailPayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(
    request,
    "auth:verify-email",
    parsed.rawBody,
    async () => {
      const email = normalizeEmail(parsed.data.email ?? "");
      const code = (parsed.data.code ?? "").trim();

      if (!EMAIL_REGEX.test(email)) {
        return {
          status: 400,
          body: { error: "Valid email address is required." },
        };
      }

      if (!/^\d{6}$/.test(code)) {
        return {
          status: 400,
          body: { error: "Enter the 6-digit verification code." },
        };
      }

      const { students, pendingSignups } = getLibraryState();
      const pending = pendingSignups.get(email);

      if (!pending || pending.expiresAt <= Date.now()) {
        pendingSignups.delete(email);
        return {
          status: 400,
          body: {
            error:
              "Verification code has expired or was not found. Please request a new code.",
          },
        };
      }

      if (pending.code !== code) {
        return {
          status: 400,
          body: { error: "Invalid verification code. Please check and try again." },
        };
      }

      const miPart = pending.middleInitial
        ? `${pending.middleInitial.replace(/\.+$/, "")}.`
        : "";
      const extPart =
        pending.extension && pending.extension !== "None"
          ? pending.extension
          : "";
      const fullName = [pending.firstName, miPart, pending.lastName, extPart]
        .filter(Boolean)
        .join(" ");

      const account: StudentAccount = {
        fullName,
        lastName: pending.lastName,
        firstName: pending.firstName,
        middleInitial: pending.middleInitial,
        extension: pending.extension,
        sex: pending.sex,
        birthdate: pending.birthdate,
        contactNumber: pending.contactNumber,
        profileCompleted: false,
        email: pending.email,
        password: pending.password,
        deactivated: false,
        createdAt: new Date().toISOString(),
      };

      students.set(email, account);
      pendingSignups.delete(email);

      return {
        status: 201,
        body: {
          message:
            "Email verified! Please complete your profile (photo, member type, and ID) to start borrowing.",
          student: serializeStudent(account),
        },
      };
    }
  );
}
