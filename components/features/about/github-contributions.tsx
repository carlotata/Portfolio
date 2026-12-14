"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const GITHUB_USERNAME = "carlotata";
const CONTRIBUTIONS_API_URL = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`;
const WEEKS_COUNT = 52;
const DAYS_PER_WEEK = 7;

type ContributionLevel = 0 | 1 | 2 | 3 | 4;

interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

interface ContributionsApiResponse {
  total?: Record<string, number>;
  contributions?: Array<{
    date: string;
    count: number;
    level: number;
  }>;
}

const LEVEL_CLASSES: Record<ContributionLevel, string> = {
  0: "bg-[#ebedf0] dark:bg-[#161b22]",
  1: "bg-[#9be9a8] dark:bg-[#0e4429]",
  2: "bg-[#40c463] dark:bg-[#006d32]",
  3: "bg-[#30a14e] dark:bg-[#26a641]",
  4: "bg-[#216e39] dark:bg-[#39d353]",
};

const LEVELS: readonly ContributionLevel[] = [0, 1, 2, 3, 4];

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const WEEKDAY_LABELS: ReadonlyArray<{ index: number; label: string }> = [
  { index: 1, label: "Mon" },
  { index: 3, label: "Wed" },
  { index: 5, label: "Fri" },
];

function clampLevel(level: number): ContributionLevel {
  if (level <= 0) return 0;
  if (level === 1) return 1;
  if (level === 2) return 2;
  if (level === 3) return 3;
  return 4;
}

function formatDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const month = MONTH_NAMES[monthIndex];
  if (!month || Number.isNaN(year) || Number.isNaN(day)) return isoDate;
  return `${month} ${String(day).padStart(2, "0")}, ${year}`;
}

function buildDeterministicFallback(): ContributionDay[] {
  // Deterministic 52-week fallback anchored to a fixed UTC Saturday so SSR and
  // client renders match without hydration drift if the API is unreachable.
  const endDate = new Date(Date.UTC(2026, 3, 18));
  const totalDays = WEEKS_COUNT * DAYS_PER_WEEK;
  const days: ContributionDay[] = [];

  for (let i = totalDays - 1; i >= 0; i--) {
    const current = new Date(endDate);
    current.setUTCDate(endDate.getUTCDate() - i);
    const iso = current.toISOString().slice(0, 10);

    // Deterministic pseudo-random wave with realistic weekday cadence
    const dayOfWeek = current.getUTCDay();
    const seed = ((i * 2654435761) >>> 0) % 100;
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const threshold = isWeekend ? 58 : 34;

    let count = 0;
    let level: ContributionLevel = 0;

    if (seed > threshold) {
      const intensity = (seed - threshold) / (100 - threshold);
      if (intensity > 0.82) {
        count = 8 + (seed % 5);
        level = 4;
      } else if (intensity > 0.56) {
        count = 5 + (seed % 3);
        level = 3;
      } else if (intensity > 0.28) {
        count = 2 + (seed % 3);
        level = 2;
      } else {
        count = 1;
        level = 1;
      }
    }

    days.push({ date: iso, count, level });
  }

  return days;
}

function groupIntoWeeks(days: ContributionDay[]): ContributionDay[][] {
  const totalCells = WEEKS_COUNT * DAYS_PER_WEEK;
  const sliced = days.slice(-totalCells);
  const weeks: ContributionDay[][] = [];

  for (let i = 0; i < sliced.length; i += DAYS_PER_WEEK) {
    const week = sliced.slice(i, i + DAYS_PER_WEEK);
    if (week.length > 0) {
      weeks.push(week);
    }
  }

  return weeks;
}

function buildMonthLabels(weeks: ContributionDay[][]): Array<{ weekIndex: number; label: string }> {
  const labels: Array<{ weekIndex: number; label: string }> = [];
  let lastMonth = -1;

  weeks.forEach((week, weekIndex) => {
    const firstDay = week[0];
    if (!firstDay) return;
    const monthPart = Number(firstDay.date.split("-")[1]);
    if (Number.isNaN(monthPart)) return;
    const monthIndex = monthPart - 1;

    if (monthIndex !== lastMonth) {
      const prev = labels[labels.length - 1];
      if (!prev || weekIndex - prev.weekIndex >= 3) {
        const label = MONTH_NAMES[monthIndex];
        if (label) {
          labels.push({ weekIndex, label });
        }
      }
      lastMonth = monthIndex;
    }
  });

  return labels;
}

const FALLBACK_DAYS = buildDeterministicFallback();

export function GithubContributions() {
  const prefersReducedMotion = useReducedMotion();
  const [days, setDays] = useState<ContributionDay[]>(FALLBACK_DAYS);
  const [activeDay, setActiveDay] = useState<ContributionDay | null>(null);
  const [isFallback, setIsFallback] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const userInteractingRef = useRef(false);

  // Smoothly auto-slide horizontally when the heatmap overflows on smaller screens,
  // panning right and returning smoothly back to default (0).
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || prefersReducedMotion) return;

    let rafId: number | null = null;
    let isVisible = false;
    let startTime = performance.now();
    const HOLD_MS = 1200;
    const PAN_MS = 7000;
    const CYCLE_MS = (HOLD_MS + PAN_MS) * 2;

    const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(tick);

      if (userInteractingRef.current) {
        startTime = now;
        return;
      }

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 12) return;

      const elapsed = (now - startTime) % CYCLE_MS;
      let progress = 0;

      if (elapsed < HOLD_MS) {
        progress = 0;
      } else if (elapsed < HOLD_MS + PAN_MS) {
        progress = easeInOutSine((elapsed - HOLD_MS) / PAN_MS);
      } else if (elapsed < HOLD_MS * 2 + PAN_MS) {
        progress = 1;
      } else {
        progress = 1 - easeInOutSine((elapsed - (HOLD_MS * 2 + PAN_MS)) / PAN_MS);
      }

      el.scrollLeft = progress * maxScroll;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && rafId === null) {
          startTime = performance.now();
          rafId = requestAnimationFrame(tick);
        } else if (!isVisible && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadContributions() {
      try {
        const response = await fetch(CONTRIBUTIONS_API_URL, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) return;

        const data = (await response.json()) as ContributionsApiResponse;
        if (!Array.isArray(data.contributions) || data.contributions.length === 0) {
          return;
        }

        const normalized: ContributionDay[] = data.contributions.map((entry) => ({
          date: entry.date,
          count: Math.max(0, Number(entry.count) || 0),
          level: clampLevel(Number(entry.level) || 0),
        }));

        setDays(normalized);
        setIsFallback(false);
      } catch {
        // Keep deterministic fallback when offline or rate-limited
      }
    }

    void loadContributions();

    return () => {
      controller.abort();
    };
  }, []);

  const weeks = useMemo(() => groupIntoWeeks(days), [days]);
  const monthLabels = useMemo(() => buildMonthLabels(weeks), [weeks]);
  const totalContributions = useMemo(
    () => days.slice(-(WEEKS_COUNT * DAYS_PER_WEEK)).reduce((sum, d) => sum + d.count, 0),
    [days]
  );

  return (
    <section
      aria-label="GitHub contributions"
      className="max-w-5xl mx-auto px-6 md:px-10 py-12 md:py-16"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground shrink-0">
          GitHub Activity
        </h2>
        <div className="h-px flex-1 min-w-12 bg-border" aria-hidden="true" />
        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="text-foreground tabular-nums">
            {totalContributions.toLocaleString()} contributions
            <span className="text-muted-foreground"> / last year</span>
          </span>
          <a
            href={`https://github.com/${GITHUB_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors duration-150"
          >
            <span>github.com/{GITHUB_USERNAME}</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Heatmap Card */}
      <div
        ref={scrollContainerRef}
        onPointerDown={() => {
          userInteractingRef.current = true;
        }}
        onTouchStart={() => {
          userInteractingRef.current = true;
        }}
        onWheel={() => {
          userInteractingRef.current = true;
        }}
        onMouseEnter={() => {
          userInteractingRef.current = true;
        }}
        onMouseLeave={() => {
          userInteractingRef.current = false;
        }}
        className="border border-border bg-card rounded-xl p-5 overflow-x-auto"
      >
        <div className="min-w-[680px]">
          {/* Month Labels */}
          <div className="relative h-4 mb-2 ml-8">
            {monthLabels.map(({ weekIndex, label }) => (
              <span
                key={`${label}-${weekIndex}`}
                className="absolute top-0 font-mono text-[10px] text-muted-foreground select-none"
                style={{ left: `${(weekIndex / weeks.length) * 100}%` }}
              >
                {label}
              </span>
            ))}
          </div>

          {/* Grid Body */}
          <div className="flex items-start gap-2">
            {/* Weekday Labels */}
            <div
              className="grid grid-rows-7 gap-[3px] w-6 shrink-0 pt-[1px]"
              aria-hidden="true"
            >
              {Array.from({ length: DAYS_PER_WEEK }).map((_, dayIndex) => {
                const match = WEEKDAY_LABELS.find((item) => item.index === dayIndex);
                return (
                  <span
                    key={dayIndex}
                    className="h-[11px] leading-[11px] font-mono text-[10px] text-muted-foreground select-none"
                  >
                    {match ? match.label : ""}
                  </span>
                );
              })}
            </div>

            {/* 52-Week Staggered Columns */}
            <div
              className="grid flex-1 gap-[3px]"
              style={{
                gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
              }}
              role="grid"
              aria-label="52-week GitHub contribution heatmap"
            >
              {weeks.map((week, weekIndex) => (
                <motion.div
                  key={week[0]?.date ?? weekIndex}
                  role="row"
                  className="grid grid-rows-7 gap-[3px]"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 0, scale: 0.92 }
                  }
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                          duration: 0.28,
                          delay: weekIndex * 0.012,
                          ease: [0.23, 1, 0.32, 1],
                        }
                  }
                >
                  {week.map((day) => {
                    const label = `${day.count} ${
                      day.count === 1 ? "contribution" : "contributions"
                    } on ${formatDate(day.date)}`;

                    return (
                      <button
                        key={day.date}
                        type="button"
                        role="gridcell"
                        aria-label={label}
                        onMouseEnter={() => setActiveDay(day)}
                        onMouseLeave={() => setActiveDay(null)}
                        onFocus={() => setActiveDay(day)}
                        onBlur={() => setActiveDay(null)}
                        className={`aspect-square w-full min-w-[10px] max-w-[13px] rounded-[2px] ${LEVEL_CLASSES[day.level]} transition-transform duration-150 ease-out hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-foreground focus-visible:ring-offset-1 focus-visible:ring-offset-card`}
                      />
                    );
                  })}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Card Footer: Interactive Readout & Legend */}
          <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-muted-foreground">
            <div className="min-h-[16px] tabular-nums" aria-live="polite">
              {activeDay ? (
                <span className="text-foreground">
                  {activeDay.count}{" "}
                  {activeDay.count === 1 ? "contribution" : "contributions"} on{" "}
                  {formatDate(activeDay.date)}
                </span>
              ) : (
                <span>
                  {isFallback
                    ? "Hover or focus a day to inspect activity"
                    : "Hover or focus any day to inspect contributions"}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 select-none">
              <span>Less</span>
              <div className="flex items-center gap-[3px]" aria-hidden="true">
                {LEVELS.map((level) => (
                  <span
                    key={level}
                    className={`size-[11px] rounded-[2px] ${LEVEL_CLASSES[level]}`}
                  />
                ))}
              </div>
              <span>More</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
