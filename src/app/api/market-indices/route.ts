import { NextResponse } from "next/server";
import { getMarketIndices } from "@/lib/stock-price";

export async function GET() {
  try {
    const indices = await getMarketIndices();
    return NextResponse.json(indices);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch market indices" },
      { status: 500 }
    );
  }
}
