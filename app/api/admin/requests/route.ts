import { NextResponse } from "next/server";
import { withIdempotency } from "@/lib/idempotency";
import {
  getAdminOverviewPayload,
  getLibraryState,
  recordAuditLog,
  RequestStatus,
} from "@/lib/library-store";
import { readJsonBody } from "@/lib/request-helpers";

interface UpdateRequestStatusPayload {
  requestId?: string;
  status?: RequestStatus;
  signedLetterFileName?: string;
  signedLetterFileUrl?: string;
  adminSignatureUrl?: string;
  approvedBy?: string;
}

const VALID_STATUSES: RequestStatus[] = [
  "Pending",
  "Approved",
  "Declined",
  "Returned",
];

export async function PATCH(request: Request) {
  const parsed = await readJsonBody<UpdateRequestStatusPayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(
    request,
    "admin:request:update",
    parsed.rawBody,
    async () => {
      const requestId = (parsed.data.requestId ?? "").trim();
      const nextStatus = parsed.data.status;
      const signedLetterFileName = (
        parsed.data.signedLetterFileName ?? ""
      ).trim();
      const signedLetterFileUrl = (
        parsed.data.signedLetterFileUrl ?? ""
      ).trim();
      const adminSignatureUrl = (
        parsed.data.adminSignatureUrl ?? ""
      ).trim();
      const approvedBy = (parsed.data.approvedBy ?? "").trim();

      if (!requestId || !nextStatus || !VALID_STATUSES.includes(nextStatus)) {
        return {
          status: 400,
          body: { error: "Valid requestId and target status are required." },
        };
      }

      const state = getLibraryState();
      const reqItem = state.requests.get(requestId);
      if (!reqItem) {
        return { status: 404, body: { error: "Request not found." } };
      }

      const prevStatus = reqItem.status;
      const hasSignedUpload = Boolean(signedLetterFileName && signedLetterFileUrl);
      const hasSignatureOverlay = Boolean(adminSignatureUrl);
      if (prevStatus === nextStatus && !hasSignedUpload && !hasSignatureOverlay) {
        return {
          status: 200,
          body: {
            message: `Request ${reqItem.requestCode} is already ${nextStatus}.`,
            ...getAdminOverviewPayload(),
          },
        };
      }

      const item = state.equipment.get(reqItem.equipmentId);
      if (item && prevStatus !== nextStatus) {
        if (prevStatus !== "Approved" && nextStatus === "Approved") {
          if (item.category === "Campus Facilities") {
            const overlap = Array.from(state.requests.values()).find(
              (r) =>
                r.id !== reqItem.id &&
                r.equipmentId === reqItem.equipmentId &&
                r.status === "Approved" &&
                r.startDate <= reqItem.dueDate &&
                reqItem.startDate <= r.dueDate
            );
            if (overlap) {
              return {
                status: 409,
                body: {
                  error: `Cannot approve ${reqItem.requestCode}: "${item.name}" is already booked from ${overlap.startDate} to ${overlap.dueDate}.`,
                },
              };
            }
          } else if (item.availableUnits <= 0) {
            return {
              status: 409,
              body: {
                error: `Cannot approve ${reqItem.requestCode}: no units of "${item.name}" are currently available.`,
              },
            };
          }
          item.availableUnits = Math.max(0, item.availableUnits - 1);
        } else if (prevStatus === "Approved" && nextStatus !== "Approved") {
          item.availableUnits = Math.min(
            item.totalUnits,
            item.availableUnits + 1
          );
        }
      }

      reqItem.status = nextStatus;
      if (nextStatus === "Approved" && !reqItem.approvedAt) {
        reqItem.approvedAt = new Date().toISOString();
        if (approvedBy) reqItem.approvedBy = approvedBy;
      }
      if (hasSignedUpload) {
        reqItem.signedLetterFileName = signedLetterFileName;
        reqItem.signedLetterFileUrl = signedLetterFileUrl;
      }
      if (hasSignatureOverlay) {
        reqItem.adminSignatureUrl = adminSignatureUrl;
      }

      recordAuditLog({
        actorName: "Equipment Admin",
        actorEmail: "admin@jdjs.edu",
        actorRole: "Admin",
        category: "Borrow",
        action:
          nextStatus === "Returned"
            ? "Item Returned"
            : `Request ${nextStatus}`,
        target: `${reqItem.requestCode} · ${reqItem.equipmentName}`,
        details: `${reqItem.borrowerName} (${reqItem.email}) status changed from ${prevStatus} to ${nextStatus}.`,
      });

      return {
        status: 200,
        body: {
          message: `Request ${reqItem.requestCode} updated to ${nextStatus}.`,
          ...getAdminOverviewPayload(),
        },
      };
    }
  );
}
