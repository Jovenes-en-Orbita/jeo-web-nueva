"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Archivo_Black } from "next/font/google";

const archivoBlack = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function saveSubscriber(email: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  console.log(`Subscriber saved: ${email}`);
}

async function sendEmail(email: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  console.log(`Email sent to: ${email}`);
}

type Status = "idle" | "loading" | "success" | "error";

export default function PopUp() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) =>
      e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = email.trim();

    if (!EMAIL_REGEX.test(value)) {
      setError("Ingrese un correo válido, por ejemplo tu@correo.com");
      inputRef.current?.focus();
      return;
    }

    setError("");
    setStatus("loading");

    try {
      await saveSubscriber(value);
      setStatus("success");
    } catch {
      setStatus("idle");
      setError(
        "No pudimos registrar el correo ingresado. Inténtalo nuevamente.",
      );
    }
  }

  if (!open) return null;

  const isSuccess = status === "success";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4
            onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative flex min-h-[385px] w-full max-w-[760px] flex-col items-center justify-center overflow-hidden rounded-[56px] bg-[#1e1e1e] px-6 py-12 text-center shadow-lg sm:rounded-[96px] sm:px-16"
        style={{ backgroundImage: "url(/assets/imgs/img_pop_back.png)" }}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Cerrar"
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff] sm:right-12 sm:top-9"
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
        <h3>Noticias</h3>
        <h2
          id="jeo-popup-title"
          className={`${archivoBlack.className} mt-6 text-3xl uppercase leading-tight text-white sm:text-[40px]`}
        >
          {isSuccess ? "Suscripción exitosa" : "¡Bienvenido a JEO!"}
        </h2>
        <p className="mt-6 max-w-[480px] text-sm font-small leading-snug text-[#e6e6e6]">
          {isSuccess
            ? `Gracias por unirte. Te enviaremos las novedades a ${email.trim()}.`
            : "Únete a nuestra comunidad y recibe las últimas noticias, descubrimientos y eventos astronómicos directamente en tu correo electrónico."}
        </p>

        {isSuccess ? (
          <div className="mt-10 w-full max-w-[258px]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-[26px] w-full rounded-[3px] bg-[#25254f] text-xs uppercase tracking-wider text-white transition hover:bg-[#31316b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-10 flex w-full max-w-[258px] flex-col items-stretch sm:max-w-[320px]"
          >
            <input
              ref={inputRef}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              aria-label="Correo electrónico"
              aria-invalid={!!error}
              aria-describedby={error ? "jeo-popup-error" : undefined}
              className="h-[34px] w-full rounded-[2px] bg-[#d9d9d9] px-3 text-center text-sm text-[#1e1e1e] placeholder:text-[#4a4a4a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]"
            />

            <p
              id="jeo-popup-error"
              role="alert"
              className="min-h-[18px] pt-1 text-xs text-[#ff8a8a]"
            >
              {error}
            </p>

            <button
              type="submit"
              disabled={status === "loading"}
              className="mt-3 h-[35px] w-full rounded-[3px] bg-[#25254f] text-xs uppercase tracking-wider text-white transition hover:bg-[#31316b] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b7bff]"
            >
              Me suscribo
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
