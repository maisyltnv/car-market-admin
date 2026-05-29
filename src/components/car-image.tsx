"use client";

import { useState } from "react";
import { Car as CarIcon } from "lucide-react";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  fill?: boolean;
  priority?: boolean;
};

/** ຮອງຮັບຮູບຈາກ URL ໃດກໍໄດ້ (kommodo, imgbb, ຯລຯ) */
export function CarImage({ src, alt, className = "", fill, priority }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src?.trim() || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-slate-200 text-slate-500 ${fill ? "absolute inset-0" : "min-h-[120px] w-full"} ${className}`}
      >
        <div className="text-center">
          <CarIcon className="mx-auto h-10 w-10 opacity-50" />
          <p className="mt-1 text-xs font-medium">ບໍ່ສາມາດໂຫຼດຮູບ</p>
        </div>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`${fill ? "absolute inset-0 h-full w-full object-cover" : ""} ${className}`}
      loading={priority ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
