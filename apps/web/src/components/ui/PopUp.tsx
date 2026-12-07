"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Archivo_Black } from "next/font/google";
import { FiLoader, FiMail } from "react-icons/fi";
import { ApiRequestError, subscribeNewsletter } from "@/lib/api";

const archivoBlack = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EXCLUDED_ROUTE_PREFIXES = ["/admin", "/newsletter"];
const ANIMATION_DURATION_MS = 240;

type Status = "idle" | "loading" | "success" | "error";

export default function PopUp() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribedEmail, setSubscribedEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isExcludedRoute = EXCLUDED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname?.startsWith(`${prefix}/`),
  );

  const openModal = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }

    if (status === "success") {
      setStatus("idle");
      setEmail("");
      setSubscribedEmail("");
      setError("");
    }

    setMounted(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setVisible(true);
      });
    });
  }, [status]);

  const closeModal = useCallback(() => {
    setVisible(false);
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setMounted(false);
      closeTimeoutRef.current = null;
    }, ANIMATION_DURATION_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mounted, closeModal]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = email.trim();

    if (!EMAIL_REGEX.test(value)) {
      setStatus("error");
      setError("Ingresa un correo válido");
      inputRef.current?.focus();
      return;
    }

    setError("");
    setStatus("loading");

    try {
      await subscribeNewsletter({ email: value });
      setSubscribedEmail(value);
      setStatus("success");
    } catch (err) {
      setStatus("error");

      if (err instanceof ApiRequestError) {
        if (err.status === 409) {
          setError(
            "Este correo ya está registrado. Puedes probar con otro correo.",
          );
          inputRef.current?.focus();
          return;
        }
        if (err.status === 400) {
          setError("Ingresa un correo válido");
          inputRef.current?.focus();
          return;
        }
        if (err.status === 429) {
          setError(
            "Demasiados intentos. Espera un momento e inténtalo nuevamente.",
          );
          return;
        }
      }

      setError(
        "No pudimos registrar el correo ingresado. Inténtalo nuevamente.",
      );
    }
  }

  function handleResetForAnotherEmail() {
    setEmail("");
    setSubscribedEmail("");
    setError("");
    setStatus("idle");
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  }

  if (isExcludedRoute) return null;

  const isSuccess = status === "success";
  const isLoading = status === "loading";

  return (
    <>
      {/* Floating Bubble Button — Bottom Right */}
      {!mounted && (
        <div className="fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6">
          <button
            type="button"
            onClick={openModal}
            aria-label="Abrir suscripción al newsletter"
            aria-haspopup="dialog"
            className="group flex cursor-pointer items-center gap-2.5 rounded-full border border-white/15 bg-[#1a1d2e]/95 px-4 py-3 text-white shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#7b7bff]/60 hover:bg-[#232742] hover:shadow-[0_14px_34px_rgba(37,37,79,0.55)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]"
          >
            <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25254f] text-white transition-transform duration-300 group-hover:scale-105">
              <FiMail className="h-4 w-4" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#d83933] ring-2 ring-[#1a1d2e]"
              />
            </span>
            <span className="pr-1 text-left leading-tight">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-white">
                Newsletter JEO
              </span>
              <span className="block text-[11px] text-white/75">
                Suscribite a las novedades
              </span>
            </span>
          </button>
        </div>
      )}

      {/* Modal Overlay & Dialog */}
      {mounted && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px] transition-opacity duration-200 ease-out ${
            visible ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="jeo-popup-title"
            aria-describedby="jeo-popup-description"
            className={`relative flex min-h-[385px] w-full max-w-[760px] flex-col items-center justify-center overflow-hidden rounded-[56px] bg-[#1e1e1e] bg-cover bg-center px-6 py-12 text-center shadow-2xl transition-all duration-300 ease-out sm:rounded-[96px] sm:px-16 ${
              visible
                ? "translate-y-0 scale-100 opacity-100"
                : "translate-y-4 scale-95 opacity-0"
            }`}
            style={{ backgroundImage: "url(/assets/imgs/img_pop_back.png)" }}
          >
            {/* Gray translucent overlay so foreground text & controls stand out */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#2b2e36]/75"
            />

            <button
              type="button"
              onClick={closeModal}
              aria-label="Cerrar"
              className="absolute right-5 top-5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff] sm:right-12 sm:top-9"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3 3l12 12M15 3L3 15" />
              </svg>
            </button>

            <div className="relative z-10 flex w-full flex-col items-center">
              <h2
                id="jeo-popup-title"
                className={`${archivoBlack.className} text-3xl uppercase leading-tight text-white drop-shadow-sm sm:text-[40px]`}
              >
                {isSuccess ? "Suscripción exitosa" : "¡Bienvenido a JEO!"}
              </h2>

              <p
                id="jeo-popup-description"
                className="mt-5 max-w-[480px] text-sm font-normal leading-relaxed text-[#f0f0f0]"
              >
                {isSuccess
                  ? `Gracias por unirte. Te enviaremos las novedades a ${subscribedEmail}.`
                  : "Únete a nuestra comunidad y recibe las últimas noticias, descubrimientos y eventos astronómicos directamente en tu correo electrónico."}
              </p>

              {isSuccess ? (
                <div className="mt-8 flex w-full max-w-[280px] flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-[36px] w-full cursor-pointer rounded-[3px] bg-[#25254f] text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#31316b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]"
                  >
                    Cerrar
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForAnotherEmail}
                    className="cursor-pointer text-xs text-white/80 underline underline-offset-4 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]"
                  >
                    Subscribir otro correo
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-8 flex w-full max-w-[258px] flex-col items-stretch sm:max-w-[320px]"
                >
                  <input
                    ref={inputRef}
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="tu@correo.com"
                    value={email}
                    disabled={isLoading}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) {
                        setError("");
                        setStatus("idle");
                      }
                    }}
                    aria-label="Correo electrónico"
                    aria-invalid={!!error}
                    aria-describedby={error ? "jeo-popup-error" : undefined}
                    className="h-[36px] w-full rounded-[3px] bg-[#e5e7eb] px-3 text-center text-sm text-[#1e1e1e] placeholder:text-[#4a4a4a] disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]"
                  />

                  <p
                    id="jeo-popup-error"
                    role="alert"
                    aria-live="polite"
                    className="min-h-[20px] pt-1.5 text-xs font-medium text-[#ffb4b4]"
                  >
                    {error}
                  </p>

                  <button
                    type="submit"
                    disabled={isLoading}
                    aria-busy={isLoading}
                    className="mt-2 flex h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-[3px] bg-[#25254f] text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#31316b] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]"
                  >
                    {isLoading ? (
                      <>
                        <FiLoader
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Subscribiendo...</span>
                      </>
                    ) : (
                      "Subscribirme"
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
