import { CalculatorPage, calculatorMetadata } from "@/components/site/CalculatorPage";

export const metadata = calculatorMetadata("cost");

export default function Page() {
  return <CalculatorPage id="cost" />;
}
