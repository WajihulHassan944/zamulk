import Image from "next/image";

const TINTS = ["bg-[#EAF4FF] text-[#1257ad]", "bg-[#FFF6EA] text-[#8A5300]", "bg-[#E9F8F1] text-[#0f6b45]"];

/** An agent's photo, or their initials until they add one. The parent sets the size and the corners. */
export function Face({ name, photo, sizes, priority, className = "text-[16px]" }: { name: string; photo: string; sizes: string; priority?: boolean; className?: string }) {
  if (photo) return <Image src={photo} alt="" fill priority={priority} sizes={sizes} className="object-cover" />;
  const initials = name.split(" ").slice(0, 2).map((w) => w[0]).join("");
  return (
    <span aria-hidden className={`absolute inset-0 grid place-items-center font-semibold ${TINTS[name.length % TINTS.length]} ${className}`}>
      {initials}
    </span>
  );
}
