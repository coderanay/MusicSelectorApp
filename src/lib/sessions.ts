// Shared session storage for the application
// Use globalThis to persist across hot reloads in development
declare global {
  var __sessions:
    | Map<
        string,
        {
          id: string;
          name: string;
          createdAt: Date;
          songs: Array<{
            id: string;
            name: string;
            artist: string;
            albumImage: string;
            votes: number;
            addedBy: string;
            addedAt: Date;
          }>;
          removedSongs: Array<{
            id: string;
            removedAt: Date;
          }>;
          userVotes: Map<
            string,
            {
              lastVoteTime: Date;
              songId: string;
            }
          >;
        }
      >
    | undefined;
}

export const sessions =
  globalThis.__sessions ??
  new Map<
    string,
    {
      id: string;
      name: string;
      createdAt: Date;
      songs: Array<{
        id: string;
        name: string;
        artist: string;
        albumImage: string;
        votes: number;
        addedBy: string;
        addedAt: Date;
      }>;
      removedSongs: Array<{
        id: string;
        removedAt: Date;
      }>;
      userVotes: Map<
        string,
        {
          lastVoteTime: Date;
          songId: string;
        }
      >;
    }
  >();

if (process.env.NODE_ENV === "development") {
  globalThis.__sessions = sessions;
}
