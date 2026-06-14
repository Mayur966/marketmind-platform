"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

const serialize = (obj) => ({
  ...obj,
  quantity: obj.quantity.toNumber(),
  buyPrice: obj.buyPrice.toNumber(),
});

export async function addHolding(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) throw new Error("User not found");

  // Validate symbol and warm the price cache in one call
  let quote;
  try {
    quote = await yahooFinance.quote(data.symbol);
  } catch {
    throw new Error(`"${data.symbol}" is not a valid stock symbol`);
  }
  if (!quote?.regularMarketPrice) {
    throw new Error(`Could not fetch price for "${data.symbol}"`);
  }

  const holding = await db.holding.create({
    data: {
      symbol: data.symbol,
      quantity: parseFloat(data.quantity),
      buyPrice: parseFloat(data.buyPrice),
      purchaseDate: data.purchaseDate,
      userId: user.id,
    },
  });

  await db.stockPrice.upsert({
    where: { symbol: data.symbol },
    update: {
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange ?? 0,
      changePercent: quote.regularMarketChangePercent ?? 0,
      currency: quote.currency ?? "USD",
      updatedAt: new Date(),
    },
    create: {
      symbol: data.symbol,
      price: quote.regularMarketPrice,
      change: quote.regularMarketChange ?? 0,
      changePercent: quote.regularMarketChangePercent ?? 0,
      currency: quote.currency ?? "USD",
    },
  });

  revalidatePath("/portfolio");
  return { success: true, data: serialize(holding) };
}

export async function deleteHolding(holdingId) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) throw new Error("User not found");

  await db.holding.delete({
    where: { id: holdingId, userId: user.id },
  });

  revalidatePath("/portfolio");
  return { success: true };
}

export async function getHoldings() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) throw new Error("User not found");

  const holdings = await db.holding.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const symbols = [...new Set(holdings.map((h) => h.symbol))];
  const prices = await db.stockPrice.findMany({
    where: { symbol: { in: symbols } },
  });
  const priceMap = Object.fromEntries(prices.map((p) => [p.symbol, p]));

  return holdings.map((h) => {
    const price = priceMap[h.symbol];
    const qty = h.quantity.toNumber();
    const buy = h.buyPrice.toNumber();
    const current = price ? price.price.toNumber() : null;
    const costBasis = qty * buy;
    const currentValue = current !== null ? qty * current : null;
    const gainLoss = currentValue !== null ? currentValue - costBasis : null;
    const gainLossPct = gainLoss !== null ? (gainLoss / costBasis) * 100 : null;

    return {
      ...serialize(h),
      purchaseDate: h.purchaseDate.toISOString(),
      createdAt: h.createdAt.toISOString(),
      updatedAt: h.updatedAt.toISOString(),
      currentPrice: current,
      change: price ? price.change.toNumber() : null,
      changePercent: price ? price.changePercent.toNumber() : null,
      currency: price?.currency ?? "USD",
      priceUpdatedAt: price ? price.updatedAt.toISOString() : null,
      costBasis,
      currentValue,
      gainLoss,
      gainLossPct,
    };
  });
}

// Called by Inngest — not user-facing
export async function refreshPricesForSymbols(symbols) {
  if (!symbols.length) return { updated: 0 };

  const quotes = await yahooFinance.quote(symbols);
  const results = Array.isArray(quotes) ? quotes : [quotes];

  await Promise.all(
    results.map((q) =>
      db.stockPrice.upsert({
        where: { symbol: q.symbol },
        update: {
          price: q.regularMarketPrice,
          change: q.regularMarketChange ?? 0,
          changePercent: q.regularMarketChangePercent ?? 0,
          currency: q.currency ?? "USD",
          updatedAt: new Date(),
        },
        create: {
          symbol: q.symbol,
          price: q.regularMarketPrice,
          change: q.regularMarketChange ?? 0,
          changePercent: q.regularMarketChangePercent ?? 0,
          currency: q.currency ?? "USD",
        },
      })
    )
  );

  return { updated: results.length };
}
