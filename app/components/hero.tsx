"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { SiteContent } from "@/lib/content-types";
import type { Dict } from "@/lib/i18n";
import { BackgroundCubesGrid } from "./background-cubes-grid";

const EASE_OUT = [0.215, 0.61, 0.355, 1] as const;
const STAGGER = 0.09;

/* ───────────── Pill icons (stroke, 24×24) ───────────── */

const GLYPHS: Record<string, ReactNode> = {
  cup: (
    <>
      <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
      <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3c-.6.8-.6 1.7 0 2.5M12 3c-.6.8-.6 1.7 0 2.5" />
    </>
  ),
  plate: (
    <>
      <circle cx="12" cy="12" r="6.5" />
      <path d="M3 3v5a2 2 0 0 0 2 2M5 3v18M21 3c-1.7 1-2.5 3-2.5 6s1 3 2.5 3v9" />
    </>
  ),
  hotel: (
    <>
      <path d="M3 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
      <path d="M15 10h4a2 2 0 0 1 2 2v9M2 21h20" />
      <path d="M7 7h1M10 7h1M7 11h1M10 11h1M7 15h1M10 15h1" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16Z" />
    </>
  ),
};

const PILL_STYLES = [
  { glyph: "cup", bg: "#1a2744", fg: "#f7b84d" },
  { glyph: "plate", bg: "#f5a623", fg: "#1a2744" },
  { glyph: "hotel", bg: "#fff", fg: "#c8982c" },
  { glyph: "spark", bg: "#6b4423", fg: "#fbe7c6" },
];

function Glyph({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {GLYPHS[name]}
    </svg>
  );
}

function InlinePill({ word, index, delay }: { word: string; index: number; delay: number }) {
  const reduce = useReducedMotion();
  const s = PILL_STYLES[index % PILL_STYLES.length];
  return (
    <motion.span
      initial={reduce ? false : { opacity: 0, y: 10, scale: 0.9, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      transition={{ duration: 0.65, ease: EASE_OUT, delay }}
      whileHover={reduce ? undefined : { y: -4, rotate: index % 2 ? 2 : -2, scale: 1.04 }}
      className="group pointer-events-auto mx-[0.06em] inline-flex translate-y-[-0.06em] cursor-default items-center gap-[0.32em] rounded-full bg-white/90 py-[0.1em] pr-[0.5em] pl-[0.12em] align-middle leading-none text-navy shadow-[0_0_0_1px_rgba(26,39,68,0.07),0_6px_18px_-8px_rgba(26,39,68,0.35)] backdrop-blur-sm"
    >
      <span
        className="inline-flex size-[1.1em] items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] transition-transform duration-500 ease-out group-hover:rotate-[360deg]"
        style={{ backgroundColor: s.bg, color: s.fg }}
      >
        <Glyph name={s.glyph} className="size-[0.62em]" />
      </span>
      {word}
    </motion.span>
  );
}

/* ───────────── Steam rising from the logo ───────────── */

function Steam() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  const wisps = ["M10 40 C 4 30, 16 24, 10 14 S 12 2, 10 0", "M20 40 C 26 30, 14 22, 20 12 S 18 2, 20 0", "M30 40 C 24 31, 36 24, 30 14 S 32 3, 30 0"];
  return (
    <svg viewBox="0 0 40 40" className="absolute -top-10 left-1/2 h-12 w-12 -translate-x-1/2 overflow-visible" aria-hidden>
      {wisps.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          fill="none"
          stroke="#c8982c"
          strokeWidth={2.2}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0, y: 6 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 0.55, 0], y: [6, -2, -10] }}
          transition={{ duration: 3.2, repeat: Infinity, delay: 1 + i * 0.7, ease: "easeInOut" }}
        />
      ))}
    </svg>
  );
}

/* ───────────── Drifting coffee beans (mouse parallax) ───────────── */

const BEANS = [
  { x: "8%", y: "22%", s: 34, r: -25, depth: 28, d: 0.2 },
  { x: "88%", y: "18%", s: 26, r: 40, depth: 18, d: 0.4 },
  { x: "10%", y: "80%", s: 22, r: 70, depth: 14, d: 0.6 },
  { x: "82%", y: "70%", s: 38, r: -60, depth: 34, d: 0.3 },
  { x: "93%", y: "46%", s: 16, r: 15, depth: 10, d: 0.8 },
  { x: "4%", y: "50%", s: 14, r: -10, depth: 8, d: 1 },
];

