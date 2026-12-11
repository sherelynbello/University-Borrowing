import { NextResponse } from "next/server";
import { withIdempotency } from "@/lib/idempotency";
import {
  EQUIPMENT_CATEGORIES,
  EquipmentCondition,
  getAdminOverviewPayload,
  getLibraryState,
  recordAuditLog,
} from "@/lib/library-store";
import { readJsonBody } from "@/lib/request-helpers";

interface CreateEquipmentPayload {
  name?: string;
  brandModel?: string;
  serialCode?: string;
  category?: string;
  storageLocation?: string;
  condition?: EquipmentCondition;
  totalUnits?: number;
  availableUnits?: number;
  imageUrl?: string | null;
}

interface UpdateEquipmentPayload extends CreateEquipmentPayload {
  id?: string;
}

interface DeleteEquipmentPayload {
  id?: string;
}

const VALID_CONDITIONS: EquipmentCondition[] = [
  "Good",
  "Under Maintenance",
  "Needs Repair",
];

export async function POST(request: Request) {
  const parsed = await readJsonBody<CreateEquipmentPayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(
    request,
    "admin:equipment:create",
    parsed.rawBody,
    async () => {
      const name = (parsed.data.name ?? "").trim();
      const brandModel = (parsed.data.brandModel ?? "").trim();
      const serialCode = (parsed.data.serialCode ?? "").trim().toUpperCase();
      const category = (parsed.data.category ?? "").trim();
      const storageLocation = (parsed.data.storageLocation ?? "").trim();
      const condition = parsed.data.condition ?? "Good";
      const totalUnits = Number(parsed.data.totalUnits ?? 1);
      const availableUnits = Number(
        parsed.data.availableUnits ?? parsed.data.totalUnits ?? 1
      );
      const imageUrl =
        typeof parsed.data.imageUrl === "string" && parsed.data.imageUrl.trim()
          ? parsed.data.imageUrl.trim()
          : undefined;

      if (name.length < 3 || brandModel.length < 2 || serialCode.length < 2) {
        return {
          status: 400,
          body: {
            error: "Equipment name, brand/model, and serial code are required.",
          },
        };
      }

      if (
        !EQUIPMENT_CATEGORIES.includes(
          category as (typeof EQUIPMENT_CATEGORIES)[number]
        )
      ) {
        return {
          status: 400,
          body: { error: "Select a valid equipment category." },
        };
      }

      if (storageLocation.length < 3) {
        return {
          status: 400,
          body: { error: "Storage location is required." },
        };
      }

      if (!VALID_CONDITIONS.includes(condition)) {
        return { status: 400, body: { error: "Invalid equipment condition." } };
      }

      if (!Number.isFinite(totalUnits) || totalUnits < 1) {
        return {
          status: 400,
          body: { error: "Total units must be at least 1." },
        };
      }

      if (
        !Number.isFinite(availableUnits) ||
        availableUnits < 0 ||
        availableUnits > totalUnits
      ) {
        return {
          status: 400,
          body: {
            error: "Available units must be between 0 and total units.",
          },
        };
      }

      const state = getLibraryState();
      const maxNumericId = Array.from(state.equipment.values()).reduce(
        (max, item) => Math.max(max, item.numericId),
        0
      );
      const numericId = maxNumericId + 1;
      const id = `eq-${numericId}`;

      state.equipment.set(id, {
        id,
        numericId,
        name,
        brandModel,
        serialCode,
        category,
        storageLocation,
        condition,
        totalUnits: Math.floor(totalUnits),
        availableUnits: Math.floor(availableUnits),
        imageUrl,
      });

      recordAuditLog({
        actorName: "Equipment Admin",
        actorEmail: "admin@jdjs.edu",
        actorRole: "Admin",
        category: "Inventory",
        action: "Equipment Added",
        target: `${serialCode} · ${name}`,
        details: `Added ${Math.floor(totalUnits)} unit(s) under ${category} (${condition}).`,
      });

      return {
        status: 201,
        body: {
          message: `Added "${name}" (${serialCode}) to inventory.`,
          ...getAdminOverviewPayload(),
        },
      };
    }
  );
}

