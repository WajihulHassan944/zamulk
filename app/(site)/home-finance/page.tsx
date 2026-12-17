import { CalculatorPage, calculatorMetadata } from "@/components/site/CalculatorPage";

export const metadata = calculatorMetadata("finance");

export default function Page() {
  return <CalculatorPage id="finance" />;
}
