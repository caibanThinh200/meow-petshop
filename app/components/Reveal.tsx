"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import { usePageReady } from "./LoadingScreen";

export default function Reveal({
  children,
  className,
  id,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const isReady = usePageReady();
  const inView = useInView(ref, { once: true });

  return (
    <motion.section
      ref={ref}
      id={id}
      className={className}
      initial={{ opacity: 0, y: -20 }}
      animate={isReady && inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
    >
      {children}
    </motion.section>
  );
}
