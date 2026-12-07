"use client";
import Image from "next/image";
import { useState, useEffect } from "react";

export function CarrouselImage({
  Imagenes,
}: {
  Imagenes: { src: string; alt: string }[];
}) {
  const [imagenActual, setImagenActual] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setImagenActual((prevImagen) =>
        prevImagen === Imagenes.length - 1 ? 0 : prevImagen + 1,
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return Imagenes.map((imagen, index) => (
    <Image
      key={index}
      src={imagen.src}
      alt={imagen.alt}
      fill
      sizes="100vw"
      className={`object-cover [mask-image:linear-gradient(to_bottom,black_60%,transparent_100%)] transition-opacity duration-1000 ${index === imagenActual ? "opacity-100" : "opacity-0"}`}
      priority
    />
  ));
}
