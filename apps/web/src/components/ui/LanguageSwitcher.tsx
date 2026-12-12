"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { FiGlobe } from "react-icons/fi";

const LANGUAGES = [
  { code: "es", label: "Español" },
  { code: "en", label: "English" },
] as const;

type LanguageCode = (typeof LANGUAGES)[number]["code"];

function saveLocale(code: LanguageCode) {
  document.cookie = `NEXT_LOCALE=${code}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const closeTimer = useRef<number | undefined>(undefined); // agregado
  const lastPointer = useRef<string>("mouse"); // agregado

  const router = useRouter();
  const current = useLocale() as LanguageCode;
  const t = useTranslations("Navbar");

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(closeTimer.current); // limpiar el timer al desmontar
    };
  }, []);

  const cancelClose = () => window.clearTimeout(closeTimer.current); // agregado

  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    cancelClose();
    setOpen(true);
  }; // agregado

  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), 150);
  }; // agregado

  const handleButtonClick = (e: React.MouseEvent) => {
    // Con mouse el hover ya lo abrió: el click no debe cerrarlo.
    const fromMouse = e.detail > 0 && lastPointer.current === "mouse";
    setOpen((o) => (fromMouse ? true : !o));
  }; // agregado

  const handleSelect = (code: LanguageCode) => {
    saveLocale(code);
    setOpen(false);
    router.refresh();
  }; // agregado

  return (
    <div
      ref={ref}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className="relative text-white"
    >
      <button
        type="button"
        onPointerDown={(e) => {
          lastPointer.current = e.pointerType;
        }}
        onClick={() => setOpen(!open)}
        aria-label={t("language")}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`flex items-center p-1 transition-colors hover:text-[#6f90e6]`}
      >
        <FiGlobe className="w-5 h-5" />
      </button>

      <div
        role="menu"
        className={`absolute top-full right-0 z-50 mt-1 min-w-[160px] bg-[#05040f] transition-all duration-200 ${
          open
            ? "opacity-100 scale-y-100 pointer-events-auto"
            : "opacity-0 scale-y-95 pointer-events-none"
        }`}
      >
        {LANGUAGES.map((lang, i) => (
          <button
            key={lang.code}
            type="button"
            role="menuitem"
            onClick={() => handleSelect(lang.code)}
            className={`block w-full px-4 py-3 text-left font-[var(--font-poppins)] text-xs font-semibold transition-colors hover:bg-white/10 ${
              current === lang.code ? "text-[#6f90e6]" : "text-white"
            }`}
          >
            {lang.label}
          </button>
        ))}
      </div>
    </div>
  );
}
