import type { CSSProperties } from "react";

/** Inline style for stagger delays used by [data-reveal] and child animations: style={delay(120)} */
export const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
