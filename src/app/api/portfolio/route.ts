import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Always filter by user_id for security - admins shouldn't see all portfolios
  const { data, error } = await supabase
    .from("portfolio_items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { ticker, name, assetType = "STOCK", buyDate, buyPrice, quantity, notes } = body;

  // Validate required fields
  if (!ticker || !buyDate || !buyPrice || !quantity) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  console.log("Inserting portfolio item:", {
    user_id: userId,
    ticker,
    name,
    asset_type: assetType,
    buy_date: buyDate,
    buy_price: buyPrice,
    quantity,
    notes,
  });

  const { data, error } = await supabase
    .from("portfolio_items")
    .insert({
      user_id: userId,
      ticker,
      name, // Stock display name
      asset_type: assetType,
      buy_date: buyDate,
      buy_price: buyPrice,
      quantity,
      notes,
    })
    .select()
    .single();

  if (error) {
    console.error("Database error inserting portfolio item:", error);
    return NextResponse.json({
      error: error.message,
      details: error.details,
      hint: error.hint
    }, { status: 500 });
  }

  console.log("Successfully inserted portfolio item:", data);
  return NextResponse.json(data);
}
