import { WinterHat } from "./winter-hat";
import Link from "next/link";
import Image from "next/image";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  showHat?: boolean;
  href?: string;
}

export function Logo({ className, showText = true, showHat = true, href = "/" }: LogoProps) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <span className="relative size-9 shrink-0">
        {showHat && <WinterHat compact />}
      <Image
        src="/sharkvault-logo.png"
        alt={`${APP_NAME} logo`}
        width={36}
        height={36}
        className="size-9 shrink-0 object-contain"
        priority
      />
      </span>
      {showText && (
        <span className="text-lg font-semibold tracking-tight">{APP_NAME}</span>
      )}
    </Link>
  );
}
