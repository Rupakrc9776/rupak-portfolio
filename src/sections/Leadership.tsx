import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiExternalLink, FiX } from "react-icons/fi";
import { createPortal } from "react-dom";
import { SiGithub, SiIeee } from "react-icons/si";
import { leadershipItems } from "../data/leadership";
import type {
  LeadershipBrandIcon,
  LeadershipItem,
  LeadershipSubItem,
} from "../data/leadership";

function getInitials(organization: string) {
  const words = organization.split(/[\s–—-]+/).filter(Boolean);
  return words.length > 1
    ? words.slice(0, 2).map((word) => word[0]).join("").toUpperCase()
    : organization.slice(0, 2).toUpperCase();
}

function gridSpan(layout: LeadershipItem["layout"]) {
  switch (layout) {
    case "featured":
      return "md:col-span-2 lg:col-span-8";
    case "mentor":
      return "md:col-span-1 lg:col-span-4";
    case "wide":
      return "md:col-span-2 lg:col-span-6";
    case "membership":
      return "md:col-span-1 lg:col-span-6";
    default:
      return "md:col-span-1 lg:col-span-2";
  }
}

function BrandMark({
  name,
  logo,
  logoBackground,
  icon,
  accent,
  compact = false,
}: {
  name: string;
  logo?: string;
  logoBackground?: "light";
  icon?: LeadershipBrandIcon;
  accent: string;
  compact?: boolean;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const size = compact ? "h-9 w-9 rounded-xl" : "h-14 w-14 rounded-2xl";

  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden border text-xs font-bold tracking-wide shadow-inner ${size}`}
      style={{
        borderColor: `${accent}45`,
        background:
          logoBackground === "light" || icon === "github"
            ? "#fff"
            : `linear-gradient(145deg, ${accent}25, rgba(168,85,247,.12))`,
      }}
    >
      {logo && !logoFailed ? (
        <img
          src={logo}
          alt={`${name} logo`}
          onError={() => setLogoFailed(true)}
          className="h-full w-full object-contain p-1.5"
        />
      ) : icon === "github" ? (
        <SiGithub aria-hidden="true" className="h-6 w-6 text-[#181717]" />
      ) : icon === "ieee" ? (
        <SiIeee aria-hidden="true" className="h-6 w-6 text-[#00629b]" />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </div>
  );
}

function SubItemList({
  items,
  accent,
  showDescriptions = false,
}: {
  items: LeadershipSubItem[];
  accent: string;
  showDescriptions?: boolean;
}) {
  return (
    <div className="mt-3 divide-y divide-slate-200/80 dark:divide-white/10">
      {items.map((subItem) => (
        <div
          key={subItem.organization}
          className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
        >
          <BrandMark
            name={subItem.organization}
            logo={subItem.logo}
            logoBackground={subItem.logoBackground}
            icon={subItem.icon}
            accent={accent}
            compact
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-5 text-slate-800 dark:text-slate-100">
              {subItem.organization}
            </p>
            <p className="text-xs font-medium text-cyan-700 dark:text-cyan-300">
              {subItem.role}
            </p>
            {showDescriptions && subItem.description && (
              <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {subItem.description}
              </p>
            )}
          </div>
          {subItem.period && (
            <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
              {subItem.period}
            </span>
          )}
          {[
            subItem.link && { url: subItem.link, label: "Open link" },
            subItem.programmeLink && {
              url: subItem.programmeLink,
              label: "Open programme page",
            },
            subItem.recognitionLink && {
              url: subItem.recognitionLink,
              label: "View recognition",
            },
          ]
            .filter(
              (link): link is { url: string; label: string } => Boolean(link),
            )
            .map(({ url, label }) => (
              <a
                key={`${subItem.organization}-${url}`}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} for ${subItem.organization}`}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-cyan-700 transition hover:bg-cyan-50 dark:text-cyan-300 dark:hover:bg-white/5"
              >
                <FiExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>
            ))}
        </div>
      ))}
    </div>
  );
}

