import { NextResponse } from "next/server";
import { getStockPrice } from "@/lib/stock-price";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol");

  if (!symbol) {
    return NextResponse.json({ error: "Symbol is required" }, { status: 400 });
  }

  try {
    const price = await getStockPrice(symbol);
    return NextResponse.json(price);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch stock price" },
      { status: 500 }
    );
  }
}
