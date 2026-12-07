import { ReactNode } from "react";

type ErrorMessageProps = {
  /** Debe coincidir con el aria-describedby del campo asociado. */
  id: string;
  children?: ReactNode;
  className?: string;
};

/**
 * Mensaje de error de formulario.
 * Reserva su altura (min-h) aunque esté vacío, para que el pop-up
 * no "salte" cuando aparece o desaparece el error.
 */
export default function ErrorMessage({
  id,
  children,
  className = "",
}: ErrorMessageProps) {
  return (
    <p
      id={id}
      role="alert"
      aria-live="polite"
      className={`min-h-[20px] pt-1.5 text-xs font-medium text-[#ffb4b4] ${className}`.trim()}
    >
      {children}
    </p>
  );
}
