"use client";

import { Wrap } from "@/components/site/kit";
import { MotionRoot } from "../Motion";
import { AgentsClosing } from "./AgentsClosing";
import { Directory } from "./Directory";
import { LineUp } from "./LineUp";

export function AgentsPage() {
  return (
    <main className="pb-[44px] lg:pb-[64px]">
      <Wrap className="pt-[34px] lg:pt-[52px]">
        <h1 className="font-display text-center text-[32px] leading-[1.1] font-extrabold text-ink sm:text-[40px] xl:text-[46px]">
          <span className="mask-line">
            <span>Agents who actually reply</span>
          </span>
        </h1>
        <LineUp />
      </Wrap>
      <Wrap className="sec-gap">
        <Directory />
      </Wrap>
      <Wrap className="sec-gap">
        <AgentsClosing />
      </Wrap>
      <MotionRoot />
    </main>
  );
}
