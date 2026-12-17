import { CalculatorPage, calculatorMetadata } from "@/components/site/CalculatorPage";

export const metadata = calculatorMetadata("build");

export default function Page() {
  return <CalculatorPage id="build" />;
}
