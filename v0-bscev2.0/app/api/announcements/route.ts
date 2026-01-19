import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// ⚠️ IMPORTANT: Forces this route to run dynamically so it doesn't cache stale data
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token")?.value;

    // Get section from query params
    const { searchParams } = new URL(request.url);
    const section = searchParams.get("section");

    if (!section) {
      return NextResponse.json({ message: "Section is required" }, { status: 400 });
    }

    // Defines your Backend URL
    // If you haven't set the env var yet, it falls back to your Render link
    const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "https://bsce-backend.onrender.com";

    // Call the Backend API with section parameter
    const res = await fetch(`${BACKEND_URL}/api/announcements?section=${section}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        // Pass the auth token to the backend so it knows who is asking
        ...(token && { "Cookie": `auth-token=${token}` }),
      },
      cache: "no-store",
    });

    // If the backend says "Not Authenticated", we tell the frontend the same
    if (res.status === 401) {
      return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
    }

    if (!res.ok) {
      // If the backend route doesn't exist yet or errors, return empty list to prevent crash
      console.error(`Backend error: ${res.status}`);
      return NextResponse.json({ announcements: [] });
    }

    const data = await res.json();

    // The frontend expects the data wrapped in an object called "announcements"
    // We check if the backend sent an array or an object and format it correctly
    const finalData = Array.isArray(data) ? data : (data.announcements || []);

    return NextResponse.json({ announcements: finalData });

  } catch (error) {
    console.error("Proxy Error:", error);
    // Return empty list on crash so the UI simply says "No announcements" instead of breaking
    return NextResponse.json({ announcements: [] }, { status: 500 });
  }
}