import { NextResponse } from "next/server";

export function POST() {
  return NextResponse.json({ error: "Registration is closed." }, { status: 403 });
}