function LeadershipCard({
  item,
  index,
  reduceMotion,
  onExplore,
}: {
  item: LeadershipItem;
  index: number;
  reduceMotion: boolean;
  onExplore: (item: LeadershipItem, trigger: HTMLButtonElement) => void;
}) {
  const hasDetails = Boolean(
    item.highlights?.length || item.links?.length || item.subItems?.length,
  );
  const layout = item.layout ?? "membership";
  const isFeatured = layout === "featured" || layout === "wide";
  const accent = item.accent ?? "#22d3ee";

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : index * 0.07,
      }}
      whileHover={reduceMotion ? undefined : { y: -4, scale: 1.01 }}
      className={`group relative isolate min-w-0 self-start overflow-hidden rounded-3xl border border-slate-200/90 bg-white/80 p-5 shadow-[0_12px_35px_rgba(15,23,42,0.07)] backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-cyan-400/40 hover:shadow-[0_18px_45px_rgba(34,211,238,0.14)] dark:border-white/10 dark:bg-slate-950/45 dark:shadow-[0_14px_40px_rgba(0,0,0,0.25)] dark:hover:border-cyan-300/25 dark:hover:shadow-[0_18px_48px_rgba(34,211,238,0.12)] sm:p-5 lg:p-5 ${gridSpan(layout)}`}
      style={{ "--leadership-accent": accent } as React.CSSProperties}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 -top-16 -z-10 h-48 w-48 rounded-full opacity-20 blur-3xl transition-opacity duration-300 group-hover:opacity-40"
        style={{ backgroundColor: accent }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-70"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent}90, rgba(168,85,247,.55), transparent)`,
        }}
      />

      <div className="relative flex flex-col">
        <div className="flex items-start gap-4">
          <BrandMark
            name={item.organization}
            logo={item.logo}
            icon={item.icon}
            accent={accent}
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] sm:text-[11px]"
                style={{
                  color: accent,
                  borderColor: `${accent}45`,
                  backgroundColor: `${accent}12`,
                }}
              >
                {item.category}
              </span>
              {item.period && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.period}
                </span>
              )}
            </div>
            <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900 dark:text-white sm:text-xl">
              {item.organization}
            </h3>
            {item.role && (
              <p className="mt-1 text-sm font-semibold text-cyan-700 dark:text-cyan-300">
                {item.role}
              </p>
            )}
          </div>

          {isFeatured && (
            <span
              aria-hidden="true"
              className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-gradient-to-br from-cyan-400/15 to-purple-500/15 text-cyan-700 dark:text-cyan-200 sm:grid"
            >
              <FiArrowUpRight className="h-5 w-5" />
            </span>
          )}
        </div>

        <p className="relative mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
          {item.description}
        </p>

        {item.subItems && (
          <SubItemList items={item.subItems} accent={accent} />
        )}

        {item.highlights?.[0] && (
          <div className="mt-3 flex items-start gap-3 rounded-2xl border border-purple-300/50 bg-gradient-to-r from-cyan-50/90 to-purple-50/90 px-4 py-2.5 dark:border-white/10 dark:from-cyan-400/[0.07] dark:to-purple-500/[0.09]">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 shadow-[0_0_12px_rgba(34,211,238,0.5)]" />
            <p className="text-sm font-medium leading-5 text-slate-700 dark:text-slate-200">
              {item.highlights[0]}
            </p>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            {item.tags?.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
          {hasDetails && (
            <button
              type="button"
              onClick={(event) => onExplore(item, event.currentTarget)}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-cyan-700 transition-colors hover:text-purple-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:text-cyan-300 dark:hover:text-purple-300"
            >
              Explore Details
              <FiArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function LeadershipDetails({
  item,
  reduceMotion,
  onClose,
  closeButtonRef,
  dialogRef,
}: {
  item: LeadershipItem;
  reduceMotion: boolean;
  onClose: () => void;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
  dialogRef: React.RefObject<HTMLDivElement | null>;
}) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const backdrop = backdropRef.current;
    const backgroundElements = Array.from(document.body.children)
      .filter((element) => element !== backdrop)
      .map((element) => ({
        element: element as HTMLElement,
        inert: (element as HTMLElement).inert,
        ariaHidden: element.getAttribute("aria-hidden"),
      }));

    document.body.style.overflow = "hidden";
    backgroundElements.forEach(({ element }) => {
      element.inert = true;
      element.setAttribute("aria-hidden", "true");
    });
    const focusFrame = requestAnimationFrame(() =>
      closeButtonRef.current?.focus(),
    );
    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      backgroundElements.forEach(({ element, inert, ariaHidden }) => {
        element.inert = inert;
        if (ariaHidden === null) {
          element.removeAttribute("aria-hidden");
        } else {
          element.setAttribute("aria-hidden", ariaHidden);
        }
      });
    };
  }, [closeButtonRef]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const focusIsInsideDialog = dialogRef.current.contains(
        document.activeElement,
      );

      if (
        event.shiftKey &&
        (document.activeElement === first || !focusIsInsideDialog)
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !focusIsInsideDialog)
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [dialogRef, onClose]);

  return (
    <motion.div
      ref={backdropRef}
      className="fixed inset-0 z-[20000] flex items-center justify-center overflow-x-hidden overflow-y-auto bg-slate-950/75 p-4 backdrop-blur-md sm:p-6"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="leadership-details-title"
        initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
        className="relative z-10 my-auto box-border max-h-[calc(100dvh-2rem)] w-full max-w-[760px] min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl dark:border-white/10 dark:bg-[#111322] dark:text-white sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-400/[0.08]"
        />
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close leadership details"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white/80 text-slate-700 transition hover:border-cyan-400/50 hover:text-cyan-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:text-cyan-200 sm:right-6 sm:top-6"
        >
          <FiX className="h-5 w-5" />
        </button>

        <div className="relative min-w-0 pr-10">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-300">
            {item.category}
          </span>
          <h2
            id="leadership-details-title"
            className="mt-3 break-words text-2xl font-bold leading-tight text-slate-900 dark:text-white sm:text-3xl [overflow-wrap:anywhere]"
          >
            {item.organization}
          </h2>
          {item.role && (
            <p className="mt-2 text-base font-semibold text-cyan-700 dark:text-cyan-300">
              {item.role}
            </p>
          )}
          {item.period && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {item.period}
            </p>
          )}
        </div>

        <p className="relative mt-6 min-w-0 break-words text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base [overflow-wrap:anywhere]">
          {item.description}
        </p>

        {item.subItems && (
          <div className="relative mt-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Organizations &amp; Programmes
            </h3>
            <SubItemList
              items={item.subItems}
              accent={item.accent ?? "#22d3ee"}
              showDescriptions
            />
          </div>
        )}

        {item.highlights && item.highlights.length > 0 && (
          <div className="relative mt-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Highlights
            </h3>
            <ul className="mt-3 space-y-3">
              {item.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex gap-3 text-sm leading-6 text-slate-700 dark:text-slate-200"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        )}

        {item.tags && item.tags.length > 0 && (
          <div className="relative mt-6 flex min-w-0 flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="max-w-full break-words rounded-full border border-slate-200 px-3 py-1.5 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300 [overflow-wrap:anywhere]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {item.links && item.links.length > 0 && (
          <div className="relative mt-7 flex min-w-0 flex-wrap gap-3 border-t border-slate-200 pt-5 dark:border-white/10">
            {item.links.map((link) => (
              <a
                key={`${link.label}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-0 max-w-full items-center gap-2 break-words rounded-xl border border-cyan-500/25 bg-cyan-50 px-4 py-2.5 text-sm font-semibold text-cyan-800 transition hover:border-purple-400/40 hover:bg-purple-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 dark:border-cyan-300/15 dark:bg-cyan-400/[0.08] dark:text-cyan-200 dark:hover:bg-purple-400/[0.1] [overflow-wrap:anywhere]"
              >
                {link.label}
                <FiExternalLink aria-hidden="true" className="h-4 w-4" />
              </a>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function Leadership() {
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = prefersReducedMotion ?? false;
  const [selectedItem, setSelectedItem] = useState<LeadershipItem | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const openDetails = (item: LeadershipItem, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setSelectedItem(item);
  };

  const closeDetails = () => {
    setSelectedItem(null);
  };

  return (
    <>
      <section
        id="leadership"
        className="relative isolate scroll-mt-24 overflow-hidden bg-gradient-to-b from-white via-slate-50 to-white py-16 text-slate-900 dark:from-[#0d0e1a] dark:via-[#161728] dark:to-[#0d0e1a] dark:text-white sm:py-20 lg:py-24"
      >
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -left-20 top-16 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-500/[0.06]" />
        <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-purple-400/10 blur-3xl dark:bg-purple-500/[0.06]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.45 }}
          className="mx-auto mb-10 max-w-3xl text-center sm:mb-14"
        >
          <span className="bg-gradient-to-r from-cyan-500 to-purple-600 bg-clip-text text-xs font-semibold uppercase tracking-[0.18em] text-transparent sm:text-sm">
            Leadership &amp; Community
          </span>
          <h2 className="mt-3 text-balance text-3xl font-black leading-[1.1] tracking-tight text-slate-900 dark:text-white sm:text-4xl md:text-5xl lg:text-6xl">
            <span>Building </span>
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, #22D3EE, #818CF8, #A855F7, #EC4899)",
                WebkitTextFillColor: "transparent",
              }}
            >
              Together
            </span>
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto mt-3 h-[3px] w-14 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500"
          />
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
            Campus leadership, mentorship, professional communities, and open-source participation.
          </p>
        </motion.header>

        <motion.div
          initial={false}
          className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5"
        >
          {leadershipItems.map((item, index) => (
            <LeadershipCard
              key={item.id}
              item={item}
              index={index}
              reduceMotion={reduceMotion}
              onExplore={openDetails}
            />
          ))}
        </motion.div>
      </div>

      </section>
      {createPortal(
        <AnimatePresence
          onExitComplete={() =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => triggerRef.current?.focus()),
            )
          }
        >
          {selectedItem && (
            <LeadershipDetails
              item={selectedItem}
              reduceMotion={reduceMotion}
              onClose={closeDetails}
              closeButtonRef={closeButtonRef}
              dialogRef={dialogRef}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
