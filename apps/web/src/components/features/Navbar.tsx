"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import Link from "next/link";
import { useTranslations } from "next-intl";
// import { Dropdown } from "@/components/ui/Dropdown";
// import { FiMenu, FiX } from "react-icons/fi";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

import { Logo } from "@/components/ui/Logo";
import { FiChevronRight, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { MENU, NavItem, NavbarProps } from "@/components/ui/NavItem";
import { Collapse } from "@/components/ui/collapse";

// tipos de datos agregados por mí (Macarena) para mejorar la legibilidad y el mantenimiento del código

const focusRing =
  "rounded-sm focus-visible:ouline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9db4f5]";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function Navbar({ menus: menusProp, onLanguageClick }: NavbarProps) {
  const t = useTranslations("Navbar");
  const menus = menusProp ?? MENU(t);
  const uid = useId().replace(/:/g, "");
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const lastPointer = useRef<string>("mouse");

  const [openMenu, setOpenMenu] = useState<string | null>(null); // desktop
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [openSubs, setOpenSubs] = useState<Set<string>>(new Set());

  /* Cerrar al hacer click/tap fuera y al pasar a desktop */
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);

    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setMobileOpen(false);
    mq.addEventListener("change", onChange);

    return () => {
      document.removeEventListener("pointerdown", onDown);
      mq.removeEventListener("change", onChange);
      window.clearTimeout(closeTimer.current);
    };
  }, []);

  const cancelClose = () => window.clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 150);
  };
  const handleHeaderPointerEnter = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") cancelClose();
  };
  const handleHeaderPointerLeave = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") scheduleClose();
  };
  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };
  const toggleSub = (key: string) =>
    setOpenSubs((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  /* Teclado: Escape cierra y devuelve el foco al disparador */
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (openMenu) {
      document.getElementById(`${uid}-trigger-${openMenu}`)?.focus();
      setOpenMenu(null);
    }
    if (mobileOpen) {
      setMobileOpen(false);
      document.getElementById(`${uid}-burger`)?.focus();
    }
  };

  /* Si el foco sale del header, cerrar el panel de desktop */
  const onBlur = (e: ReactFocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null))
      setOpenMenu(null);
  };

  const onTriggerKeyDown = (e: ReactKeyboardEvent, id: string) => {
    if (e.key !== "ArrowDown") return;
    e.preventDefault();
    setOpenMenu(id);
    window.setTimeout(() => {
      document
        .getElementById(`${uid}-panel-${id}`)
        ?.querySelector<HTMLElement>("a, button")
        ?.focus();
    }, 30);
  };

  const onTriggerClick = (e: ReactMouseEvent, id: string) => {
    // Con mouse el hover ya abrió el panel: el click no debe cerrarlo.
    const fromMouse = e.detail > 0 && lastPointer.current === "mouse";
    setOpenMenu((cur) => (fromMouse ? id : cur === id ? null : id));
  };

  /* Fila del panel (desktop "d") o del acordeón (mobile "m") */
  const renderItem = (item: NavItem, menuId: string, v: "d" | "m") => {
    const key = `${menuId}/${item.label}`;
    const subOpen = openSubs.has(key);
    const subId = `${uid}-${v}-sub-${menuId}-${slug(item.label)}`;

    const row =
      v === "d"
        ? "flex w-full items-center gap-2 py-1.5 text-left text-[15px] font-bold tracking-[0.05em] text-white transition-colors hover:text-yellow-400"
        : "flex w-full items-center justify-between py-3 text-left text-[15px] font-bold tracking-[0.05em] text-white transition-colors hover:text-yellow-400";
    const subRow =
      v === "d"
        ? "block py-1 text-[14px] tracking-[0.05em] text-white transition-colors"
        : "block py-2.5 text-[14px] font-semibold tracking-[0.05em] text-white/90 transition-colors";

    if (item.children) {
      return (
        <>
          <button
            type="button"
            className={`${row} ${focusRing}`}
            aria-expanded={subOpen}
            aria-controls={subId}
            onClick={() => toggleSub(key)}
          >
            {item.label}
            <FiChevronRight
              className={`transition-transform duration-200 ${subOpen ? "rotate-90" : ""}`}
            />
          </button>
          <Collapse id={subId} open={subOpen}>
            <ul className={`${v === "d" ? "pb-1 pl-14" : "pb-1 pl-5"}`}>
              {item.children.map((c, i) => (
                <li
                  key={`${c.label}-${c.href}-${i}`}
                  className="hover:text-yellow-400"
                >
                  <a
                    href={c.href}
                    className={`${subRow} ${focusRing}`}
                    onClick={closeAll}
                  >
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </Collapse>
        </>
      );
    }

    return (
      <a href={item.href} className={`${row} ${focusRing}`} onClick={closeAll}>
        {item.label}
      </a>
    );
  };

  const anyOpen = openMenu !== null || mobileOpen;
  const panelMotion = (open: boolean) =>
    `transition-[opacity,transform,visibility] duration-[180ms] ease-out motion-reduce:transition-none ${
      open
        ? "visible translate-y-0 opacity-100"
        : "pointer-events-none invisible -translate-y-2 opacity-0"
    }`;

  const triggerCls = `flex items-center gap-1.5 text-[18px] tracking-[0.04em] transition-colors hover:text-[#6f90e6] ${focusRing}`;

  return (
    <header
      ref={headerRef}
      onKeyDown={onKeyDown}
      onBlur={onBlur}
      onPointerEnter={handleHeaderPointerEnter}
      onPointerLeave={handleHeaderPointerLeave}
      // className={`sticky top-0 z-50 w-full text-white duration-200 motion-reduce:transition-none ${
      //   anyOpen ? "bg-[#05040f]" : "absolute inset-x-0 bg-transparent backdrop-blur-md"
      // }`}
      className={`absolute inset-x-0 top-0 z-50 w-full text-white duration-200 motion-reduce:transition-none ${anyOpen ? "bg-[#05040f]" : "bg-transparent backdrop-blur-md"}`}
    >
      <div className="mx-auto flex h-[72px] max-w-[58rem] items-center justify-between px-12 md:h-[88px]">
        {/* Logo */}
        <Logo size={48} />

        <div className="flex items-center gap-4 md:gap-12">
          {/* Navegación desktop */}
          <nav aria-label={t("mainNav")} className="hidden md:block">
            <ul className="flex items-center gap-x-10">
              {menus.map((menu) => {
                if (!menu.columns) {
                  return (
                    <li
                      key={menu.id}
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") {
                          cancelClose();
                          setOpenMenu(null);
                        }
                      }}
                      className="hover:text-[#6f90e6]"
                    >
                      <a href={menu.href} className={triggerCls}>
                        {menu.label}
                      </a>
                    </li>
                  );
                }
                const isOpen = openMenu === menu.id;
                return (
                  <li
                    key={menu.id}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") {
                        cancelClose();
                        setOpenMenu(menu.id);
                      }
                    }}
                  >
                    <button
                      type="button"
                      id={`${uid}-trigger-${menu.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`${uid}-panel-${menu.id}`}
                      onPointerDown={(e) => {
                        lastPointer.current = e.pointerType;
                      }}
                      onClick={(e) => onTriggerClick(e, menu.id)}
                      onKeyDown={(e) => onTriggerKeyDown(e, menu.id)}
                      className={`${triggerCls} ${isOpen ? "text-[#6f90e6]" : ""}`}
                    >
                      {menu.label}
                      <FiChevronDown
                        className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Idioma */}
          <LanguageSwitcher />

          {/* Hamburguesa */}
          <button
            type="button"
            id={`${uid}-burger`}
            aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={mobileOpen}
            aria-controls={`${uid}-mobile`}
            onClick={() => setMobileOpen((o) => !o)}
            className={`grid h-10 w-10 place-items-center md:hidden ${focusRing}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path
                d={
                  mobileOpen
                    ? "M6 6l12 12M18 6 6 18"
                    : "M4 7h16M4 12h16M4 17h16"
                }
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Paneles desktop (uno por menú, con fade + desplazamiento vertical) */}
      {menus
        .filter((m) => m.columns)
        .map((menu) => (
          <div
            key={menu.id}
            id={`${uid}-panel-${menu.id}`}
            role="group"
            aria-label={menu.label}
            onPointerDown={(e) => {
              lastPointer.current = e.pointerType;
            }}
            className={`absolute inset-x-0 top-full hidden bg-[#05040f] shadow-[0_28px_40px_-16px_rgba(0,0,0,0.7)] md:block ${panelMotion(
              openMenu === menu.id,
            )}`}
          >
            <div className="mx-auto grid max-w-[58rem] grid-cols-2 gap-x-10 px-6 pb-10 pt-2">
              {menu.columns!.map((col, i) => (
                <ul key={i}>
                  {col.map((item, i) => (
                    <li
                      key={`${item.label}-${i}`}
                      className="hover:text-[#6f90e6]"
                    >
                      {renderItem(item, menu.id, "d")}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}

      {/* Menú móvil con acordeón */}
      <div
        id={`${uid}-mobile`}
        className={`absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] overflow-y-auto bg-[#05040f] md:hidden ${panelMotion(
          mobileOpen,
        )}`}
      >
        <nav aria-label={t("mobileNav")} className="px-6 pb-6">
          <ul>
            {menus.map((menu) => {
              if (!menu.columns) {
                return (
                  <li key={menu.id} className="border-b border-white/10">
                    <a
                      href={menu.href}
                      onClick={closeAll}
                      className={`flex py-4 text-base tracking-[0.04em] ${focusRing}`}
                    >
                      {menu.label}
                    </a>
                  </li>
                );
              }
              const open = mobileSection === menu.id;
              const secId = `${uid}-m-sec-${menu.id}`;
              return (
                <li key={menu.id} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={secId}
                    onClick={() => setMobileSection(open ? null : menu.id)}
                    className={`flex w-full items-center justify-between py-4 text-left text-base font-bold tracking-[0.04em] hover:text-[#6f90e6] ${focusRing} ${
                      open ? "text-[#6f90e6]" : ""
                    }`}
                  >
                    {menu.label}
                    <FiChevronDown
                      className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  <Collapse id={secId} open={open}>
                    <ul className="pb-3 pl-3">
                      {menu.columns.flat().map((item, i) => (
                        <li
                          key={`${item.label}-${i}`}
                          className="hover:text-[#6f90e6]"
                        >
                          {renderItem(item, menu.id, "m")}
                        </li>
                      ))}
                    </ul>
                  </Collapse>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
