import { BarLoader } from "react-spinners";
import { Suspense } from "react";
import PortfolioPage from "./page";

export default function Layout() {
  return (
    <div className="px-5">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-6xl font-bold tracking-tight gradient-title">
          Portfolio
        </h1>
      </div>
      <Suspense
        fallback={<BarLoader className="mt-4" width={"100%"} color="#9333ea" />}
      >
        <PortfolioPage />
      </Suspense>
    </div>
  );
}