function Bean({ bean, mx, my }: { bean: (typeof BEANS)[number]; mx: MotionValue<number>; my: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const x = useTransform(mx, (v) => v * bean.depth);
  const y = useTransform(my, (v) => v * bean.depth);
  return (
    <motion.div className="absolute" style={{ left: bean.x, top: bean.y, x, y }}>
      <motion.svg
        viewBox="0 0 24 32"
        width={bean.s}
        height={bean.s * 1.33}
        initial={reduce ? false : { opacity: 0, scale: 0.4, rotate: bean.r - 90 }}
        animate={
          reduce
            ? { opacity: 1, rotate: bean.r }
            : { opacity: 1, scale: 1, rotate: [bean.r, bean.r + 12, bean.r], y: [0, -10, 0] }
        }
        transition={{
          opacity: { duration: 0.8, delay: 0.6 + bean.d },
          scale: { duration: 0.9, delay: 0.6 + bean.d, ease: EASE_OUT },
          rotate: { duration: 6 + bean.d * 3, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 5 + bean.d * 2, repeat: Infinity, ease: "easeInOut" },
        }}
        className="drop-shadow-[0_8px_12px_rgba(60,35,15,0.25)]"
        aria-hidden
      >
        <ellipse cx="12" cy="16" rx="11" ry="15" fill="#6b4423" />
        <ellipse cx="9" cy="11" rx="4" ry="6" fill="#8a5a33" opacity="0.6" />
        <path d="M12 2c-4 6 4 10 0 14s4 10 0 14" stroke="#3b2414" strokeWidth="2" fill="none" strokeLinecap="round" />
      </motion.svg>
    </motion.div>
  );
}

/* ───────────── Count-up stat ───────────── */

function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const match = value.match(/^(\D*)(\d+)(.*)$/);
  const [display, setDisplay] = useState(match && !reduce ? `${match[1]}0${match[3]}` : value);

  useEffect(() => {
    if (!inView || !match || reduce) return;
    const target = Number(match[2]);
    const controls = animate(0, target, {
      duration: 1.8,
      delay: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(`${match[1]}${Math.round(v)}${match[3]}`),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}

/* ───────────── Magnetic CTA ───────────── */

function MagneticLink({ href, children, variant }: { href: string; children: ReactNode; variant: "primary" | "ghost" }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 15, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 15, mass: 0.4 });

  const base =
    "group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-7 text-[15px] font-semibold transition-colors";
  const styles =
    variant === "primary"
      ? "bg-navy text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_10px_30px_-10px_rgba(26,39,68,0.7)] hover:bg-navy-light"
      : "bg-white/70 text-navy shadow-[0_0_0_1px_rgba(26,39,68,0.12)] backdrop-blur hover:bg-white";

  return (
    <motion.a
      href={href}
      style={reduce ? undefined : { x, y }}
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.25);
        y.set((e.clientY - r.top - r.height / 2) * 0.35);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.96 }}
      className={`${base} ${styles}`}
    >
      {variant === "primary" && (
        <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[320%]" />
      )}
      <span className="relative">{children}</span>
      <svg
        viewBox="0 0 24 24"
        className="relative size-4 transition-transform duration-300 group-hover:translate-x-1"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </motion.a>
  );
}

/* ───────────── Hero ───────────── */

