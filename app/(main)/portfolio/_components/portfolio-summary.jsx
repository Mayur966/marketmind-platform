"use client";

import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function DeltaBadge({ value, suffix = "" }) {
  const positive = value >= 0;
  return (
    <span
      className={cn(
        "flex items-center text-sm font-medium",
        positive ? "text-green-600" : "text-red-500"
      )}
    >
      {positive ? (
        <ArrowUpRight className="h-4 w-4" />
      ) : (
        <ArrowDownRight className="h-4 w-4" />
      )}
      {Math.abs(value).toFixed(2)}
      {suffix}
    </span>
  );
}

export function PortfolioSummary({ totals, holdingCount }) {
  const { totalValue, totalGainLoss, totalDayChange, costBasis } = totals;
  const totalGainLossPct =
    costBasis > 0 ? (totalGainLoss / costBasis) * 100 : 0;

  if (holdingCount === 0) return null;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Portfolio Value
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">${totalValue.toFixed(2)}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {holdingCount} holding{holdingCount !== 1 ? "s" : ""}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Gain / Loss
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ${Math.abs(totalGainLoss).toFixed(2)}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <DeltaBadge value={totalGainLoss} />
            <span className="text-muted-foreground text-xs">·</span>
            <DeltaBadge value={totalGainLossPct} suffix="%" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {"Today's Change"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ${Math.abs(totalDayChange).toFixed(2)}
          </div>
          <div className="mt-1">
            <DeltaBadge value={totalDayChange} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
