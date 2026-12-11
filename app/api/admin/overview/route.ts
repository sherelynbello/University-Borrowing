import { connection, NextResponse } from "next/server";
import { getAdminOverviewPayload } from "@/lib/library-store";

export async function GET() {
  await connection();
  return NextResponse.json(getAdminOverviewPayload());
}