export async function PATCH(request: Request) {
  const parsed = await readJsonBody<UpdateEquipmentPayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(
    request,
    "admin:equipment:update",
    parsed.rawBody,
    async () => {
      const id = (parsed.data.id ?? "").trim();
      if (!id) {
        return { status: 400, body: { error: "Equipment ID is required." } };
      }

      const state = getLibraryState();
      const existing = state.equipment.get(id);
      if (!existing) {
        return { status: 404, body: { error: "Equipment item not found." } };
      }

      const name = (parsed.data.name ?? existing.name).trim();
      const brandModel = (parsed.data.brandModel ?? existing.brandModel).trim();
      const serialCode = (parsed.data.serialCode ?? existing.serialCode)
        .trim()
        .toUpperCase();
      const category = (parsed.data.category ?? existing.category).trim();
      const storageLocation = (
        parsed.data.storageLocation ?? existing.storageLocation
      ).trim();
      const condition = parsed.data.condition ?? existing.condition;
      const totalUnits = Number(parsed.data.totalUnits ?? existing.totalUnits);
      const availableUnits = Number(
        parsed.data.availableUnits ?? existing.availableUnits
      );
      const nextImageUrl =
        parsed.data.imageUrl === null || parsed.data.imageUrl === ""
          ? undefined
          : typeof parsed.data.imageUrl === "string"
          ? parsed.data.imageUrl.trim()
          : existing.imageUrl;

      if (name.length < 3 || brandModel.length < 2 || serialCode.length < 2) {
        return {
          status: 400,
          body: {
            error: "Equipment name, brand/model, and serial code are required.",
          },
        };
      }

      if (
        !EQUIPMENT_CATEGORIES.includes(
          category as (typeof EQUIPMENT_CATEGORIES)[number]
        )
      ) {
        return { status: 400, body: { error: "Invalid category." } };
      }

      if (!VALID_CONDITIONS.includes(condition)) {
        return { status: 400, body: { error: "Invalid condition." } };
      }

      if (!Number.isFinite(totalUnits) || totalUnits < 1) {
        return {
          status: 400,
          body: { error: "Total units must be at least 1." },
        };
      }

      if (
        !Number.isFinite(availableUnits) ||
        availableUnits < 0 ||
        availableUnits > totalUnits
      ) {
        return {
          status: 400,
          body: {
            error: "Available units must be between 0 and total units.",
          },
        };
      }

      state.equipment.set(id, {
        ...existing,
        name,
        brandModel,
        serialCode,
        category,
        storageLocation,
        condition,
        totalUnits: Math.floor(totalUnits),
        availableUnits: Math.floor(availableUnits),
        imageUrl: nextImageUrl,
      });

      recordAuditLog({
        actorName: "Equipment Admin",
        actorEmail: "admin@jdjs.edu",
        actorRole: "Admin",
        category: "Inventory",
        action: "Equipment Updated",
        target: `${serialCode} · ${name}`,
        details: `Condition: ${condition}, Available: ${Math.floor(availableUnits)}/${Math.floor(totalUnits)}.`,
      });

      return {
        status: 200,
        body: {
          message: `Updated "${name}" (${serialCode}).`,
          ...getAdminOverviewPayload(),
        },
      };
    }
  );
}

export async function DELETE(request: Request) {
  const parsed = await readJsonBody<DeleteEquipmentPayload>(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  return withIdempotency(
    request,
    "admin:equipment:delete",
    parsed.rawBody,
    async () => {
      const id = (parsed.data.id ?? "").trim();
      if (!id) {
        return { status: 400, body: { error: "Equipment ID is required." } };
      }

      const state = getLibraryState();
      const existing = state.equipment.get(id);
      if (!existing) {
        return {
          status: 200,
          body: {
            message: "Equipment already removed.",
            ...getAdminOverviewPayload(),
          },
        };
      }

      const hasActiveBorrow = Array.from(state.requests.values()).some(
        (r) => r.equipmentId === id && r.status === "Approved"
      );
      if (hasActiveBorrow) {
        return {
          status: 409,
          body: {
            error: `Cannot delete "${existing.name}" while it has active approved borrows.`,
          },
        };
      }

      state.equipment.delete(id);

      recordAuditLog({
        actorName: "Equipment Admin",
        actorEmail: "admin@jdjs.edu",
        actorRole: "Admin",
        category: "Inventory",
        action: "Equipment Removed",
        target: `${existing.serialCode} · ${existing.name}`,
        details: `Removed from ${existing.category}.`,
      });

      return {
        status: 200,
        body: {
          message: `Removed "${existing.name}" from inventory.`,
          ...getAdminOverviewPayload(),
        },
      };
    }
  );
}
