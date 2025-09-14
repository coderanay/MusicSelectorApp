"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import SpotifySearch from "@/components/SpotifySearch";
import SongList from "@/components/SongList";
import SessionInfo from "@/components/SessionInfo";

interface Song {
  id: string;
  name: string;
  artist: string;
  albumImage: string;
  votes: number;
  addedBy: string;
  addedAt: string;
}

interface SessionData {
  id: string;
  name: string;
  createdAt: string;
  songs: Song[];
  userVotes: Record<string, { lastVoteTime: string; songId: string }>;
}

export default function SessionPage() {
  const params = useParams();
  const sessionId = params.sessionId as string;
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId] = useState(() => {
    if (typeof window !== "undefined") {
      let id = localStorage.getItem("userId");
      if (!id) {
        id = uuidv4();
        localStorage.setItem("userId", id);
      }
      return id;
    }
    return uuidv4();
  });

  const fetchSessionData = async () => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}`);
      if (!response.ok) {
        throw new Error("Session not found");
      }
      const data = await response.json();
      setSessionData(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load session");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/sessions/${sessionId}`);
        if (!response.ok) {
          throw new Error("Session not found");
        }
        const data = await response.json();
        setSessionData(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load session");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // Poll for updates every 5 seconds for real-time updates
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [sessionId]);

  const handleSongAdded = () => {
    fetchSessionData();
  };

  const handleVote = async (songId: string) => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}/vote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ songId, userId }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error);
        return;
      }

      fetchSessionData();
    } catch (error) {
      console.error("Failed to vote:", error);
      alert("Failed to vote. Please try again.");
    }
  };

  const handleRemoveSong = async (songId: string) => {
    if (!confirm("Are you sure you want to remove this song?")) return;

    try {
      const response = await fetch(
        `/api/sessions/${sessionId}/songs?songId=${songId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const data = await response.json();
        alert(data.error);
        return;
      }

      fetchSessionData();
    } catch (error) {
      console.error("Failed to remove song:", error);
      alert("Failed to remove song. Please try again.");
    }
  };

  const getVoteCooldownTime = () => {
    if (!sessionData?.userVotes[userId]) return null;

    const lastVoteTime = new Date(
      sessionData.userVotes[userId].lastVoteTime
    ).getTime();
    const cooldownEnd = lastVoteTime + 5 * 60 * 1000; // 5 minutes
    const timeLeft = cooldownEnd - Date.now();

    return timeLeft > 0 ? timeLeft : null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-spotify-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-spotify-green mx-auto mb-4"></div>
          <p className="text-gray-300">Loading session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-spotify-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 text-xl mb-4">{error}</p>
          <button
            onClick={() => (window.location.href = "/")}
            className="btn-primary"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (!sessionData) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-spotify-black via-spotify-dark to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <SessionInfo
          sessionData={sessionData}
          sessionId={sessionId}
          voteCooldownTime={getVoteCooldownTime()}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div>
            <SpotifySearch
              sessionId={sessionId}
              userId={userId}
              onSongAdded={handleSongAdded}
            />
          </div>

          <div>
            <SongList
              songs={sessionData.songs}
              onVote={handleVote}
              onRemove={handleRemoveSong}
              userId={userId}
              userVotes={sessionData.userVotes}
              voteCooldownTime={getVoteCooldownTime()}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
