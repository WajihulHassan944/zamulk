import Image from "next/image";
import type { ReactNode } from "react";
import type { Shot } from "@/lib/photos";

/** A small corner that makes the white name tab look cut out of the photo. */
const Notch = ({ className }: { className: string }) => <span aria-hidden className={`absolute size-[12px] bg-[radial-gradient(circle_at_100%_0,transparent_11.5px,#fff_12px)] ${className}`} />;

/** Two pictures side by side with the name on a tab cut into them. The second can be a photo or a little map. */
export function Collage({ name, main, side, mark }: { name: string; main: Shot; side: Shot | ReactNode; /** say what each photo shows */ mark?: boolean }) {
  const photo = (s: Shot, sizes: string) => (
    <>
      <Image src={s.src} alt={s.says ?? ""} fill sizes={sizes} className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]" />
      {mark && s.says && <span className="absolute top-[7px] left-[7px] max-w-[calc(100%-14px)] truncate rounded-[6px] bg-white/90 px-[7px] py-[2px] text-[11px] text-ink">{s.says}</span>}
    </>
  );
  const isShot = (x: Shot | ReactNode): x is Shot => !!x && typeof x === "object" && "src" in x;
  return (
    <div className="relative flex h-[172px] gap-[5px]">
      <span className="relative flex-[1.75] overflow-hidden rounded-l-[12px] rounded-r-[4px] bg-page">{photo(main, "(min-width: 1280px) 290px, (min-width: 640px) 32vw, 62vw")}</span>
      <span className="relative flex-1 overflow-hidden rounded-l-[4px] rounded-r-[12px] bg-page">{isShot(side) ? photo(side, "(min-width: 1280px) 170px, (min-width: 640px) 18vw, 36vw") : side}</span>
      <span className="absolute bottom-0 left-0 max-w-[88%] rounded-tr-[14px] bg-white pt-[10px] pr-[18px] pl-[8px]">
        <Notch className="bottom-full left-0" />
        <Notch className="bottom-0 left-full" />
        <span className="font-display block truncate text-[19px] leading-[1.2] font-bold text-ink transition-colors group-hover:text-brand-700">{name}</span>
      </span>
    </div>
  );
}

/** Where a society sits among the others of its city. */
export function Locator({ dots, spots, city }: { dots: [number, number][]; spots: number[]; city: string }) {
  const on = new Set(spots);
  return (
    <span className="absolute inset-0 bg-[#EAF4FF]" role="img" aria-label={`Where it is in ${city}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-x-0 top-[24px] mx-auto h-[calc(100%-34px)] w-full" aria-hidden>
        {dots.map(([x, y], i) => !on.has(i) && <circle key={i} cx={x} cy={y} r="1.9" fill="#1875E5" opacity=".26" />)}
        {spots.map((i) => (
          <g key={i}>
            <circle cx={dots[i][0]} cy={dots[i][1]} r={spots.length > 1 ? 5.5 : 9} fill="#1875E5" opacity=".16" />
            <circle cx={dots[i][0]} cy={dots[i][1]} r={spots.length > 1 ? 2.6 : 3.8} fill="#1875E5" stroke="#fff" strokeWidth="1.2" />
          </g>
        ))}
      </svg>
      <span className="absolute inset-x-[8px] top-[8px] truncate text-center text-[11.5px] text-ink/75">{city}</span>
    </span>
  );
}
