"use client";

import { Wrap } from "@/components/site/kit";
import { MotionRoot } from "../Motion";
import { AgentsClosing } from "./AgentsClosing";
import { Directory } from "./Directory";

export function AgentsPage() {
  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[24px] lg:pt-[40px]">
        <h1 className="font-display text-[28px] leading-tight font-bold text-ink lg:text-[40px]">Find an agent</h1>
        <p className="mt-[8px] text-[15px] text-muted">A green tick means we have checked their CNIC, licence and office.</p>
        <Directory />
      </Wrap>
      <Wrap className="sec-gap">
        <AgentsClosing />
      </Wrap>
      <MotionRoot />
    </main>
  );
}
