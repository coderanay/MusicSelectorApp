import { NextRequest, NextResponse } from "next/server";
import { sessions } from "@/lib/sessions";

const VOTE_COOLDOWN = 5 * 60 * 1000; // 5 minutes

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await context.params;
  const session = sessions.get(sessionId);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const { songId, userId } = await request.json();

  if (!songId || !userId) {
    return NextResponse.json(
      { error: "Song ID and User ID are required" },
      { status: 400 }
    );
  }

  // Check if user can vote (cooldown)
  const userLastVote = session.userVotes.get(userId);
  if (userLastVote) {
    const timeSinceLastVote = Date.now() - userLastVote.lastVoteTime.getTime();
    if (timeSinceLastVote < VOTE_COOLDOWN) {
      const timeLeft = VOTE_COOLDOWN - timeSinceLastVote;
      const minutesLeft = Math.ceil(timeLeft / (60 * 1000));
      return NextResponse.json(
        {
          error: `You can vote again in ${minutesLeft} minutes.`,
          timeLeft: timeLeft,
        },
        { status: 400 }
      );
    }
  }

  // Find the song
  const song = session.songs.find((s) => s.id === songId);
  if (!song) {
    return NextResponse.json({ error: "Song not found" }, { status: 404 });
  }

  // If user had voted for a different song, remove that vote
  if (userLastVote && userLastVote.songId !== songId) {
    const previousSong = session.songs.find(
      (s) => s.id === userLastVote.songId
    );
    if (previousSong) {
      previousSong.votes = Math.max(0, previousSong.votes - 1);
    }
  }

  // Add vote to the song (only if not already voted for this song)
  if (!userLastVote || userLastVote.songId !== songId) {
    song.votes += 1;
  }

  // Update user's vote record
  session.userVotes.set(userId, {
    lastVoteTime: new Date(),
    songId: songId,
  });

  return NextResponse.json({
    success: true,
    newVoteCount: song.votes,
    nextVoteTime: Date.now() + VOTE_COOLDOWN,
  });
}
