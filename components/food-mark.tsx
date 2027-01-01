import Image from "next/image"
import { cn } from "@/lib/utils"

/** Small catalog photo used where a generic icon would look like a template. */
export function FoodMark({ src, className }: { src: string; className?: string }) {
  return (
    <span className={cn("food-cutout relative inline-block shrink-0 overflow-hidden bg-transparent", className)}>
      <Image src={src} alt="" fill sizes="40px" className="object-contain" />
    </span>
  )
}
