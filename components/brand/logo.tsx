type LogoMarkProps = {
  className?: string;
};

export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg
      viewBox="128 226 767 571"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M325 226 H371 L320 462 H494 L530 295 L621 226 H895 L883 291 L823 335 H671 L637 361 L616 462 H789 L775 529 L715 574 H620 L585 601 L556 742 L484 797 H423 L470 574 H326 L291 601 L262 742 L188 797 H128 L235 295 Z" />
    </svg>
  );
}

type LogoLockupProps = {
  className?: string;
};

export function LogoLockup({ className }: LogoLockupProps) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`}>
      <LogoMark className="h-7 w-auto text-crimson-red" />
      <span className="text-xl font-bold tracking-tight text-pure-white">
        HackForge
      </span>
    </div>
  );
}
