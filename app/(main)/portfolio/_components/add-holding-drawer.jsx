"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import useFetch from "@/hooks/use-fetch";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerClose,
} from "@/components/ui/drawer";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { holdingSchema } from "@/app/lib/schema";
import { addHolding } from "@/actions/portfolio";

export function AddHoldingDrawer({ children }) {
  const [open, setOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm({
    resolver: zodResolver(holdingSchema),
    defaultValues: {
      symbol: "",
      quantity: "",
      buyPrice: "",
      purchaseDate: new Date(),
    },
  });

  const {
    loading,
    fn: addHoldingFn,
    data: result,
    error,
  } = useFetch(addHolding);

  const purchaseDate = watch("purchaseDate");

  const onSubmit = async (data) => {
    await addHoldingFn(data);
  };

  useEffect(() => {
    if (result?.success) {
      toast.success("Holding added successfully");
      reset();
      setOpen(false);
    }
  }, [result, reset]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || "Failed to add holding");
    }
  }, [error]);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Add Stock Holding</DrawerTitle>
        </DrawerHeader>
        <div className="px-4 pb-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Symbol */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Stock Symbol
              </label>
              <Input
                placeholder="e.g. AAPL, TSLA, MSFT"
                {...register("symbol")}
                onChange={(e) =>
                  setValue("symbol", e.target.value.toUpperCase())
                }
              />
              {errors.symbol && (
                <p className="text-sm text-red-500">{errors.symbol.message}</p>
              )}
            </div>

            {/* Quantity + Buy Price */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Quantity</label>
                <Input
                  type="number"
                  step="0.0001"
                  placeholder="10"
                  {...register("quantity")}
                />
                {errors.quantity && (
                  <p className="text-sm text-red-500">
                    {errors.quantity.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Avg Buy Price ($)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="150.00"
                  {...register("buyPrice")}
                />
                {errors.buyPrice && (
                  <p className="text-sm text-red-500">
                    {errors.buyPrice.message}
                  </p>
                )}
              </div>
            </div>

            {/* Purchase Date */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Purchase Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full pl-3 text-left font-normal",
                      !purchaseDate && "text-muted-foreground"
                    )}
                  >
                    {purchaseDate ? (
                      format(purchaseDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={purchaseDate}
                    onSelect={(date) => setValue("purchaseDate", date)}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.purchaseDate && (
                <p className="text-sm text-red-500">
                  {errors.purchaseDate.message}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <DrawerClose asChild>
                <Button type="button" variant="outline" className="flex-1">
                  Cancel
                </Button>
              </DrawerClose>
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Add Holding"
                )}
              </Button>
            </div>
          </form>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
