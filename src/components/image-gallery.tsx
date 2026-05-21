"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ImageGalleryProps {
  images: string[];
  video?: string;
  productName: string;
  colorName?: string;
  colorHex?: string;
}

/* Generate gradient placeholders that look intentional */
function galleryGradient(hex: string): string {
  return `radial-gradient(ellipse at 50% 55%, ${hex}44 0%, ${hex}22 35%, #ece9e2 65%)`;
}

function hasRealImage(src: string): boolean {
  return src.startsWith("/images/");
}

const VIDEO_SLOT = "__video__";

export function ImageGallery({ images, video, productName, colorName, colorHex = "#8a7d6b" }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const mainRef = useRef<HTMLDivElement>(null);

  // Build the list of thumbnails: images + optional video slot at the end
  const slots = video ? [...images, VIDEO_SLOT] : images;
  const currentSlot = slots[selectedIndex] ?? slots[0];
  const isVideoSelected = currentSlot === VIDEO_SLOT;

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!mainRef.current) return;
    const rect = mainRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  }, []);

  return (
    <div className="flex flex-col gap-3">
      {/* Main panel */}
      <div
        ref={mainRef}
        className={cn(
          "relative aspect-square overflow-hidden",
          !isVideoSelected && "cursor-zoom-in"
        )}
        onMouseEnter={() => !isVideoSelected && setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        onMouseMove={!isVideoSelected ? handleMouseMove : undefined}
        style={{ background: galleryGradient(colorHex) }}
      >
        {isVideoSelected && video ? (
          <video
            key={video}
            src={video}
            className="absolute inset-0 w-full h-full object-cover"
            controls
            autoPlay
            loop
            muted
            playsInline
          />
        ) : hasRealImage(currentSlot) ? (
          <div
            className="absolute inset-0 transition-transform duration-200 ease-out"
            style={{
              transform: isZooming ? "scale(2)" : "scale(1)",
              transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
            }}
          >
            <Image
              src={currentSlot}
              alt={`${productName}${colorName ? ` - ${colorName}` : ""}`}
              width={800}
              height={800}
              className="w-full h-full object-cover"
              priority
            />
          </div>
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center transition-transform duration-200 ease-out"
            style={{
              transform: isZooming ? "scale(2)" : "scale(1)",
              transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
            }}
          >
            <div className="relative w-3/5 h-2/5">
              <div
                className="absolute inset-0 rounded-[50%]"
                style={{
                  background: `linear-gradient(135deg, ${colorHex}88 0%, ${colorHex}44 100%)`,
                  transform: "rotate(-8deg) scaleX(1.6)",
                }}
              />
              <div
                className="absolute top-[-20%] left-[10%] w-[50%] h-[70%] rounded-[40%_60%_30%_70%]"
                style={{
                  background: `linear-gradient(180deg, ${colorHex}66 0%, ${colorHex}33 100%)`,
                  transform: "rotate(-15deg)",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {slots.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {slots.map((slot, index) => (
            <button
              key={slot === VIDEO_SLOT ? "__video__" : slot}
              onClick={() => setSelectedIndex(index)}
              className={cn(
                "flex-shrink-0 w-16 h-16 md:w-20 md:h-20 overflow-hidden border-2 transition-colors",
                selectedIndex === index
                  ? "border-charcoal"
                  : "border-transparent hover:border-warm-gray/40"
              )}
              style={{ background: slot === VIDEO_SLOT ? "#1a1a1a" : galleryGradient(colorHex) }}
              aria-label={slot === VIDEO_SLOT ? "Odtwórz wideo produktu" : `Zdjęcie ${index + 1}`}
            >
              {slot === VIDEO_SLOT ? (
                <div className="w-full h-full flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    fill="white"
                    className="w-6 h-6 opacity-90"
                    aria-hidden="true"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              ) : hasRealImage(slot) ? (
                <Image
                  src={slot}
                  alt={`${productName} thumbnail ${index + 1}`}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="relative w-3/5 h-2/5">
                    <div
                      className="absolute inset-0 rounded-[50%] opacity-60"
                      style={{
                        background: `${colorHex}66`,
                        transform: "rotate(-8deg) scaleX(1.4)",
                      }}
                    />
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
