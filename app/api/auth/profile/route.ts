import { NextResponse } from "next/server";
import { withIdempotency } from "@/lib/idempotency";
import {
  EMAIL_REGEX,
  formatDisplayName,
  getLibraryState,
  MEMBER_ROLES,
  MemberRole,
  normalizeEmail,
  serializeStudent,
} from "@/lib/library-store";
import { checkRateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/request-helpers";

interface ProfileUpdatePayload {
  currentEmail?: string;
  firstName?: string;
  lastName?: string;
  middleName?: string;
  middleInitial?: string;
  extension?: string;
  sex?: string;
  birthdate?: string;
  contactNumber?: string;
  memberRole?: MemberRole;
  memberId?: string;
  course?: string;
  email?: string;
  avatarUrl?: string | null;
  idCardUrl?: string | null;
}

const CONTACT_REGEX = /^[+\d][\d\s-]{8,18}$/;

export async function POST(request: Request) {
  const limited = checkRateLimit(request, "auth:profile", 8, 15_000);
  if (limited) return limited;
  const parsed = await readJsonBody<ProfileUpdatePayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(request, "auth:profile", parsed.rawBody, async () => {
    const currentEmail = normalizeEmail(parsed.data.currentEmail ?? "");
    const email = normalizeEmail(parsed.data.email ?? currentEmail);
    const firstName = (parsed.data.firstName ?? "").trim();
    const lastName = (parsed.data.lastName ?? "").trim();
    const middleName = (
      parsed.data.middleName ??
      parsed.data.middleInitial ??
      ""
    ).trim();
    const extension = (parsed.data.extension ?? "None").trim();
    const sex = (parsed.data.sex ?? "").trim();
    const birthdate = (parsed.data.birthdate ?? "").trim();
    const contactNumber = (parsed.data.contactNumber ?? "").trim();
    const memberRole = parsed.data.memberRole;
    const memberId = (parsed.data.memberId ?? "").trim();
    const course = (parsed.data.course ?? "").trim();

    if (!EMAIL_REGEX.test(currentEmail) || !EMAIL_REGEX.test(email)) {
      return { status: 400, body: { error: "Enter a valid email address." } };
    }

    if (firstName.length < 2 || lastName.length < 2) {
      return {
        status: 400,
        body: { error: "First name and last name are required." },
      };
    }

    if (!CONTACT_REGEX.test(contactNumber)) {
      return {
        status: 400,
        body: { error: "Enter a valid contact number." },
      };
    }

    if (!memberRole || !MEMBER_ROLES.includes(memberRole)) {
      return {
        status: 400,
        body: {
          error:
            "Please select your Member Type (Student, Faculty, or Staff).",
        },
      };
    }

    if (!/^\d{4,}$/.test(memberId)) {
      const idLabel =
        memberRole === "Student"
          ? "Student ID"
          : memberRole === "Faculty"
          ? "Faculty ID"
          : "Staff ID";
      return {
        status: 400,
        body: {
          error: `Please enter a valid ${idLabel} using numbers only (at least 4 digits).`,
        },
      };
    }

    if (course.length < 2) {
      const courseLabel =
        memberRole === "Faculty"
          ? "Faculty Department / College"
          : memberRole === "Staff"
          ? "Office / Department"
          : "Course / Program";
      return {
        status: 400,
        body: { error: `Please enter your ${courseLabel}.` },
      };
    }

    const { students, requests, accountRequests } = getLibraryState();
    const existing = students.get(currentEmail);
    if (!existing || existing.deactivated) {
      return { status: 404, body: { error: "Account not found." } };
    }

    const pendingAccountReq = Array.from(accountRequests.values()).find(
      (r) => r.email === currentEmail && r.status === "Pending"
    );
    if (pendingAccountReq) {
      return {
        status: 403,
        body: {
          error:
            "Profile editing is locked while your account deactivation or deletion request is pending admin review.",
        },
      };
    }

    const resolvedAvatar =
      parsed.data.avatarUrl === null
        ? undefined
        : parsed.data.avatarUrl ?? existing.avatarUrl;

    const resolvedIdCard =
      parsed.data.idCardUrl === null
        ? undefined
        : parsed.data.idCardUrl ?? existing.idCardUrl;

    if (!resolvedAvatar) {
      return {
        status: 400,
        body: {
          error: "Please upload a profile picture to complete your profile.",
        },
      };
    }

    if (email !== currentEmail && students.has(email)) {
      return {
        status: 409,
        body: { error: `${email} is already in use by another account.` },
      };
    }

    const middleInitial = middleName
      ? `${middleName[0].toUpperCase()}.`
      : "";
    const fullName = formatDisplayName(
      firstName,
      middleName,
      lastName,
      extension
    );

    const updated = {
      ...existing,
      fullName,
      firstName,
      lastName,
      middleName,
      middleInitial,
      extension,
      sex: sex || existing.sex,
      birthdate: birthdate || existing.birthdate,
      contactNumber,
      memberRole,
      memberId,
      course: course || undefined,
      profileCompleted: true,
      email,
      avatarUrl: resolvedAvatar,
      idCardUrl: resolvedIdCard,
      idVerified: Boolean(resolvedIdCard && memberRole && memberId),
    };

    if (email !== currentEmail) {
      students.delete(currentEmail);
      for (const req of requests.values()) {
        if (req.email === currentEmail) {
          req.email = email;
          req.borrowerName = fullName;
        }
      }
    }
    students.set(email, updated);

    return {
      status: 200,
      body: {
        message: "Profile saved! Your account is verified and ready for borrowing.",
        student: serializeStudent(updated),
      },
    };
  });
}
