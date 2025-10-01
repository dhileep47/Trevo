import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import type { Database } from "@/types/supabase";

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch user details from Clerk
    const response = await fetch(`https://api.clerk.dev/v1/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
      },
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Failed to fetch user from Clerk" }, { status: 500 });
    }

    const clerkUser = await response.json();

    // Create Supabase client with service role
    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          get: () => "",
          set: () => {},
          remove: () => {},
        },
      }
    );

    // Sync user to Supabase
    const { data, error } = await supabase
      .from("users")
      .upsert({
        id: userId,
        email: clerkUser.email_addresses?.[0]?.email_address || clerkUser.primary_email_address_id,
        role: clerkUser.public_metadata?.role || "USER",
      } as any)
      .select()
      .single();

    if (error) {
      console.error("Error syncing user to Supabase:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      message: "User synced successfully",
      user: data
    });
  } catch (error: any) {
    console.error("Sync error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
