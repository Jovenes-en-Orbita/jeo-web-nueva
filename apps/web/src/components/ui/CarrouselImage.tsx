"use client";
import Image from "next/image";
import { useState, useEffect } from "react";

export function CarrouselImage({ Imagenes }: { Imagenes: { src: string }[] }) {
  const [imagenActual, setImagenActual] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setImagenActual((prevImagen) =>
        prevImagen === Imagenes.length - 1 ? 0 : prevImagen + 1,
      );
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return Imagenes.map((imagen, index) => (
    <Image
      key={index}
      src={imagen.src}
      alt="Jóvenes en Órbita — Divulgación Científica Espacial"
      fill
      sizes="100vw"
      className={`object-cover [mask-image:linear-gradient(to_bottom,black_60%,transparent_100%)] transition-opacity duration-1000 ${index === imagenActual ? "opacity-100" : "opacity-0"}`}
      priority
    />
  ));
}
