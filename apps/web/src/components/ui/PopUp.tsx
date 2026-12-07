"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

import { GoX } from "react-icons/go";

import ButtonAction from "./ButtonAction";

import ErrorMessage from "./ErrorMessage";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function saveSubscriber(email: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  console.log(`Subscriber saved: ${email}`);
  // acá se implementa la lógica para guardar el correo electrónico del suscriptor en la base de datos o excel.
}

async function sendEmail(email: string): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  console.log(`Email sent to: ${email}`);
  // acá se implementa la lógica para enviar el correo electrónico al suscriptor.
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
      await sendEmail(value);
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
        <ButtonAction
          variant="icon"
          onClick={() => setOpen(false)}
          aria-label="Cerrar"
          className="absolute right-5 top-5 sm:right-12 sm:top-9"
        >
          <GoX size={35} />
        </ButtonAction>

        <h3>Noticias</h3>
        <h2
          id="jeo-popup-title"
          className={`mt-6 text-3xl uppercase leading-tight text-white sm:text-[40px]`}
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
            <ButtonAction size="sm" onClick={() => setOpen(false)}>
              Cerrar
            </ButtonAction>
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

            <ErrorMessage id="jeo-popup-error">{error}</ErrorMessage>

            <ButtonAction
              type="submit"
              disabled={status === "loading"}
              className="mt-3"
            >
              Suscribirme
            </ButtonAction>
          </form>
        )}
      </div>
    </div>
  );
}
