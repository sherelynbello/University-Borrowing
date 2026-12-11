import { NextResponse } from "next/server";
import { withIdempotency } from "@/lib/idempotency";
import {
  isSupabaseAdminSyncConfigured,
  verifyJdjsConnectedAdmin,
} from "@/lib/jdjs-connect";
import {
  EMAIL_REGEX,
  getLibraryState,
  normalizeEmail,
  serializeAdmin,
} from "@/lib/library-store";
import { readJsonBody } from "@/lib/request-helpers";

interface AdminLoginPayload {
  email?: string;
  password?: string;
}

export async function POST(request: Request) {
  const parsed = await readJsonBody<AdminLoginPayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(request, "admin:login", parsed.rawBody, async () => {
    const email = normalizeEmail(parsed.data.email ?? "");
    const password = parsed.data.password ?? "";

    if (!EMAIL_REGEX.test(email)) {
      return {
        status: 400,
        body: { error: "Enter a valid administrator email address." },
      };
    }

    if (password.length < 6) {
      return {
        status: 400,
        body: { error: "Password must be at least 6 characters." },
      };
    }

    if (isSupabaseAdminSyncConfigured()) {
      const verified = await verifyJdjsConnectedAdmin(email, password);
      if (!verified.ok) {
        return {
          status: verified.status,
          body: {
            error: verified.error,
            code: verified.code,
          },
        };
      }

      return {
        status: 200,
        body: {
          message: "Signed in to JDJS Admin Console.",
          admin: {
            id: verified.admin.id,
            fullName: verified.admin.displayName,
            email,
            department: "Equipment Control Office",
            adminId: verified.admin.id.slice(0, 8).toUpperCase(),
            contactNumber: "—",
            roleTitle: `Connected Site Admin (${verified.admin.site})`,
            createdAt: new Date().toISOString(),
          },
        },
      };
    }

    const { admins } = getLibraryState();
    const admin = admins.get(email);

    if (!admin || admin.password !== password) {
      return {
        status: 401,
        body: { error: "Invalid administrator email or password." },
      };
    }

    return {
      status: 200,
      body: {
        message: "Signed in to JDJS Admin Console.",
        admin: serializeAdmin(admin),
      },
    };
  });
}
