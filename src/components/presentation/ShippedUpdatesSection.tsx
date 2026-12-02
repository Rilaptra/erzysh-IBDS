"use client";

import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
  HistoryIcon,
  SparklesIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { type MouseEvent, type ReactElement, useEffect, useMemo, useRef, useState } from "react";

import { glassPanelClass } from "@/components/landing/ErzyshPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_VERSION } from "@/config/version";
import { getUpdateHighlight } from "@/data/presentation/update-highlights";
import {
  type ChangelogCategoryKind,
  type ChangelogRelease,
  formatChangelogDate,
  parseInlineMarkdown,
} from "@/lib/changelog-shared";
import { cn } from "@/lib/utils";

export interface ShippedUpdatesSectionProps {
  readonly releases: readonly ChangelogRelease[];
  readonly defaultVisibleCount?: number;
  readonly isDeckSingleStage?: boolean;
}

type FilterCategory = "all" | Exclude<ChangelogCategoryKind, "other">;

const CATEGORY_FILTERS: ReadonlyArray<{ readonly key: FilterCategory; readonly label: string }> = [
  { key: "all", label: "Semua" },
  { key: "added", label: "Added" },
  { key: "performance", label: "Performance" },
  { key: "fixed", label: "Fixed" },
  { key: "docs", label: "Docs" },
  { key: "maintenance", label: "Maintenance" },
];

const PREFERRED_HIGHLIGHT_VERSIONS = [APP_VERSION, "0.6.11", "0.5.0"] as const;

function RenderInlineTokens({ text }: { readonly text: string }): ReactElement {
  const tokens = parseInlineMarkdown(text);
  return (
    <>
      {tokens.map((token, idx) => {
        if (token.type === "code") {
          return (
            <code
              key={`${idx}-${token.value}`}
              className="rounded bg-cyan-500/10 px-1 py-0.5 font-mono text-[11px] text-cyan-200"
            >
              {token.value}
            </code>
          );
        }
        if (token.type === "bold") {
          return (
            <strong key={`${idx}-${token.value}`} className="font-semibold text-slate-100">
              {token.value}
            </strong>
          );
        }
        return <span key={`${idx}-${token.value}`}>{token.value}</span>;
      })}
    </>
  );
}