export default function Hero({ content, t }: { content: SiteContent; t: Dict["hero"] }) {
  const { hero, siteName } = content;
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll: content drifts up and fades as you leave the hero.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.12]);

  // Mouse parallax for the beans.
  const mxRaw = useMotionValue(0);
  const myRaw = useMotionValue(0);
  const mx = useSpring(mxRaw, { stiffness: 60, damping: 18 });
  const my = useSpring(myRaw, { stiffness: 60, damping: 18 });

  const words = hero.titleLead.split(/\s+/).filter(Boolean);
  const pillsStart = 0.25 + words.length * 0.08 + 0.35;
  const pills = t.pills.slice(0, 4);

  const fadeUp = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 14, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.75, ease: EASE_OUT, delay },
  });

  const afterPills = pillsStart + pills.length * STAGGER;

  return (
    <section
      ref={sectionRef}
      onPointerMove={(e) => {
        if (reduce) return;
        mxRaw.set(e.clientX / window.innerWidth - 0.5);
        myRaw.set(e.clientY / window.innerHeight - 0.5);
      }}
      className="relative isolate flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#fbf7f1] px-5 pt-28 pb-24 sm:px-8"
    >
      {/* Background layers */}
      <motion.div className="absolute inset-0 -z-10" style={{ scale: bgScale }}>
        <BackgroundCubesGrid />
      </motion.div>
      {/* Soft fade so the grid melts into the page and the text stays legible */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_50%_at_50%_48%,rgba(251,247,241,0.94)_0%,rgba(251,247,241,0.7)_45%,rgba(251,247,241,0)_75%)]"
      />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-[#fbf7f1] to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-white to-transparent" />
      {/* Warm glow that slowly breathes */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange/15 blur-[110px]"
        animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden md:block">
        {BEANS.map((b, i) => (
          <Bean key={i} bean={b} mx={mx} my={my} />
        ))}
      </div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="pointer-events-none mx-auto flex max-w-[1080px] flex-col items-center text-center antialiased"
      >
        {/* Logo with steam */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.6, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.05 }}
          className="relative mb-6"
        >
          <Steam />
          <div className="relative flex size-20 items-center justify-center rounded-full bg-white shadow-[0_0_0_1px_rgba(26,39,68,0.06),0_18px_40px_-14px_rgba(200,152,44,0.6)]">
            <Image src="/logo.png" alt={siteName} width={64} height={64} className="size-14 object-contain" priority />
          </div>
        </motion.div>

        {/* Badge */}
        <motion.div
          {...fadeUp(0.15)}
          className="mb-7 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-medium text-navy/80 shadow-[0_0_0_1px_rgba(26,39,68,0.08)] backdrop-blur"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-orange" />
          </span>
          {hero.badge}
        </motion.div>

        {/* Title */}
        <h1 className="max-w-[18ch] text-[clamp(40px,6.4vw,84px)] leading-[1.04] font-bold tracking-[-0.035em] text-balance text-navy">
          {words.map((w, i) => (
            <motion.span
              key={i}
              className="mr-[0.25em] inline-block"
              initial={reduce ? false : { opacity: 0, y: 24, rotateX: 60, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.25 + i * 0.08 }}
            >
              {w}
            </motion.span>
          ))}
          <motion.span
            className="relative inline-block whitespace-nowrap"
            initial={reduce ? false : { opacity: 0, scale: 0.85, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.25 + words.length * 0.08 }}
          >
            <span className="hero-shimmer bg-[linear-gradient(110deg,#d4891a_0%,#f5a623_25%,#ffd88a_45%,#f5a623_60%,#c8982c_100%)] bg-[length:250%_100%] bg-clip-text text-transparent">
              {hero.titleHighlight}
            </span>
            {/* Latte-art underline that draws itself */}
            <svg
              viewBox="0 0 300 20"
              preserveAspectRatio="none"
              className="absolute -bottom-[0.12em] left-0 h-[0.22em] w-full overflow-visible"
              aria-hidden
            >
              <motion.path
                d="M4 14 C 60 4, 110 4, 150 11 S 250 18, 296 6"
                fill="none"
                stroke="#f5a623"
                strokeWidth={6}
                strokeLinecap="round"
                initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ duration: 1.1, ease: "easeInOut", delay: 0.5 + words.length * 0.08 }}
              />
            </svg>
          </motion.span>
        </h1>

        {/* Pills sentence */}
        <p className="mt-8 max-w-[34ch] text-[clamp(20px,2.4vw,30px)] leading-[1.5] font-medium tracking-[-0.02em] text-balance text-navy/70 sm:max-w-[40ch]">
          <motion.span {...fadeUp(pillsStart - 0.15)} className="inline">
            {t.pillsLead}{" "}
          </motion.span>
          {pills.map((p, i) => {
            const last = i === pills.length - 1;
            const beforeLast = i === pills.length - 2;
            return (
              <Fragment key={p}>
                {last && pills.length > 1 && <>{t.and} </>}
                <span className="whitespace-nowrap">
                  <InlinePill word={p} index={i} delay={pillsStart + i * STAGGER} />
                  {!last && !beforeLast && ","}
                </span>{" "}
              </Fragment>
            );
          })}
          <motion.span {...fadeUp(afterPills)} className="inline">
            {"— "}
            {t.pillsTail}
          </motion.span>
        </p>

        {/* Subtitle */}
        <motion.p
          {...fadeUp(afterPills + 0.1)}
          className="mt-6 max-w-[600px] text-[clamp(16px,1.4vw,18px)] leading-[1.65] text-pretty text-gray-500"
        >
          {hero.subtitle}
        </motion.p>

        {/* CTAs */}
        <motion.div
          {...fadeUp(afterPills + 0.2)}
          className="pointer-events-auto mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <MagneticLink href="#job-seekers" variant="primary">
            {hero.primaryCta}
          </MagneticLink>
          <MagneticLink href="#employers" variant="ghost">
            {hero.secondaryCta}
          </MagneticLink>
        </motion.div>

        {/* Stats */}
        {hero.stats.length > 0 && (
          <motion.dl
            {...fadeUp(afterPills + 0.3)}
            className="mt-12 flex flex-wrap items-stretch justify-center gap-3"
          >
            {hero.stats.map((stat, i) => (
              <motion.div
                key={i}
                whileHover={reduce ? undefined : { y: -4 }}
                className="pointer-events-auto min-w-[8.5rem] rounded-2xl bg-white/75 px-5 py-3 shadow-[0_0_0_1px_rgba(26,39,68,0.06),0_10px_24px_-16px_rgba(26,39,68,0.4)] backdrop-blur"
              >
                <dt className="sr-only">{stat.label}</dt>
                <dd className="text-2xl font-bold text-orange-dark">
                  <CountUp value={stat.value} />
                </dd>
                <dd className="text-[13px] text-gray-500">{stat.label}</dd>
              </motion.div>
            ))}
          </motion.dl>
        )}
      </motion.div>

      {/* Scroll cue */}
      <motion.a
        href="#services"
        aria-label={t.scroll}
        {...fadeUp(afterPills + 0.6)}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[11px] font-medium tracking-[0.2em] text-navy/40 uppercase sm:flex"
      >
        {t.scroll}
        <span className="flex h-9 w-5 justify-center rounded-full border-2 border-navy/20 pt-1.5">
          <motion.span
            className="h-2 w-1 rounded-full bg-orange"
            animate={reduce ? undefined : { y: [0, 10, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.a>
    </section>
  );
}
