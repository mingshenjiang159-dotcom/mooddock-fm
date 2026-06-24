import { NextResponse } from "next/server";
import { buildFeedbackStationPayload } from "@/lib/station/buildStationPayload";
import type { StationState } from "@/lib/station/types";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    message?: string;
    stationState?: StationState;
    currentTrackId?: string;
  };

  if (!body.message || !body.stationState) {
    return NextResponse.json({ error: "message and stationState are required" }, { status: 400 });
  }

  const payload = await buildFeedbackStationPayload(
    body.stationState,
    body.message,
    body.currentTrackId
  );

  return NextResponse.json(payload);
}
