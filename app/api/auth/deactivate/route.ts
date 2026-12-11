import { NextResponse } from "next/server";
import { withIdempotency } from "@/lib/idempotency";
import {
  type AccountActionRequest,
  EMAIL_REGEX,
  getLibraryState,
  normalizeEmail,
  recordAuditLog,
} from "@/lib/library-store";
import { checkRateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/request-helpers";

interface DeactivatePayload {
  email?: string;
  password?: string;
  action?: "deactivate" | "delete";
  reasons?: string[];
  otherReason?: string;
  confirmed?: boolean;
}

interface CancelPayload {
  email?: string;
}

function findLatestAccountRequest(
  accountRequests: Map<string, AccountActionRequest>,
  email: string
): AccountActionRequest | null {
  let latest: AccountActionRequest | null = null;
  for (const req of accountRequests.values()) {
    if (req.email !== email) continue;
    if (!latest || req.createdAt > latest.createdAt) {
      latest = req;
    }
  }
  return latest;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = normalizeEmail(searchParams.get("email") ?? "");
  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json({ accountRequest: null });
  }
  const { accountRequests } = getLibraryState();
  return NextResponse.json({
    accountRequest: findLatestAccountRequest(accountRequests, email),
  });
}

export async function POST(request: Request) {
  const limited = checkRateLimit(request, "auth:deactivate", 5, 15_000);
  if (limited) return limited;
  const parsed = await readJsonBody<DeactivatePayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(
    request,
    "auth:deactivate",
    parsed.rawBody,
    async () => {
      const email = normalizeEmail(parsed.data.email ?? "");
      const password = parsed.data.password ?? "";
      const action = parsed.data.action === "delete" ? "delete" : "deactivate";
      const reasons = Array.isArray(parsed.data.reasons)
        ? parsed.data.reasons.map((r) => String(r).trim()).filter(Boolean)
        : [];
      const otherReason = (parsed.data.otherReason ?? "").trim();
      const confirmed = parsed.data.confirmed === true;

      if (!EMAIL_REGEX.test(email)) {
        return {
          status: 400,
          body: { error: "Valid email address is required." },
        };
      }

      if (reasons.length === 0 && otherReason.length < 3) {
        return {
          status: 400,
          body: {
            error: `Please select a reason or write your reason for requesting account ${
              action === "delete" ? "deletion" : "deactivation"
            }.`,
          },
        };
      }

      if (reasons.includes("Other") && otherReason.length < 3) {
        return {
          status: 400,
          body: {
            error: "Please explain your reason in the reason box.",
          },
        };
      }

      if (!password) {
        return {
          status: 400,
          body: { error: "Enter your password to confirm this request." },
        };
      }

      if (!confirmed) {
        return {
          status: 400,
          body: {
            error:
              "Please check the confirmation box to submit your request.",
          },
        };
      }

      const state = getLibraryState();
      const account = state.students.get(email);
      if (!account) {
        return { status: 404, body: { error: "Account not found." } };
      }

      if (account.password !== password) {
        return {
          status: 401,
          body: { error: "Incorrect password. Request was not submitted." },
        };
      }

      const existing = findLatestAccountRequest(state.accountRequests, email);
      if (existing && existing.status === "Pending") {
        return {
          status: 409,
          body: {
            error: "You already have a pending account request under review.",
            accountRequest: existing,
          },
        };
      }

      const reqNumber = state.nextRequestNumber++;
      const newReq: AccountActionRequest = {
        id: `acc-req-${Date.now()}-${reqNumber}`,
        requestCode: `ACC-${String(reqNumber).padStart(4, "0")}`,
        email,
        fullName: account.fullName,
        memberRole: account.memberRole,
        memberId: account.memberId,
        action,
        reasons: reasons.length > 0 ? reasons : ["Reason provided in note"],
        reasonNote: otherReason || undefined,
        status: "Pending",
        createdAt: new Date().toISOString(),
      };

      state.accountRequests.set(newReq.id, newReq);

      recordAuditLog({
        actorName: account.fullName,
        actorEmail: email,
        actorRole: "Member",
        category: "Account",
        action:
          action === "delete"
            ? "Deletion Request Submitted"
            : "Deactivation Request Submitted",
        target: `${newReq.requestCode} · ${account.fullName}`,
        details: `Reasons: ${newReq.reasons.join(", ")}`,
      });

      return {
        status: 200,
        body: {
          message:
            action === "delete"
              ? "Your request for permanent account deletion has been submitted for admin review."
              : "Your request for account deactivation has been submitted for admin review.",
          accountRequest: newReq,
        },
      };
    }
  );
}

export async function DELETE(request: Request) {
  const limited = checkRateLimit(request, "auth:deactivate:cancel", 6, 15_000);
  if (limited) return limited;
  const parsed = await readJsonBody<CancelPayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(
    request,
    "auth:deactivate:cancel",
    parsed.rawBody,
    async () => {
      const email = normalizeEmail(parsed.data.email ?? "");
      if (!EMAIL_REGEX.test(email)) {
        return {
          status: 400,
          body: { error: "Valid email address is required." },
        };
      }

      const { accountRequests } = getLibraryState();
      for (const [id, req] of accountRequests.entries()) {
        if (req.email === email && req.status === "Pending") {
          accountRequests.delete(id);
        }
      }

      return {
        status: 200,
        body: {
          message: "Your account request has been cancelled.",
          accountRequest: null,
        },
      };
    }
  );
}
