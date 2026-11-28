import { Moon, Sun } from "lucide-react";

interface RpgThemeToggleProps {
  dark: boolean;
  onChange: (dark: boolean) => void;
}

/** Alterna entre o papel musgo (claro) e o modo escuro "masmorra". */
export default function RpgThemeToggle({ dark, onChange }: RpgThemeToggleProps) {
  const Icon = dark ? Sun : Moon;
  const label = dark ? "Usar modo claro" : "Usar modo escuro";
  return (
    <button
      type="button"
      onClick={() => onChange(!dark)}
      className="absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center border-2 border-[var(--rp-ink)] bg-[var(--rp-parch)] text-[var(--rp-ink)] shadow-[2px_2px_0_rgba(61,36,20,0.5)] hover:brightness-95"
      aria-label={label}
      aria-pressed={dark}
      title={label}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
