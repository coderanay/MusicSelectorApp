import { NextRequest, NextResponse } from "next/server";
import { sessions } from "@/lib/sessions";

const SONG_REMOVAL_COOLDOWN = 20 * 60 * 1000; // 20 minutes

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await context.params;
  const session = sessions.get(sessionId);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const { songId, name, artist, albumImage, userId } = await request.json();

  if (!songId || !name || !artist || !userId) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  // Check if song was recently removed
  const recentlyRemoved = session.removedSongs.find(
    (removed) =>
      removed.id === songId &&
      Date.now() - removed.removedAt.getTime() < SONG_REMOVAL_COOLDOWN
  );

  if (recentlyRemoved) {
    const timeLeft =
      SONG_REMOVAL_COOLDOWN -
      (Date.now() - recentlyRemoved.removedAt.getTime());
    const minutesLeft = Math.ceil(timeLeft / (60 * 1000));
    return NextResponse.json(
      {
        error: `Song is on cooldown. Can be added again in ${minutesLeft} minutes.`,
      },
      { status: 400 }
    );
  }

  // Check if song already exists
  const existingSong = session.songs.find((song) => song.id === songId);
  if (existingSong) {
    return NextResponse.json(
      { error: "Song already in the list" },
      { status: 400 }
    );
  }

  const newSong = {
    id: songId,
    name,
    artist,
    albumImage,
    votes: 0,
    addedBy: userId,
    addedAt: new Date(),
  };

  session.songs.push(newSong);

  return NextResponse.json({ song: newSong });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await context.params;
  const session = sessions.get(sessionId);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const songId = searchParams.get("songId");

  if (!songId) {
    return NextResponse.json({ error: "Song ID is required" }, { status: 400 });
  }

  const songIndex = session.songs.findIndex((song) => song.id === songId);
  if (songIndex === -1) {
    return NextResponse.json({ error: "Song not found" }, { status: 404 });
  }

  // Remove song and add to removed list
  session.songs.splice(songIndex, 1);
  session.removedSongs.push({
    id: songId,
    removedAt: new Date(),
  });

  // Clean up old removed songs (older than cooldown period)
  session.removedSongs = session.removedSongs.filter(
    (removed) =>
      Date.now() - removed.removedAt.getTime() < SONG_REMOVAL_COOLDOWN
  );

  return NextResponse.json({ success: true });
}
