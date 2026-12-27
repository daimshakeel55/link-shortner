import { NextResponse } from "next/server";

export function POST() {
  return NextResponse.json({ error: "SharkVault is invite only." }, { status: 403 });
}
