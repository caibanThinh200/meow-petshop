"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import TransitionLink from "./TransitionLink";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePageReady } from "./LoadingScreen";
import { TIKTOK_ICON_PATH } from "./SocialLinks";
import { DISCOUNT_PERCENT, formatVND, type Product } from "@/app/data/types";

const isTet = (p: Product) =>
  p.name.normalize("NFC").toLowerCase().includes("tết") ||
  p.slug.includes("-tet-") ||
  p.slug.startsWith("tet-") ||
  p.slug.endsWith("-tet");

function isCombo(p: Product): boolean {
  if (p.variants.length > 0) {
    return p.variants.every((v) => v.isCombo);
  }
  const normalizedName = p.name.normalize("NFC").toLowerCase();
  const slug = p.slug.toLowerCase();
  return slug.startsWith("combo-") || normalizedName.includes("combo");
}

function DealCard({ d, index, shouldShow }: { d: Product; index: number; shouldShow: boolean }) {
  const sizeLabel = d.sizes.length > 1 ? `${d.sizes[0]} - ${d.sizes[d.sizes.length - 1]}` : d.sizes[0];
  return (
    <motion.article
      initial={{ opacity: 0, y: -20 }}
      animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: Math.min(index, 5) * 0.08 }}
      whileHover={{ y: -6, transition: { duration: 0.2, delay: 0 } }}
      className="sticker relative rounded-3xl bg-white p-5"
    >
      <TransitionLink href={`/products/${d.slug}`} aria-label={d.name} className="group block">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-honey/20">
          {d.minOldPrice != null && d.minOldPrice > d.minPrice && (
            <span className="sticker pointer-events-none absolute right-2.5 top-2.5 z-10 rotate-6 rounded-full bg-bubble px-2.5 py-0.5 text-xs font-bold">
              -{DISCOUNT_PERCENT}%
            </span>
          )}
          <Image
            src={d.src}
            alt={d.name}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <h3 className="mt-4 text-lg font-bold transition-colors group-hover:text-candy">{d.name}</h3>
      </TransitionLink>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span>
          <span className="text-sm text-ink/60">Từ </span>
          <span className="text-xl font-bold text-candy">{formatVND(d.minPrice)}</span>
        </span>
        {d.minOldPrice != null && d.minOldPrice > d.minPrice && (
          <span className="text-sm text-ink/50 line-through">{formatVND(d.minOldPrice)}</span>
        )}
      </p>
      {d.sizes.length > 0 && (
        <div className="mt-3">
          <span className="inline-flex items-center rounded-full border-2 border-solid border-ink bg-cream px-3 py-1 text-sm font-bold text-ink">
            Size: {sizeLabel}
          </span>
        </div>
      )}
      <motion.a
        whileTap={{ scale: 0.95 }}
        href={d.tiktokUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3 font-bold text-white"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
          <path d={TIKTOK_ICON_PATH} />
        </svg>
        Mua trên TikTok Shop
      </motion.a>
    </motion.article>
  );
}

function SectionHeading({ title, id }: { title: string; id?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const isReady = usePageReady();
  const inView = useInView(ref, { once: true });
  return (
    <motion.h2
      ref={ref}
      id={id}
      className="mb-6 text-3xl font-bold"
      initial={{ opacity: 0, y: -20 }}
      animate={isReady && inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {title}
    </motion.h2>
  );
}

function FeaturedSlider({ items }: { items: Product[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isReady = usePageReady();
  const inView = useInView(containerRef, { once: true });
  const shouldShow = isReady && inView;
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" }, [
    Autoplay({ delay: 4000, stopOnInteraction: false, stopOnMouseEnter: true }),
  ]);
  const arrow =
    "sticker absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink md:flex";
  return (
    <div ref={containerRef} className="relative">
      <div className="overflow-hidden px-3 py-4" ref={emblaRef}>
        <div className="flex -ml-6">
          {items.map((d, i) => (
            <div key={d.slug} className="min-w-0 shrink-0 grow-0 basis-[85%] pl-6 sm:basis-1/2 lg:basis-1/3">
              <DealCard d={d} index={i} shouldShow={shouldShow} />
            </div>
          ))}
        </div>
      </div>
      <button type="button" aria-label="Trước" onClick={() => emblaApi?.scrollPrev()} className={`${arrow} -left-4 cursor-pointer`}>
        <ChevronLeft aria-hidden />
      </button>
      <button type="button" aria-label="Sau" onClick={() => emblaApi?.scrollNext()} className={`${arrow} -right-4 cursor-pointer`}>
        <ChevronRight aria-hidden />
      </button>
    </div>
  );
}

function FeaturedHeading() {
  const ref = useRef<HTMLHeadingElement>(null);
  const isReady = usePageReady();
  const inView = useInView(ref, { once: true });
  const shouldShow = isReady && inView;
  const reduceMotion = useReducedMotion();
  return (
    <motion.h2
      ref={ref}
      className="mb-8 text-3xl font-bold text-[#FAB42C]"
      initial={{ opacity: 0, y: -20 }}
      animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <span className="relative inline-block">
        🐐 Dê bá khí - năm mới vạn sự như ý
        <svg
          aria-hidden
          viewBox="0 0 500 40"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-[0.4em] left-0 h-[0.4em] w-full overflow-visible"
          fill="none"
        >
          <motion.path
            d="M2 20 Q 27 2, 52 20 T 102 20 T 152 20 T 202 20 T 252 20 T 302 20 T 352 20 T 402 20 T 452 20 T 502 20"
            stroke="currentColor"
            strokeWidth={4}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={shouldShow ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={{
              pathLength: { duration: reduceMotion ? 0 : 1.4, ease: [0.45, 0, 0.25, 1], delay: reduceMotion ? 0 : 0.4 },
              opacity: { duration: 0.1, delay: reduceMotion ? 0 : 0.4 },
            }}
          />
        </svg>
      </span>
    </motion.h2>
  );
}

export function FlashDeals({ products }: { products: Product[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const isReady = usePageReady();
  const gridInView = useInView(gridRef, { once: true });
  const shouldShowGrid = isReady && gridInView;
  const singleProducts = products.filter((p) => !isCombo(p));
  const tetProducts = singleProducts.filter(isTet);
  const others = singleProducts;

  return (
    <section id="deals" className="mx-auto w-full max-w-6xl px-5 py-12 pb-24">
      {tetProducts.length > 0 && (
        <>
          <FeaturedHeading />
          <FeaturedSlider items={tetProducts} />
        </>
      )}
      <div className={tetProducts.length > 0 ? "mt-16 scroll-mt-24" : "scroll-mt-24"}>
        <SectionHeading id="all-products" title="Tất cả sản phẩm" />
        <div ref={gridRef} className="grid gap-6 md:grid-cols-3">
          {others.map((d, i) => (
            <DealCard key={d.slug} d={d} index={i} shouldShow={shouldShowGrid} />
          ))}
        </div>
      </div>
    </section>
  );
}
