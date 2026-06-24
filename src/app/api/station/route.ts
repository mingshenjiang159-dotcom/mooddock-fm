import { NextResponse } from "next/server";
import { buildInitialStationPayload } from "@/lib/station/buildStationPayload";
import type { CreateStationInput } from "@/lib/station/types";

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<CreateStationInput>;
  const payload = await buildInitialStationPayload({
    location: body.location ?? "Shanghai",
    weather: body.weather ?? "rainy",
    mood: body.mood ?? "sad",
    scene: body.scene ?? "work"
  });

  return NextResponse.json(payload);
}
