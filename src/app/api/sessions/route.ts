import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { sessions } from "@/lib/sessions";

export async function POST(request: NextRequest) {
  const { name } = await request.json();

  if (!name?.trim()) {
    return NextResponse.json(
      { error: "Session name is required" },
      { status: 400 }
    );
  }

  const sessionId = uuidv4();
  const session = {
    id: sessionId,
    name: name.trim(),
    createdAt: new Date(),
    songs: [],
    removedSongs: [],
    userVotes: new Map(),
  };

  sessions.set(sessionId, session);

  return NextResponse.json({ sessionId });
}

export async function GET() {
  const sessionList = Array.from(sessions.values()).map((session) => ({
    id: session.id,
    name: session.name,
    createdAt: session.createdAt,
    songCount: session.songs.length,
  }));

  return NextResponse.json({ sessions: sessionList });
}
