"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
   PORTFOLIO_EMAIL,
   PORTFOLIO_GITHUB,
   PORTFOLIO_PHONE,
   projects,
   STACK,
} from "@/constants/project";
import { AmbientDotCanvas } from "./ambient-dot-canvas";
import {
   ArcadeModal,
   DinoIcon,
   Grid2048Icon,
   KeyboardIcon,
   SnakeIcon,
   TetrisIcon,
   type ArcadeGameId,
} from "./arcade-modal";
import { CaseStudyOverlay } from "./case-study-overlay";
import { ComposeEmailModal } from "./compose-email-modal";
import {
   playCameraSwoosh,
   playMenuCurtain,
   playSwitchClick,
   playUiTick,
} from "@/lib/sound";

interface SpatialStopDef {
   idx: number;
   x: number;
   y: number;
   name: string;
   nextLabel: string;
   dir: string;
   coord: string;
   num: string;
}

const STOP_PATHS = ["/", "/projects", "/about", "/stack", "/contact"];

const STOPS: SpatialStopDef[] = [
   {
      idx: 0,
      x: 0,
      y: 0,
      name: "Overview",
      nextLabel: "Work",
      dir: "→",
      coord: "0,0",
      num: "01",
   },
   {
      idx: 1,
      x: 1,
      y: 0,
      name: "Work",
      nextLabel: "About",
      dir: "↓",
      coord: "1,0",
      num: "02",
   },
   {
      idx: 2,
      x: 1,
      y: 1,
      name: "About",
      nextLabel: "Stack",
      dir: "←",
      coord: "1,1",
      num: "03",
   },
   {
      idx: 3,
      x: 0,
      y: 1,
      name: "Stack",
      nextLabel: "Contact",
      dir: "↓",
      coord: "0,1",
      num: "04",
   },
   {
      idx: 4,
      x: 0,
      y: 2,
      name: "Contact",
      nextLabel: "Overview",
      dir: "↺",
      coord: "0,2",
      num: "05",
   },
];

interface SpatialPortfolioProps {
   initialStop?: number;
   initialCaseSlug?: string | null;
}

interface GitHubProfile {
   avatar: string;
   name: string;
   login: string;
   publicRepos: number;
}

function ArrowSvg() {
   return (
      <svg
         viewBox="0 0 16 16"
         fill="none"
         stroke="currentColor"
         strokeWidth="1.75"
         strokeLinecap="square"
         strokeLinejoin="miter">
         <path d="M1.5 8H13.5M9.5 3.5L14 8L9.5 12.5" />
      </svg>
   );
}

function EyeSvg() {
   return (
      <svg
         width="14"
         height="14"
         viewBox="0 0 16 16"
         fill="none"
         stroke="currentColor"
         strokeWidth="1.5"
         strokeLinecap="round"
         strokeLinejoin="round"
         aria-hidden="true"
         style={{ flexShrink: 0, color: "var(--ink-3)" }}>
         <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8Z" />
         <circle cx="8" cy="8" r="1.75" />
      </svg>
   );
}

function ClockSvg() {
   return (
      <svg
         width="14"
         height="14"
         viewBox="0 0 16 16"
         fill="none"
         stroke="currentColor"
         strokeWidth="1.5"
         strokeLinecap="round"
         strokeLinejoin="round"
         aria-hidden="true"
         style={{ flexShrink: 0, color: "var(--ink-3)" }}>
         <circle cx="8" cy="8" r="6" />
         <path d="M8 4.75V8l2.25 1.5" />
      </svg>
   );
}

