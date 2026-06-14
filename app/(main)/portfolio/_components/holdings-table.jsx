"use client";

import { useState, useEffect } from "react";
import { Trash2, MoreHorizontal, TrendingUp, TrendingDown } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { deleteHolding } from "@/actions/portfolio";
import useFetch from "@/hooks/use-fetch";

function Delta({ value, suffix = "", className }) {
  if (value === null || value === undefined) {
    return <span className="text-muted-foreground text-sm">—</span>;
  }
  const positive = value >= 0;
  return (
    <span
      className={cn(
        "flex items-center gap-0.5 font-medium text-sm",
        positive ? "text-green-600" : "text-red-500",
        className
      )}
    >
      {positive ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      {positive ? "+" : "-"}
      {Math.abs(value).toFixed(2)}
      {suffix}
    </span>
  );
}

export function HoldingsTable({ holdings }) {
  const [rows, setRows] = useState(holdings);

  const { loading: deleting, fn: deleteFn, data: deleteResult } = useFetch(deleteHolding);

  const handleDelete = async (id, symbol) => {
    await deleteFn(id);
    toast.success(`${symbol} removed from portfolio`);
  };

  useEffect(() => {
    if (deleteResult?.success) {
      // Optimistic removal — server revalidation will sync on next navigation
      setRows((prev) => prev.filter((h) => !deleting));
    }
  }, [deleteResult]);

  // Sync when parent re-renders after revalidatePath
  useEffect(() => {
    setRows(holdings);
  }, [holdings]);

  if (rows.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium text-muted-foreground">
            No holdings yet
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Click &quot;Add Holding&quot; to track your first stock.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">Holdings</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Symbol</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Avg Buy</TableHead>
                <TableHead className="text-right">Current Price</TableHead>
                <TableHead className="text-right">Total Value</TableHead>
                <TableHead className="text-right">Gain / Loss</TableHead>
                <TableHead className="text-right">Day Change</TableHead>
                <TableHead className="text-right">Purchased</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((h) => (
                <TableRow key={h.id}>
                  {/* Symbol */}
                  <TableCell>
                    <Badge variant="outline" className="font-mono font-semibold">
                      {h.symbol}
                    </Badge>
                  </TableCell>

                  {/* Quantity */}
                  <TableCell className="text-right">
                    {h.quantity.toLocaleString()}
                  </TableCell>

                  {/* Avg Buy Price */}
                  <TableCell className="text-right">
                    ${h.buyPrice.toFixed(2)}
                  </TableCell>

                  {/* Current Price */}
                  <TableCell className="text-right">
                    {h.currentPrice !== null ? (
                      `$${h.currentPrice.toFixed(2)}`
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        Updating…
                      </span>
                    )}
                  </TableCell>

                  {/* Total Value */}
                  <TableCell className="text-right font-medium">
                    {h.currentValue !== null ? (
                      `$${h.currentValue.toFixed(2)}`
                    ) : (
                      <span className="text-muted-foreground text-sm">—</span>
                    )}
                  </TableCell>

                  {/* Gain / Loss */}
                  <TableCell className="text-right">
                    <div className="flex flex-col items-end gap-0.5">
                      <Delta value={h.gainLoss} />
                      <Delta value={h.gainLossPct} suffix="%" />
                    </div>
                  </TableCell>

                  {/* Day Change */}
                  <TableCell className="text-right">
                    <Delta
                      value={
                        h.change !== null ? h.change * h.quantity : null
                      }
                    />
                  </TableCell>

                  {/* Purchase Date */}
                  <TableCell className="text-right text-sm text-muted-foreground">
                    {format(new Date(h.purchaseDate), "MMM d, yyyy")}
                  </TableCell>

                  {/* Actions */}
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-red-500 focus:text-red-500"
                          onClick={() => handleDelete(h.id, h.symbol)}
                          disabled={deleting}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
