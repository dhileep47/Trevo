import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const portfolioItemId = searchParams.get("portfolioItemId");

    if (!portfolioItemId) {
      return NextResponse.json(
        { error: "Portfolio item ID is required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("suggestions")
      .select("*")
      .eq("portfolio_item_id", portfolioItemId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { portfolioItemId, suggestion, message } = body;

    if (!portfolioItemId || !suggestion) {
      return NextResponse.json(
        { error: "Portfolio item ID and suggestion are required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("suggestions")
      .insert({
        portfolio_item_id: portfolioItemId,
        admin_id: "system", // Temporary system user
        suggestion,
        message,
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