export function ShippedUpdatesSection({
  releases,
  defaultVisibleCount = 3,
}: ShippedUpdatesSectionProps): ReactElement {
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>("all");
  const [expandedVersions, setExpandedVersions] = useState<ReadonlySet<string>>(
    () => new Set(releases.slice(0, 2).map((r) => r.version)),
  );
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const totalChanges = useMemo(
    () => releases.reduce((sum, release) => sum + release.totalItems, 0),
    [releases],
  );

  // Pick 3 iconic highlight releases (latest APP_VERSION, v0.6.11, v0.5.0 or fallback to top releases)
  const highlightReleases = useMemo(() => {
    const picked: ChangelogRelease[] = [];
    for (const ver of PREFERRED_HIGHLIGHT_VERSIONS) {
      const found = releases.find((r) => r.version === ver);
      if (found) picked.push(found);
    }
    for (const rel of releases) {
      if (picked.length >= Math.min(3, defaultVisibleCount)) break;
      if (!picked.some((p) => p.version === rel.version)) {
        picked.push(rel);
      }
    }
    return picked.slice(0, 3);
  }, [defaultVisibleCount, releases]);

  const filteredReleases = useMemo(() => {
    if (selectedCategory === "all") return releases;
    return releases
      .map((release) => ({
        ...release,
        sections: release.sections.filter((section) => section.kind === selectedCategory),
      }))
      .filter((release) => release.sections.length > 0);
  }, [releases, selectedCategory]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "any");
    if (isChangelogOpen && !dialog.open) dialog.showModal();
    else if (!isChangelogOpen && dialog.open) dialog.close();
  }, [isChangelogOpen]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>): void => {
    const dialog = dialogRef.current;
    if (!dialog || event.target !== dialog) return;
    if (event.clientX === 0 && event.clientY === 0) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      setIsChangelogOpen(false);
    }
  };

  const openReleaseInModal = (version: string): void => {
    setSelectedCategory("all");
    setExpandedVersions(new Set([version]));
    setIsChangelogOpen(true);
  };

  const toggleExpand = (version: string): void => {
    setExpandedVersions((prev) => {
      const next = new Set(prev);
      if (next.has(version)) next.delete(version);
      else next.add(version);
      return next;
    });
  };

  return (
    <div data-slide-anim className={cn(glassPanelClass, "border-cyan-500/20 p-3.5 sm:p-4")}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SparklesIcon className="size-3.5 text-cyan-400" aria-hidden="true" />
          <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
            RILIS UTAMA · CHANGELOG.MD (v{releases[0]?.version ?? APP_VERSION})
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsChangelogOpen(true)}
          className="erzysh-interactive-card no-print h-7 border-cyan-400/45 bg-cyan-500/12 px-2.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
        >
          <span>Lihat Semua {releases.length} Rilis (CHANGELOG)</span>
          <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
        </Button>
      </div>

      {/* 3 Compact Highlight Release Chips */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        {highlightReleases.map((release) => {
          const highlight = getUpdateHighlight(release.version);
          const fallbackNote =
            release.sections[0]?.items[0]?.replaceAll(/[`*]/g, "") ??
            `${release.totalItems} pembaruan tercatat`;
          return (
            <button
              key={release.version}
              type="button"
              onClick={() => openReleaseInModal(release.version)}
              className="erzysh-interactive-card flex flex-col justify-between rounded-lg border border-cyan-500/20 bg-[#060d19]/85 p-3 text-left focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
            >
              <div>
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-mono text-xs font-extrabold text-cyan-300">
                    v{release.version}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {formatChangelogDate(release.date)}
                  </span>
                </div>
                {highlight ? (
                  <Badge
                    variant="outline"
                    className={cn("mt-1.5 font-mono text-[9px]", highlight.accentClass)}
                  >
                    {highlight.badge}
                  </Badge>
                ) : null}
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-slate-300">
                  {highlight?.highlightNote ?? fallbackNote}
                </p>
              </div>
              <p className="mt-2 font-mono text-[10px] font-semibold text-cyan-300/85">
                {release.totalItems} item perubahan ▸
              </p>
            </button>
          );
        })}
      </div>

      {/* Full CHANGELOG Native <dialog> Modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="changelog-full-dialog-title"
        onCancel={(event) => {
          event.preventDefault();
          setIsChangelogOpen(false);
        }}
        onClose={() => setIsChangelogOpen(false)}
        onClick={handleBackdropClick}
        className="erzysh-native-dialog no-print"
      >
        <div
          className={cn(
            glassPanelClass,
            "w-[min(94vw,60rem)] border-cyan-400/30 bg-[#060f1e]/97 p-4 shadow-2xl sm:p-6",
          )}
        >
          <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
                RIWAYAT RILIS LENGKAP · {releases.length} VERSI · {totalChanges} CATATAN
              </p>
              <h3 id="changelog-full-dialog-title" className="text-base font-bold text-white">
                CHANGELOG.md — erzysh-IBDS
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-7 cursor-pointer border-cyan-500/30 bg-[#0b1628]/80 text-[11px] text-cyan-200"
              >
                <Link href="/changelog" prefetch={false}>
                  <HistoryIcon className="size-3.5" aria-hidden="true" />
                  <span>Explorer</span>
                  <ArrowRightIcon className="size-3" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsChangelogOpen(false)}
                aria-label="Tutup riwayat rilis lengkap"
                className="cursor-pointer"
              >
                <XIcon className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div
            className="mt-3 flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter kategori update CHANGELOG.md"
          >
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                aria-pressed={selectedCategory === cat.key}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-all active:scale-[0.97]",
                  selectedCategory === cat.key
                    ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-200"
                    : "border-cyan-500/15 bg-[#0a1322]/75 text-slate-400 hover:border-cyan-400/35 hover:text-slate-200",
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <ol className="mt-3 max-h-[62dvh] space-y-2 overflow-y-auto pr-1">
            {filteredReleases.map((release) => {
              const highlight = getUpdateHighlight(release.version);
              const isExpanded = expandedVersions.has(release.version);
              return (
                <li
                  key={release.version}
                  className="overflow-hidden rounded-lg border border-cyan-500/20 bg-[#060d19]/85"
                >
                  <button
                    type="button"
                    onClick={() => toggleExpand(release.version)}
                    aria-expanded={isExpanded}
                    className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-cyan-500/5"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-cyan-300">
                          v{release.version}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {formatChangelogDate(release.date)}
                        </span>
                        {highlight ? (
                          <Badge
                            variant="outline"
                            className={cn("font-mono text-[9px]", highlight.accentClass)}
                          >
                            {highlight.badge}
                          </Badge>
                        ) : null}
                      </div>
                      {highlight?.highlightNote ? (
                        <p className="text-[11px] text-slate-300/85">{highlight.highlightNote}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-[11px] text-slate-400">
                      <span className="font-mono tabular-nums">{release.totalItems} item</span>
                      <ChevronDownIcon
                        className={cn(
                          "size-4 transition-transform duration-200",
                          isExpanded ? "rotate-180 text-cyan-300" : "",
                        )}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  {isExpanded ? (
                    <div className="space-y-2.5 border-t border-cyan-500/15 bg-[#050a14]/80 px-4 py-3">
                      {release.sections.map((section) => (
                        <div key={`${release.version}-${section.title}`}>
                          <p className="text-[11px] font-bold tracking-wider text-slate-300">
                            {section.emoji ? `${section.emoji} ` : ""}
                            {section.title}
                          </p>
                          <ul className="mt-1 space-y-1 text-xs leading-relaxed text-slate-300/90">
                            {section.items.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-cyan-400" />
                                <span>
                                  <RenderInlineTokens text={item} />
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </dialog>
    </div>
  );
}
