import { NextRequest, NextResponse } from "next/server";

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;

// Cache for access token
let accessToken: string | null = null;
let tokenExpiry: number = 0;

async function getAccessToken(): Promise<string> {
  // Return cached token if still valid
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error("Spotify credentials not configured");
  }

  try {
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${Buffer.from(
          `${CLIENT_ID}:${CLIENT_SECRET}`
        ).toString("base64")}`,
      },
      body: "grant_type=client_credentials",
    });

    if (!response.ok) {
      throw new Error(`Spotify auth failed: ${response.status}`);
    }

    const data = await response.json();
    accessToken = data.access_token;
    // Set expiry to 50 minutes (tokens last 1 hour)
    tokenExpiry = Date.now() + (data.expires_in - 600) * 1000;

    return accessToken!; // We know it's not null at this point
  } catch (error) {
    console.error("Failed to get Spotify access token:", error);
    throw new Error("Failed to authenticate with Spotify");
  }
}

async function searchTracks(query: string): Promise<any[]> {
  try {
    const token = await getAccessToken();

    const response = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(
        query
      )}&type=track&limit=20&market=US`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Spotify search failed: ${response.status}`);
    }

    const data = await response.json();

    return data.tracks.items.map((track: any) => ({
      id: track.id,
      name: track.name,
      artist: track.artists[0]?.name || "Unknown Artist",
      album: track.album.name,
      albumImage: track.album.images[0]?.url || "/placeholder-album.png",
      preview_url: track.preview_url,
      external_url: track.external_urls?.spotify,
      duration_ms: track.duration_ms,
    }));
  } catch (error) {
    console.error("Spotify search error:", error);
    throw error;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json(
      { error: "Query parameter is required" },
      { status: 400 }
    );
  }

  // Check if Spotify credentials are configured
  if (!CLIENT_ID || !CLIENT_SECRET) {
    console.warn("Spotify credentials not configured, using mock data");

    // Fallback to mock data if credentials not set
    const mockResults = [
      {
        id: "mock_track1",
        name: "Blinding Lights",
        artist: "The Weeknd",
        album: "After Hours",
        albumImage:
          "https://i.scdn.co/image/ab67616d0000b273c06f0e8b33d2d5bb0f36c8de",
        preview_url: null,
        external_url: "https://open.spotify.com/track/0VjIjW4GlULA64jZtv6X1N",
        duration_ms: 200040,
      },
      {
        id: "mock_track2",
        name: "Watermelon Sugar",
        artist: "Harry Styles",
        album: "Fine Line",
        albumImage:
          "https://i.scdn.co/image/ab67616d0000b273d9985092cd88399b68fe3f85",
        preview_url: null,
        external_url: "https://open.spotify.com/track/6UelLqGlWMcVH1E5c4H7lY",
        duration_ms: 174000,
      },
      {
        id: "mock_track3",
        name: "Levitating",
        artist: "Dua Lipa",
        album: "Future Nostalgia",
        albumImage:
          "https://i.scdn.co/image/ab67616d0000b273c8b444df094279e70d0ed856",
        preview_url: null,
        external_url: "https://open.spotify.com/track/463CkQjx2Zk1yXoBuierM9",
        duration_ms: 203064,
      },
    ];

    const filteredResults = mockResults.filter(
      (track) =>
        track.name.toLowerCase().includes(query.toLowerCase()) ||
        track.artist.toLowerCase().includes(query.toLowerCase()) ||
        track.album.toLowerCase().includes(query.toLowerCase())
    );

    return NextResponse.json({ tracks: filteredResults });
  }

  try {
    const tracks = await searchTracks(query);
    return NextResponse.json({ tracks });
  } catch (error) {
    console.error("Search failed:", error);
    return NextResponse.json(
      { error: "Failed to search tracks" },
      { status: 500 }
    );
  }
}
