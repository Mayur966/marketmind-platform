import { getHoldings } from "@/actions/portfolio";
import { PortfolioSummary } from "./_components/portfolio-summary";
import { HoldingsTable } from "./_components/holdings-table";
import { AddHoldingDrawer } from "./_components/add-holding-drawer";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default async function PortfolioPage() {
  const holdings = await getHoldings();

  const totals = holdings.reduce(
    (acc, h) => {
      if (h.currentValue !== null) acc.totalValue += h.currentValue;
      if (h.gainLoss !== null) acc.totalGainLoss += h.gainLoss;
      if (h.change !== null) acc.totalDayChange += h.change * h.quantity;
      acc.costBasis += h.costBasis;
      return acc;
    },
    { totalValue: 0, totalGainLoss: 0, totalDayChange: 0, costBasis: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <AddHoldingDrawer>
          <Button className="flex items-center gap-2">
            <Plus size={16} />
            Add Holding
          </Button>
        </AddHoldingDrawer>
      </div>

      <PortfolioSummary totals={totals} holdingCount={holdings.length} />
      <HoldingsTable holdings={holdings} />
    </div>
  );
}
