"use client";

import { useState } from "react";

interface SessionData {
  id: string;
  name: string;
  createdAt: string;
  songs: any[];
}

interface SessionInfoProps {
  sessionData: SessionData;
  sessionId: string;
  voteCooldownTime: number | null;
}

export default function SessionInfo({
  sessionData,
  sessionId,
  voteCooldownTime,
}: SessionInfoProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/session/${sessionId}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = shareUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="card">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-spotify-green mb-2">
            {sessionData.name}
          </h1>
          <div className="text-gray-400 text-sm space-y-1">
            <p>Created: {formatDate(sessionData.createdAt)}</p>
            <p>Songs in queue: {sessionData.songs.length}</p>
            {voteCooldownTime && voteCooldownTime > 0 && (
              <p className="text-yellow-400">
                ⏱️ You can vote again in{" "}
                {Math.ceil(voteCooldownTime / (60 * 1000))} minutes
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={copyToClipboard}
            className={`btn-primary transition-all ${
              copied ? "bg-green-600" : ""
            }`}
          >
            {copied ? "✓ Copied!" : "📋 Share Session"}
          </button>

          <div className="text-xs text-gray-500 max-w-xs">
            Share this URL with others to let them join and vote
          </div>
        </div>
      </div>

      {/* Session Rules */}
      <div className="mt-6 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
        <h3 className="text-lg font-semibold text-white mb-3">
          📋 Session Rules
        </h3>
        <ul className="text-sm text-gray-300 space-y-2">
          <li>• Users can vote once every 5 minutes</li>
          <li>• Songs are sorted by vote count in real-time</li>
          <li>• Removed songs cannot be re-added for 20 minutes</li>
          <li>• Anyone with the link can join and participate</li>
        </ul>
      </div>
    </div>
  );
}
