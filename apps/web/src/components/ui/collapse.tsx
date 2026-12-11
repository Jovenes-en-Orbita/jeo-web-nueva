"use client";
import { ReactNode } from "react";

export function Collapse({
  id,
  open,
  children,
}: {
  id: string;
  open: boolean;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      }`}
    >
      <div
        className={`overflow-hidden transition-[visibility] duration-200 ${
          open ? "visible" : "invisible"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