export function SpatialPortfolio({
   initialStop = 0,
   initialCaseSlug = null,
}: SpatialPortfolioProps) {
   const { resolvedTheme, setTheme } = useTheme();
   const [stop, setStop] = useState(initialCaseSlug ? 1 : initialStop);
   const [filter, setFilter] = useState<"all" | "live" | "github">("all");
   const [openProjectSlug, setOpenProjectSlug] = useState<string | null>(null);
   const [caseSlug, setCaseSlug] = useState<string | null>(initialCaseSlug);
   // Keep the URL in sync with the current stop and open case study
   useEffect(() => {
      const target = caseSlug ? `/projects/${caseSlug}` : (STOP_PATHS[stop] ?? "/");
      if (window.location.pathname !== target) {
         window.history.pushState(null, "", target);
      }
   }, [caseSlug, stop]);

   useEffect(() => {
      const onPop = () => {
         const path = window.location.pathname;
         const m = path.match(/^\/projects\/([^/]+)$/);
         if (m) {
            setStop(1);
            setCaseSlug(decodeURIComponent(m[1]));
            return;
         }
         const idx = STOP_PATHS.indexOf(path);
         setCaseSlug(null);
         if (idx >= 0) setStop(idx);
      };
      window.addEventListener("popstate", onPop);
      return () => window.removeEventListener("popstate", onPop);
   }, []);
   const [activeTool, setActiveTool] = useState<string | null>(null);
   const [activeGame, setActiveGame] = useState<ArcadeGameId | null>(null);
   const [composeOpen, setComposeOpen] = useState(false);
   const [profileViews, setProfileViews] = useState<number | null>(null);
   const [lightbox, setLightbox] = useState<{
      src: string;
      title: string;
   } | null>(null);
   const [toastMsg, setToastMsg] = useState("");
   const [toastVisible, setToastVisible] = useState(false);
   const [copiedKey, setCopiedKey] = useState<string | null>(null);
   const [clock, setClock] = useState("Cebu · --:-- PHT");
   const [menuOpen, setMenuOpen] = useState(false);
   const [headerHidden, setHeaderHidden] = useState(false);
   const [menuTop, setMenuTop] = useState(55);
   const [indicatorStyle, setIndicatorStyle] = useState({ y: 0, h: 32 });
   const ghProfile: GitHubProfile = {
      avatar: "/portfolio/github_avatar.png",
      name: "John Carl Aviso",
      login: "carlotata",
      publicRepos: 16,
   };

   const stopRefs = useRef<(HTMLElement | null)[]>([]);
   const navLinkRefs = useRef<(HTMLButtonElement | null)[]>([]);
   const mobileHeaderRef = useRef<HTMLDivElement | null>(null);
   const lockedUntilRef = useRef(0);
   const wheelAccumRef = useRef(0);
   const lastMobileYRef = useRef(0);
   const toastTimerRef = useRef<number | null>(null);
   const copyTimerRef = useRef<number | null>(null);

   const currentStop = STOPS[stop] ?? STOPS[0];

   const isDesktop = () =>
      typeof window !== "undefined" && window.innerWidth >= 960;

   const showToast = useCallback((msg: string) => {
      setToastMsg(msg);
      setToastVisible(true);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(
         () => setToastVisible(false),
         1900,
      );
   }, []);

   const copyEmail = useCallback(
      (key: string) => {
         playUiTick();
         const done = () => {
            setCopiedKey(key);
            if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
            copyTimerRef.current = window.setTimeout(
               () => setCopiedKey(null),
               1600,
            );
            showToast(`Copied ${PORTFOLIO_EMAIL}`);
         };

         if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard
               .writeText(PORTFOLIO_EMAIL)
               .then(done)
               .catch(() => {
                  const ta = document.createElement("textarea");
                  ta.value = PORTFOLIO_EMAIL;
                  ta.style.position = "fixed";
                  ta.style.opacity = "0";
                  document.body.appendChild(ta);
                  ta.select();
                  try {
                     document.execCommand("copy");
                     done();
                  } catch {
                     // Ignore
                  }
                  document.body.removeChild(ta);
               });
         }
      },
      [showToast],
   );

   const updateIndicator = useCallback((idx: number) => {
      const btn = navLinkRefs.current[idx];
      if (btn) {
         setIndicatorStyle({ y: btn.offsetTop, h: btn.offsetHeight });
      }
   }, []);

   useEffect(() => {
      updateIndicator(stop);
   }, [stop, updateIndicator]);

   useEffect(() => {
      const onResize = () => updateIndicator(stop);
      window.addEventListener("resize", onResize, { passive: true });
      return () => window.removeEventListener("resize", onResize);
   }, [stop, updateIndicator]);

   const goToStop = useCallback((idx: number) => {
      const next = ((idx % STOPS.length) + STOPS.length) % STOPS.length;
      setStop((prev) => {
         if (prev !== next) playCameraSwoosh();
         return next;
      });
      setCaseSlug(null);

      if (isDesktop()) {
         const pane = stopRefs.current[next];
         if (pane) pane.scrollTop = 0;
      } else if (next === 0) {
         window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
         const target = stopRefs.current[next];
         if (target) target.scrollIntoView({ behavior: "smooth" });
      }
   }, []);

   // Mobile menu open/close with html.menu-locked
   const toggleMenu = useCallback(
      (force?: boolean) => {
         setMenuOpen((prev) => {
            const next = typeof force === "boolean" ? force : !prev;
            if (next !== prev) {
               playMenuCurtain(next);
            }
            if (next) {
               setHeaderHidden(false);
               if (mobileHeaderRef.current) {
                  setMenuTop(mobileHeaderRef.current.offsetHeight);
               }
            }
            document.documentElement.classList.toggle("menu-locked", next);
            lastMobileYRef.current = window.scrollY;
            return next;
         });
      },
      [],
   );

   useEffect(() => {
      return () => {
         document.documentElement.classList.remove("menu-locked");
         document.documentElement.classList.remove("modal-locked");
      };
   }, []);

   // Lock background scroll on mobile & desktop whenever ArcadeModal or Lightbox is open
   useEffect(() => {
      const locked = activeGame !== null || lightbox !== null;
      if (!locked) return;

      const scrollY = window.scrollY;
      const html = document.documentElement;
      const body = document.body;
      html.classList.add("modal-locked");

      const prevPosition = body.style.position;
      const prevTop = body.style.top;
      const prevLeft = body.style.left;
      const prevRight = body.style.right;
      const prevWidth = body.style.width;

      if (!isDesktop()) {
         body.style.position = "fixed";
         body.style.top = `-${scrollY}px`;
         body.style.left = "0";
         body.style.right = "0";
         body.style.width = "100%";
      }

      return () => {
         html.classList.remove("modal-locked");
         if (!isDesktop()) {
            body.style.position = prevPosition;
            body.style.top = prevTop;
            body.style.left = prevLeft;
            body.style.right = prevRight;
            body.style.width = prevWidth;
            window.scrollTo(0, scrollY);
         }
      };
   }, [activeGame, lightbox]);

   // Smart wheel handoff on desktop
   useEffect(() => {
      const onWheel = (e: WheelEvent) => {
         if (!isDesktop() || caseSlug || activeGame || lightbox) return;
         const delta =
            Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
         if (Math.abs(delta) < 6) return;

         const curPane = stopRefs.current[stop];
         if (!curPane) return;
         const atTop = curPane.scrollTop <= 2;
         const atBottom =
            curPane.scrollTop + curPane.clientHeight >=
            curPane.scrollHeight - 2;
         const goingNext = delta > 0;

         if ((goingNext && !atBottom) || (!goingNext && !atTop)) {
            wheelAccumRef.current = 0;
            return;
         }

         e.preventDefault();
         const now = Date.now();
         if (now < lockedUntilRef.current) return;

         wheelAccumRef.current += delta;
         if (Math.abs(wheelAccumRef.current) >= 55) {
            wheelAccumRef.current = 0;
            lockedUntilRef.current = now + 560;
            goToStop(goingNext ? stop + 1 : stop - 1);
         }
      };

      window.addEventListener("wheel", onWheel, { passive: false });
      return () => window.removeEventListener("wheel", onWheel);
   }, [stop, caseSlug, activeGame, lightbox, goToStop]);

   // Always reveal mobile header when switching stops or opening/closing a case study
   useEffect(() => {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHeaderHidden(false);
      lastMobileYRef.current = window.scrollY;
   }, [caseSlug, stop]);

   // Mobile headroom scroll + active section sync
   useEffect(() => {
      const onScroll = () => {
         if (isDesktop() || menuOpen) return;
         const y = window.scrollY;
         if (y > 64 && y > lastMobileYRef.current + 4) {
            setHeaderHidden(true);
         } else if (y < lastMobileYRef.current - 4 || y <= 40) {
            setHeaderHidden(false);
         }
         lastMobileYRef.current = y;

         let curIdx = 0;
         stopRefs.current.forEach((el, idx) => {
            if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) {
               curIdx = idx;
            }
         });
         setStop((prev) => (prev !== curIdx ? curIdx : prev));
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
   }, [menuOpen]);

   // Keyboard shortcuts (Escape, ArrowLeft/Right, PageUp/PageDown)
   useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
         if (e.key === "Escape") {
            setActiveGame(null);
            setLightbox(null);
            setCaseSlug(null);
            toggleMenu(false);
            return;
         }
         if (!isDesktop() || caseSlug || activeGame || lightbox) return;
         if (e.key === "ArrowRight" || e.key === "PageDown") {
            e.preventDefault();
            goToStop(stop + 1);
         } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
            e.preventDefault();
            goToStop(stop - 1);
         }
      };

      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
   }, [stop, caseSlug, activeGame, lightbox, goToStop, toggleMenu]);

   // Persistent total profile views (24h hashed-IP dedup via Upstash Redis)
   useEffect(() => {
      const controller = new AbortController();
      const sessionKey = "portfolio:views:counted";
      let alreadyCounted = false;
      try {
         alreadyCounted = window.sessionStorage.getItem(sessionKey) === "1";
      } catch {
         // Ignore storage restrictions
      }

      fetch("/api/views", {
         method: alreadyCounted ? "GET" : "POST",
         signal: controller.signal,
         cache: "no-store",
      })
         .then((r) => (r.ok ? r.json() : null))
         .then((d: { count?: number } | null) => {
            if (d && typeof d.count === "number" && Number.isFinite(d.count)) {
               setProfileViews(d.count);
               if (!alreadyCounted) {
                  try {
                     window.sessionStorage.setItem(sessionKey, "1");
                  } catch {
                     // Ignore storage write failure
                  }
               }
            }
         })
         .catch(() => {});

      return () => controller.abort();
   }, []);

   // Live Cebu clock (Asia/Manila)
   useEffect(() => {
      const tick = () => {
         const t = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Manila",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
         }).format(new Date());
         setClock(`Cebu · ${t} PHT`);
      };
      tick();
      const id = window.setInterval(tick, 1000);
      return () => window.clearInterval(id);
   }, []);

   // Directional shutter theme wipe (left-to-right desktop, top-down mobile)
   const toggleTheme = useCallback(() => {
      const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
      playSwitchClick(nextTheme === "dark");
      const reducedMotion = window.matchMedia(
         "(prefers-reduced-motion: reduce)",
      ).matches;

      const docWithVT = document as Document & {
         startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (reducedMotion || !docWithVT.startViewTransition) {
         setTheme(nextTheme);
         return;
      }

      const transition = docWithVT.startViewTransition(() => {
         setTheme(nextTheme);
      });
      transition.ready
         .then(() => {
            const fromClip = isDesktop()
               ? "inset(0 100% 0 0)"
               : "inset(0 0 100% 0)";
            document.documentElement.animate(
               { clipPath: [fromClip, "inset(0 0 0 0)"] },
               {
                  duration: 420,
                  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                  pseudoElement: "::view-transition-new(root)",
               },
            );
         })
         .catch(() => {});
   }, [resolvedTheme, setTheme]);

   const liveProjects = useMemo(
      () => projects.filter((p) => p.group === "live"),
      [],
   );
   const githubProjects = useMemo(
      () => projects.filter((p) => p.group === "github"),
      [],
   );

   // Home preview: 3 random live builds, shuffled on the client after mount
   const [homePicks, setHomePicks] = useState(() => liveProjects.slice(0, 3));
   useEffect(() => {
      const pool = [...liveProjects];
      for (let i = pool.length - 1; i > 0; i--) {
         const j = Math.floor(Math.random() * (i + 1));
         [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setHomePicks(pool.slice(0, 3));
   }, [liveProjects]);
   const showLiveGrid = filter === "all" || filter === "live";
   const showGithubList = filter === "all" || filter === "github";

   // Scroll-based entrance animation for live project cards
   useEffect(() => {
      if (!showLiveGrid) return;
      const cards = document.querySelectorAll<HTMLElement>(".proj-card");
      if (!cards.length) return;
      const observer = new IntersectionObserver(
         (entries) => {
            entries.forEach((entry) => {
               if (entry.isIntersecting) {
                  entry.target.classList.add("is-visible");
                  observer.unobserve(entry.target);
               }
            });
         },
         { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
      );
      cards.forEach((card) => observer.observe(card));
      return () => observer.disconnect();
   }, [showLiveGrid, stop]);

   const activeCaseIndex = useMemo(
      () => (caseSlug ? projects.findIndex((p) => p.slug === caseSlug) : -1),
      [caseSlug],
   );
   const activeCaseProject =
      activeCaseIndex >= 0 ? projects[activeCaseIndex] : null;
   const prevCaseProject =
      activeCaseIndex >= 0
         ? projects[(activeCaseIndex - 1 + projects.length) % projects.length]
         : null;
   const nextCaseProject =
      activeCaseIndex >= 0
         ? projects[(activeCaseIndex + 1) % projects.length]
         : null;

   const stackMatches = useMemo(() => {
      if (!activeTool) return [];
      const key = activeTool.toLowerCase().split(" ")[0];
      return projects.filter((p) =>
         p.tech.some((t) => t.toLowerCase().includes(key)),
      );
   }, [activeTool]);

   const handleAvatarError = (e: React.SyntheticEvent<HTMLImageElement>) => {
      const img = e.currentTarget;
      if (img.dataset.fb) return;
      img.dataset.fb = "1";
      img.src = "/portfolio/hero_portrait.webp";
   };

   return (
      <>
         <AmbientDotCanvas />

         {/* Mobile Headroom Sticky Header (< 960px) */}
         <div
            ref={mobileHeaderRef}
            className={`mobile-header-wrap${headerHidden ? " is-hidden" : ""}`}>
            <header className="mobile-bar">
               <a
                  href="#stop-0"
                  style={{ display: "flex", alignItems: "center", gap: 10 }}
                  onClick={(e) => {
                     e.preventDefault();
                     toggleMenu(false);
                     goToStop(0);
                  }}>
                  <span className="sb-avatar">
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                     <img
                        src={ghProfile.avatar}
                        alt="John Carl Aviso"
                        onError={handleAvatarError}
                     />
                  </span>
                  <div>
                     <div className="sb-name">{ghProfile.name}</div>
                     <div className="sb-handle">@{ghProfile.login}</div>
                  </div>
               </a>
               <div className="mobile-actions">
                  <button
                     type="button"
                     className="theme-switch-btn"
                     aria-label="Toggle Paper or Carbon theme"
                     onClick={toggleTheme}>
                     <span className="mech-rail" aria-hidden="true">
                        <span className="mech-nub" />
                     </span>
                  </button>
                  <button
                     type="button"
                     className="menu-plus-btn"
                     aria-expanded={menuOpen}
                     aria-controls="popup-menu"
                     onClick={() => toggleMenu()}>
                     <span className="copy-swap">
                        <span className="cs-idle">Menu</span>
                        <span className="cs-done">Close</span>
                     </span>
                     <svg
                        className="plus-svg"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="square">
                        <path d="M6 1.5V10.5M1.5 6H10.5" />
                     </svg>
                  </button>
               </div>
            </header>
         </div>

         {/* Full-Page Mobile Roll-Down Curtain */}
         <div
            id="popup-menu"
            className={`acc-menu-shell${menuOpen ? " open" : ""}`}
            style={{ top: menuTop }}
            aria-hidden={!menuOpen}>
            <div
               className="micro"
               style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
               }}>
               <span>{clock}</span>
               {profileViews !== null && (
                  <span
                     style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                     }}>
                     <EyeSvg />
                     <span>
                        {profileViews.toLocaleString()}{" "}
                        {profileViews === 1 ? "view" : "views"}
                     </span>
                  </span>
               )}
            </div>
            <nav className="popup-links" aria-label="Mobile navigation">
               {STOPS.map((s) => (
                  <a
                     key={s.idx}
                     href={`#stop-${s.idx}`}
                     className={`popup-link${stop === s.idx ? " active" : ""}`}
                     onClick={(e) => {
                        e.preventDefault();
                        toggleMenu(false);
                        goToStop(s.idx);
                     }}>
                     <span className="popup-link-left">
                        <span className="popup-arrow" aria-hidden="true">
                           <ArrowSvg />
                        </span>
                        <span>{s.name.toLowerCase()}</span>
                     </span>
                     <span className="micro">{s.num}</span>
                  </a>
               ))}
            </nav>
            <div className="popup-foot" style={{ flexWrap: "wrap" }}>
               <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <button
                     type="button"
                     className="btn"
                     onClick={() => {
                        toggleMenu(false);
                        setActiveGame("dino");
                     }}>
                     <DinoIcon />
                     <span>Dino</span>
                  </button>
                  <button
                     type="button"
                     className="btn"
                     onClick={() => {
                        toggleMenu(false);
                        setActiveGame("snake");
                     }}>
                     <SnakeIcon />
                     <span>Snake</span>
                  </button>
                  <button
                     type="button"
                     className="btn"
                     onClick={() => {
                        toggleMenu(false);
                        setActiveGame("2048");
                     }}>
                     <Grid2048Icon />
                     <span>2048</span>
                  </button>
                  <button
                     type="button"
                     className="btn"
                     onClick={() => {
                        toggleMenu(false);
                        setActiveGame("tetris");
                     }}>
                     <TetrisIcon />
                     <span>Tetris</span>
                  </button>
                  <button
                     type="button"
                     className="btn"
                     onClick={() => {
                        toggleMenu(false);
                        setActiveGame("typing");
                     }}>
                     <KeyboardIcon />
                     <span>Type</span>
                  </button>
               </div>
               <button
                  type="button"
                  className={`btn primary${copiedKey === "popup" ? " is-copied" : ""}`}
                  onClick={() => copyEmail("popup")}>
                  <span className="copy-swap">
                     <span className="cs-idle">Copy Email</span>
                     <span className="cs-done">Copied ✓</span>
                  </span>
               </button>
            </div>
         </div>

         {/* Main Desktop & Mobile Shell */}
         <div className="shell">
            {/* Desktop Fixed Left Sidebar */}
            <aside className="sidebar">
               <div>
                  <a
                     href="#stop-0"
                     className="sb-profile"
                     onClick={(e) => {
                        e.preventDefault();
                        goToStop(0);
                     }}>
                     <span className="sb-avatar">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                           src={ghProfile.avatar}
                           alt="John Carl Aviso GitHub avatar"
                           onError={handleAvatarError}
                        />
                     </span>
                     <div>
                        <div className="sb-name">{ghProfile.name}</div>
                        <div className="sb-handle">
                           @{ghProfile.login} · {ghProfile.publicRepos} repos
                        </div>
                     </div>
                  </a>

                  <div className="micro" style={{ marginBottom: 8 }}>
                     Navigation
                  </div>
                  <nav className="sb-nav" aria-label="Spatial pages">
                     <div
                        className="sb-indicator"
                        aria-hidden="true"
                        style={{
                           transform: `translateY(${indicatorStyle.y}px)`,
                           height: indicatorStyle.h,
                        }}>
                        <ArrowSvg />
                     </div>
                     {STOPS.map((s) => (
                        <button
                           key={s.idx}
                           ref={(el) => {
                              navLinkRefs.current[s.idx] = el;
                           }}
                           type="button"
                           className={`sb-link${stop === s.idx ? " active" : ""}`}
                           onClick={() => goToStop(s.idx)}>
                           <span>{s.name}</span>
                           <span className="sb-coord">{s.coord}</span>
                        </button>
                     ))}
                  </nav>

                  <div className="sb-mid-actions">
                     <div className="micro" style={{ marginBottom: 2 }}>
                        Offline Arcade
                     </div>
                     <button
                        type="button"
                        className="sb-cmd"
                        onClick={() => setActiveGame("dino")}>
                        <span
                           style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                           }}>
                           <DinoIcon />
                           <span>Dino Run</span>
                        </span>
                        <span className="kbd">PLAY</span>
                     </button>
                     <button
                        type="button"
                        className="sb-cmd"
                        onClick={() => setActiveGame("snake")}>
                        <span
                           style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                           }}>
                           <SnakeIcon />
                           <span>Snake</span>
                        </span>
                        <span className="kbd">PLAY</span>
                     </button>
                     <button
                        type="button"
                        className="sb-cmd"
                        onClick={() => setActiveGame("2048")}>
                        <span
                           style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                           }}>
                           <Grid2048Icon />
                           <span>2048</span>
                        </span>
                        <span className="kbd">PLAY</span>
                     </button>
                     <button
                        type="button"
                        className="sb-cmd"
                        onClick={() => {
                           playUiTick();
                           setActiveGame("tetris");
                        }}>
                        <span
                           style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                           }}>
                           <TetrisIcon />
                           <span>Tetris</span>
                        </span>
                        <span className="kbd">PLAY</span>
                     </button>
                     <button
                        type="button"
                        className="sb-cmd"
                        onClick={() => {
                           playUiTick();
                           setActiveGame("typing");
                        }}>
                        <span
                           style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 8,
                           }}>
                           <KeyboardIcon />
                           <span>Type Test</span>
                        </span>
                        <span className="kbd">PLAY</span>
                     </button>
                  </div>
               </div>

               <div className="sb-foot">
                  <div className="micro">Status</div>
                  <div className="status-line tabular-nums" aria-live="polite">
                     <EyeSvg />
                     <span>
                        {profileViews !== null
                           ? `${profileViews.toLocaleString()} ${profileViews === 1 ? "profile view" : "profile views"}`
                           : "— profile views"}
                     </span>
                  </div>
                  <div className="status-line">
                     <ClockSvg />
                     <span>{clock}</span>
                  </div>
                  <button
                     type="button"
                     className={`sb-email${copiedKey === "sidebar" ? " is-copied" : ""}`}
                     onClick={() => copyEmail("sidebar")}>
                     <span
                        className="copy-swap"
                        style={{ placeItems: "center start" }}>
                        <span className="cs-idle">{PORTFOLIO_EMAIL}</span>
                        <span className="cs-done">Copied to clipboard ✓</span>
                     </span>
                  </button>
                  <div className="sb-foot-row">
                     <button
                        type="button"
                        className="theme-switch-btn"
                        aria-label="Toggle Paper or Carbon theme"
                        onClick={toggleTheme}>
                        <span className="mech-rail" aria-hidden="true">
                           <span className="mech-nub" />
                        </span>
                        <span className="copy-swap theme-swap">
                           <span className="cs-idle">Paper</span>
                           <span className="cs-done">Carbon</span>
                        </span>
                     </button>
                     <a
                        href={PORTFOLIO_GITHUB}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="micro u-link"
                        style={{ whiteSpace: "nowrap" }}>
                        github ↗
                     </a>
                  </div>
               </div>
            </aside>

            {/* 2D Spatial Camera Viewport */}
            <main className="spatial-viewport" id="main-content">
               <div
                  className="spatial-world"
                  style={
                     {
                        "--cam-x": String(currentStop.x),
                        "--cam-y": String(currentStop.y),
                     } as React.CSSProperties
                  }>
                  {/* STOP 0 (0,0): OVERVIEW / HERO */}
                  <section
                     id="stop-0"
                     ref={(el) => {
                        stopRefs.current[0] = el;
                     }}
                     className={`spatial-stop${stop === 0 ? " is-current" : ""}`}
                     data-gx="0"
                     data-gy="0">
                     <div className="stop-inner hero">
                        <div className="hero-grid">
                           <div>
                              <div className="hero-kicker">
                                 Fullstack Vibecoder &amp; UI/UX · Cebu, PH
                              </div>
                              <h1>john carl aviso</h1>
                              <p className="hero-lead">
                                 Yes, I vibecode. Yes, it actually works in
                                 production.
                              </p>
                              <div className="hero-links">
                                 <a
                                    href={PORTFOLIO_GITHUB}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="u-link">
                                    github ↗
                                 </a>
                                 <a
                                    href="https://instagram.com/jcarl_012"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="u-link">
                                    instagram ↗
                                 </a>
                                 <a
                                    href="https://www.facebook.com/jc.aviso.9/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="u-link">
                                    facebook ↗
                                 </a>
                              </div>
                              <div className="hero-meta-line">
                                 <span>
                                    <strong>Status</strong> Open to Work
                                 </span>
                                 <span>
                                    <strong>Degree</strong> BSIT · Cordova
                                    Public College
                                 </span>
                                 <span>
                                    <strong>Cert</strong> TESDA NC II Web Design
                                 </span>
                              </div>
                           </div>

                           <div className="portrait-frame">
                              <div className="portrait-img-box">
                                 {/* eslint-disable-next-line @next/next/no-img-element */}
                                 <img
                                    src="/portfolio/hero_portrait.webp"
                                    alt="John Carl Aviso portrait"
                                 />
                              </div>
                              <div className="portrait-cap">
                                 <span>J.C. Aviso</span>
                                 <span>Cebu, PH</span>
                              </div>
                           </div>
                        </div>

                        <div className="hero-preview">
                           <div className="sec-head">
                              <h2>Selected live builds</h2>
                              <button
                                 type="button"
                                 className="btn primary"
                                 onClick={() => goToStop(1)}>
                                 All {projects.length} builds →
                              </button>
                           </div>
                           <div>
                              {homePicks.map((p) => (
                                 <button
                                    key={p.slug}
                                    type="button"
                                    className="index-row"
                                    onClick={() => setCaseSlug(p.slug)}>
                                    <span className="index-num">{p.num}</span>
                                    <div>
                                       <div className="index-title">
                                          {p.title}
                                       </div>
                                       <div className="index-sub">
                                          {p.tagline}
                                       </div>
                                    </div>
                                    <span className="index-meta">
                                       {p.domain} →
                                    </span>
                                 </button>
                              ))}
                           </div>
                        </div>
                     </div>
                  </section>

                  {/* STOP 1 (1,0): WORK */}
                  <section
                     id="stop-1"
                     ref={(el) => {
                        stopRefs.current[1] = el;
                     }}
                     className={`spatial-stop${stop === 1 ? " is-current" : ""}`}
                     data-gx="1"
                     data-gy="0">
                     <div className="stop-inner">
                        <div className="stop-head">
                           <div>
                              <div className="micro">02 / 05 · x:1 y:0</div>
                              <h2>selected work</h2>
                           </div>
                           <span className="micro">
                              {liveProjects.length} live ·{" "}
                              {githubProjects.length} unique repos
                           </span>
                        </div>

                        <div className="filter-tabs">
                           {(
                              [
                                 { k: "all", label: `All (${projects.length})` },
                                 {
                                    k: "live",
                                    label: `Live (${liveProjects.length})`,
                                 },
                                 {
                                    k: "github",
                                    label: `GitHub (${githubProjects.length})`,
                                 },
                              ] as const
                           ).map((tab) => (
                              <button
                                 key={tab.k}
                                 type="button"
                                 className={`filter-tab${filter === tab.k ? " active" : ""}`}
                                 onClick={() => {
                                    setFilter(tab.k);
                                    if (
                                       tab.k === "github" &&
                                       !githubProjects.some(
                                          (p) => p.slug === openProjectSlug,
                                       )
                                    ) {
                                       setOpenProjectSlug(
                                          githubProjects[0]?.slug ?? null,
                                       );
                                    }
                                 }}>
                                 {tab.label}
                              </button>
                           ))}
                        </div>

                        {showLiveGrid && (
                           <div className="proj-grid">
                              {liveProjects.map((p) => {
                                 const mobileShot =
                                    p.images && p.images.length > 1
                                       ? p.images[1]
                                       : null;
                                 return (
                                    <article
                                       key={p.slug}
                                       className="proj-card"
                                       role="button"
                                       tabIndex={0}
                                       onClick={() => {
                                          playUiTick();
                                          setCaseSlug(p.slug);
                                       }}
                                       onKeyDown={(e) => {
                                          if (
                                             e.key === "Enter" ||
                                             e.key === " "
                                          ) {
                                             e.preventDefault();
                                             playUiTick();
                                             setCaseSlug(p.slug);
                                          }
                                       }}>
                                       <div className="proj-card-media">
                                          <div className="proj-shot-stage">
                                             <div className="laptop-mockup">
                                                <div className="laptop-lid">
                                                   <div
                                                      className="laptop-cam"
                                                      aria-hidden="true"
                                                   />
                                                   <div className="laptop-screen">
                                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                                      <img
                                                         src={p.image}
                                                         alt={`${p.title} desktop preview`}
                                                         loading="lazy"
                                                      />
                                                   </div>
                                                </div>
                                                <div
                                                   className="laptop-base"
                                                   aria-hidden="true">
                                                   <div className="laptop-lip" />
                                                </div>
                                             </div>
                                             {mobileShot && (
                                                <div
                                                   className="phone-overlay"
                                                   aria-hidden="true">
                                                   <div className="phone-notch" />
                                                   <div className="phone-screen">
                                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                                      <img
                                                         src={mobileShot}
                                                         alt={`${p.title} mobile preview`}
                                                         loading="lazy"
                                                      />
                                                   </div>
                                                   <div className="phone-home-bar" />
                                                </div>
                                             )}
                                          </div>
                                          {p.domain && (
                                             <span className="proj-card-domain">
                                                {p.domain}
                                             </span>
                                          )}
                                       </div>
                                    <div className="proj-card-body">
                                       <div className="proj-card-head">
                                          <span className="index-num">
                                             {p.num}
                                          </span>
                                          <span className="proj-tag live">
                                             {p.badge}
                                          </span>
                                       </div>
                                       <h3 className="proj-card-title">
                                          {p.title}
                                       </h3>
                                       <p className="proj-card-tagline">
                                          {p.tagline}
                                       </p>
                                       <div className="proj-card-foot">
                                          <span className="proj-card-cta">
                                             Case Study →
                                          </span>
                                          <div
                                             className="proj-card-links"
                                             onClick={(e) =>
                                                e.stopPropagation()
                                             }>
                                             {p.liveLink && (
                                                <a
                                                   href={p.liveLink}
                                                   target="_blank"
                                                   rel="noopener noreferrer"
                                                   className="proj-card-link">
                                                   Live ↗
                                                </a>
                                             )}
                                             <a
                                                href={p.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="proj-card-link">
                                                GitHub ↗
                                             </a>
                                          </div>
                                       </div>
                                    </div>
                                 </article>
                                 );
                              })}
                           </div>
                        )}

                        {showGithubList && (
                           <div
                              className={
                                 showLiveGrid ? "proj-archive" : undefined
                              }>
                              {showLiveGrid && (
                                 <div className="proj-archive-head">
                                    <span className="micro">
                                       Open-Source &amp; Repos (
                                       {githubProjects.length})
                                    </span>
                                 </div>
                              )}
                              <div>
                                 {githubProjects.map((p) => {
                                    const isOpen = openProjectSlug === p.slug;
                                    return (
                                       <article
                                          key={p.slug}
                                          className={`proj-item${isOpen ? " open" : ""}`}>
                                          <button
                                             type="button"
                                             className="proj-trigger"
                                             aria-expanded={isOpen}
                                             onClick={() =>
                                                setOpenProjectSlug(
                                                   isOpen ? null : p.slug,
                                                )
                                             }>
                                             <span className="index-num">
                                                {p.num}
                                             </span>
                                             <div>
                                                <div className="proj-name">
                                                   {p.title}
                                                   <span className="proj-tag">
                                                      {p.badge}
                                                   </span>
                                                </div>
                                                <div className="proj-tagline">
                                                   {p.tagline}
                                                </div>
                                             </div>
                                             <span
                                                className="proj-plus"
                                                aria-hidden="true">
                                                +
                                             </span>
                                          </button>
                                          <div className="proj-body-wrap">
                                             <div className="proj-body">
                                                <div className="proj-inner">
                                                   <p className="proj-desc">
                                                      {p.description}
                                                   </p>
                                                   <div className="proj-actions">
                                                      <button
                                                         type="button"
                                                         className="btn primary"
                                                         onClick={() =>
                                                            setCaseSlug(p.slug)
                                                         }>
                                                         Case Study →
                                                      </button>
                                                      <a
                                                         href={p.link}
                                                         target="_blank"
                                                         rel="noopener noreferrer"
                                                         className="btn">
                                                         GitHub ↗
                                                      </a>
                                                   </div>
                                                   {p.repoMeta && (
                                                      <div className="repo-spec">
                                                         <div>
                                                            <div className="spec-k">
                                                               Architecture
                                                            </div>
                                                            <div className="spec-v">
                                                               {
                                                                  p.repoMeta
                                                                     .arch
                                                               }
                                                            </div>
                                                         </div>
                                                         <div>
                                                            <div className="spec-k">
                                                               Engine
                                                            </div>
                                                            <div className="spec-v">
                                                               {p.repoMeta.db}
                                                            </div>
                                                         </div>
                                                         <div>
                                                            <div className="spec-k">
                                                               Type
                                                            </div>
                                                            <div className="spec-v">
                                                               {
                                                                  p.repoMeta
                                                                     .type
                                                               }
                                                            </div>
                                                         </div>
                                                      </div>
                                                   )}
                                                </div>
                                             </div>
                                          </div>
                                       </article>
                                    );
                                 })}
                              </div>
                           </div>
                        )}
                     </div>
                  </section>

                  {/* STOP 2 (1,1): ABOUT & CREDENTIALS */}
                  <section
                     id="stop-2"
                     ref={(el) => {
                        stopRefs.current[2] = el;
                     }}
                     className={`spatial-stop${stop === 2 ? " is-current" : ""}`}
                     data-gx="1"
                     data-gy="1">
                     <div className="stop-inner">
                        <div className="stop-head">
                           <div>
                              <div className="micro">03 / 05 · x:1 y:1</div>
                              <h2>about &amp; credentials</h2>
                           </div>
                           <span className="micro">cebu, philippines</span>
                        </div>

                        <div className="edu-row">
                           <div className="edu-year">2023 – 2027</div>
                           <div>
                              <div className="edu-role">
                                 BS in Information Technology
                              </div>
                              <div className="edu-org">
                                 Cordova Public College · 4th Year Graduating
                              </div>
                              <p className="edu-note">
                                 Shipping production web applications,
                                 client-side biometric tools, and full-stack
                                 interfaces alongside core software engineering
                                 coursework.
                              </p>
                           </div>
                        </div>

                        <div className="edu-row">
                           <div className="edu-year">Certified</div>
                           <div>
                              <div className="edu-role">
                                 TESDA NC II — Creative Web Design
                              </div>
                              <div className="edu-org">
                                 Technical Education and Skills Development
                                 Authority
                              </div>
                              <p className="edu-note">
                                 National certification covering semantic layout
                                 architecture, responsive UI craft, and
                                 accessible front-end standards.
                              </p>
                           </div>
                        </div>

                        <div className="gh-real-box">
                           <div className="gh-real-left">
                              <span
                                 className="sb-avatar"
                                 style={{ width: 42, height: 42 }}>
                                 {/* eslint-disable-next-line @next/next/no-img-element */}
                                 <img
                                    src={ghProfile.avatar}
                                    alt="GitHub profile"
                                    onError={handleAvatarError}
                                 />
                              </span>
                              <div>
                                 <div className="sb-name">{ghProfile.name}</div>
                                 <div className="sb-handle">
                                    @{ghProfile.login}
                                 </div>
                              </div>
                           </div>
                           <div className="gh-real-stats">
                              <span>
                                 <strong>{ghProfile.publicRepos}</strong> public
                                 repos
                              </span>
                              <span>
                                 <strong>{liveProjects.length}</strong> live
                                 deploys
                              </span>
                           </div>
                           <a
                              href={PORTFOLIO_GITHUB}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn">
                              github.com/carlotata ↗
                           </a>
                        </div>
                     </div>
                  </section>

                  {/* STOP 3 (0,1): STACK */}
                  <section
                     id="stop-3"
                     ref={(el) => {
                        stopRefs.current[3] = el;
                     }}
                     className={`spatial-stop${stop === 3 ? " is-current" : ""}`}
                     data-gx="0"
                     data-gy="1">
                     <div className="stop-inner">
                        <div className="stop-head">
                           <div>
                              <div className="micro">04 / 05 · x:0 y:1</div>
                              <h2>stack</h2>
                           </div>
                           <span className="micro">
                              select a tool to inspect builds
                           </span>
                        </div>

                        <div className="stack-grid">
                           {STACK.map((tool) => (
                              <button
                                 key={tool}
                                 type="button"
                                 className={`stack-btn${activeTool === tool ? " active" : ""}`}
                                 onClick={() =>
                                    setActiveTool((prev) =>
                                       prev === tool ? null : tool,
                                    )
                                 }>
                                 {tool}
                              </button>
                           ))}
                        </div>

                        {activeTool && (
                           <div className="stack-results">
                              {stackMatches.length === 0 ? (
                                 <>
                                    <div
                                       className="micro"
                                       style={{ marginBottom: 6 }}>
                                       {activeTool}
                                    </div>
                                    <p
                                       style={{
                                          fontSize: 13.5,
                                          color: "var(--ink-2)",
                                       }}>
                                       Used across daily UI systems,
                                       prototyping, and client delivery.
                                    </p>
                                 </>
                              ) : (
                                 <>
                                    <div
                                       className="micro"
                                       style={{ marginBottom: 10 }}>
                                       Used in {stackMatches.length} build
                                       {stackMatches.length > 1 ? "s" : ""} ·{" "}
                                       {activeTool}
                                    </div>
                                    <div>
                                       {stackMatches.map((p) => (
                                          <button
                                             key={p.slug}
                                             type="button"
                                             className="index-row"
                                             onClick={() => setCaseSlug(p.slug)}>
                                             <span className="index-num">
                                                {p.num}
                                             </span>
                                             <div>
                                                <div className="index-title">
                                                   {p.title}
                                                </div>
                                                <div className="index-sub">
                                                   {p.tagline}
                                                </div>
                                             </div>
                                             <span className="index-meta">
                                                Open →
                                             </span>
                                          </button>
                                       ))}
                                    </div>
                                 </>
                              )}
                           </div>
                        )}
                     </div>
                  </section>

                  {/* STOP 4 (0,2): CONTACT */}
                  <section
                     id="stop-4"
                     ref={(el) => {
                        stopRefs.current[4] = el;
                     }}
                     className={`spatial-stop${stop === 4 ? " is-current" : ""}`}
                     data-gx="0"
                     data-gy="2">
                     <div className="stop-inner">
                        <div className="stop-head">
                           <div>
                              <div className="micro">05 / 05 · x:0 y:2</div>
                              <h2>contact</h2>
                           </div>
                           <span className="micro">
                              open for freelance &amp; remote roles
                           </span>
                        </div>

                        <p className="contact-lead">
                           Need a frontend engineer who cares about layout
                           precision, real performance, and clean UX? Write
                           directly.
                        </p>

                        <div className="contact-rows">
                           <div className="contact-row">
                              <span className="micro">Email</span>
                              <div
                                 style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 10,
                                    flexWrap: "wrap",
                                 }}>
                                 <button
                                    type="button"
                                    className="contact-val u-link"
                                    style={{
                                       background: "transparent",
                                       border: 0,
                                       padding: 0,
                                       cursor: "pointer",
                                       textAlign: "left",
                                    }}
                                    onClick={() => {
                                       playUiTick();
                                       setComposeOpen(true);
                                    }}>
                                    {PORTFOLIO_EMAIL}
                                 </button>
                                 <button
                                    type="button"
                                    className={`btn${copiedKey === "contact" ? " is-copied" : ""}`}
                                    onClick={() => copyEmail("contact")}>
                                    <span className="copy-swap">
                                       <span className="cs-idle">Copy</span>
                                       <span className="cs-done">Copied ✓</span>
                                    </span>
                                 </button>
                              </div>
                           </div>
                           <div className="contact-row">
                              <span className="micro">Phone</span>
                              <a
                                 href="tel:+639693173495"
                                 className="contact-val u-link">
                                 {PORTFOLIO_PHONE}
                              </a>
                           </div>
                           <div className="contact-row">
                              <span className="micro">Location</span>
                              <span className="contact-val">
                                 Cordova, Cebu, Philippines · GMT+8
                              </span>
                           </div>
                           <div className="contact-row">
                              <span className="micro">GitHub</span>
                              <a
                                 href={PORTFOLIO_GITHUB}
                                 target="_blank"
                                 rel="noopener noreferrer"
                                 className="contact-val u-link">
                                 github.com/carlotata ↗
                              </a>
                           </div>
                        </div>

                        <div className="proj-actions">
                           <button
                              type="button"
                              className="btn primary"
                              onClick={() => {
                                 playUiTick();
                                 setComposeOpen(true);
                              }}>
                              Send Email
                           </button>
                           <button
                              type="button"
                              className="btn"
                              onClick={() => goToStop(0)}>
                              <span className="desktop-only">
                                 ↺ Loop to Overview
                              </span>
                              <span className="mobile-only">↑ Back to Top</span>
                           </button>
                        </div>
                     </div>
                  </section>
               </div>
            </main>
         </div>

         {/* Bottom-Right 2x3 Minimap HUD (Desktop) */}
         <div className="spatial-hud" aria-label="2D spatial map">
            <div className="minimap" role="group" aria-label="Section coordinates">
               <button
                  type="button"
                  className={`mm-node${stop === 0 ? " active" : ""}`}
                  title="Overview (0,0)"
                  onClick={() => goToStop(0)}
               />
               <button
                  type="button"
                  className={`mm-node${stop === 1 ? " active" : ""}`}
                  title="Work (1,0)"
                  onClick={() => goToStop(1)}
               />
               <button
                  type="button"
                  className={`mm-node${stop === 3 ? " active" : ""}`}
                  title="Stack (0,1)"
                  onClick={() => goToStop(3)}
               />
               <button
                  type="button"
                  className={`mm-node${stop === 2 ? " active" : ""}`}
                  title="About (1,1)"
                  onClick={() => goToStop(2)}
               />
               <button
                  type="button"
                  className={`mm-node${stop === 4 ? " active" : ""}`}
                  title="Contact (0,2)"
                  onClick={() => goToStop(4)}
               />
               <div className="mm-empty" aria-hidden="true" />
            </div>
            <button
               type="button"
               className="hud-step-btn"
               onClick={() => goToStop(stop + 1)}>
               <span>{currentStop.nextLabel}</span>
               <span className="hud-dir">{currentStop.dir}</span>
            </button>
         </div>

         {/* Dedicated Case-Study Overlay */}
         <CaseStudyOverlay
            project={activeCaseProject}
            totalCount={projects.length}
            prevProject={prevCaseProject}
            nextProject={nextCaseProject}
            onClose={() => setCaseSlug(null)}
            onSelectProject={(slug) => setCaseSlug(slug)}
            onOpenLightbox={(src, title) => setLightbox({ src, title })}
            onOverlayScroll={(scrollTop, delta) => {
               if (isDesktop() || menuOpen) return;
               if (scrollTop <= 40 || delta < -4) {
                  setHeaderHidden(false);
               } else if (scrollTop > 64 && delta > 4) {
                  setHeaderHidden(true);
               }
            }}
         />

         {/* Dedicated Single-Game Offline Modal (Dino Run, Snake, 2048) */}
         <ArcadeModal
            game={activeGame}
            onClose={() => setActiveGame(null)}
         />

         {/* Custom Compose Email Modal */}
         <ComposeEmailModal
            open={composeOpen}
            onClose={() => setComposeOpen(false)}
         />

         {/* Lightbox Modal */}
         <div
            className={`modal-backdrop${lightbox ? " open" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label="Screenshot preview"
            aria-hidden={!lightbox}
            onClick={(e) => {
               if (e.target === e.currentTarget) setLightbox(null);
            }}>
            <div className="modal-box lb-box">
               <div className="modal-head">
                  <span>{lightbox?.title ?? "Preview"}</span>
                  <button
                     type="button"
                     className="btn ghost"
                     style={{ height: 26, padding: "0 8px" }}
                     onClick={() => setLightbox(null)}>
                     Esc
                  </button>
               </div>
               {lightbox && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={lightbox.src} alt={lightbox.title} />
               )}
            </div>
         </div>

         {/* Toast */}
         <div
            className={`toast${toastVisible ? " show" : ""}`}
            role="status"
            aria-live="polite">
            {toastMsg}
         </div>
      </>
   );
}
