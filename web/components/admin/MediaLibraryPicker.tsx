"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PortfolioMedia } from "@/lib/portfolio-types";

type LibraryItem = PortfolioMedia & {
  source?: "project" | "upload" | "asset";
  usedBy?: string[];
};

function decodeLabel(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function mediaLabel(item: LibraryItem) {
  const parts = decodeLabel(item.src).split("/").filter(Boolean);
  if (parts.length >= 2) return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
  return decodeLabel(item.title || parts[parts.length - 1] || item.src);
}

function LibraryPreview({ item }: { item: LibraryItem }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { root: node.closest(".admin-library-grid"), rootMargin: "160px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const showPreview = visible && !failed && (item.type === "video" || item.type === "image");

  return (
    <span ref={ref} className="admin-media-thumb">
      {showPreview && item.type === "video" ? (
        <video
          src={item.src}
          muted
          playsInline
          preload="metadata"
          onError={() => setFailed(true)}
          onLoadedMetadata={(event) => {
            const video = event.currentTarget;
            if (video.currentTime === 0) video.currentTime = 0.1;
          }}
        />
      ) : showPreview && item.type === "image" ? (
        <img src={item.src} alt="" onError={() => setFailed(true)} />
      ) : (
        <span className="admin-media-fallback">{failed ? "Preview unavailable" : item.type}</span>
      )}
      <span className="admin-library-type">{item.type}</span>
    </span>
  );
}

export function MediaLibraryPicker({
  attached,
  onAdd,
}: {
  attached: PortfolioMedia[];
  onAdd: (item: PortfolioMedia) => void;
}) {
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | PortfolioMedia["type"]>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch("/api/admin/library")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load media library");
        if (!cancelled) setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load media library");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const attachedKeys = useMemo(
    () => new Set(attached.map((item) => item.src)),
    [attached],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== "all" && item.type !== filter) return false;
      if (!needle) return true;
      return (
        item.title?.toLowerCase().includes(needle) ||
        item.src.toLowerCase().includes(needle) ||
        item.usedBy?.some((slug) => slug.includes(needle))
      );
    });
  }, [filter, items, query]);

  return (
    <div className="admin-library">
      <div className="admin-library-head">
        <div>
          <h3>Choose from existing media</h3>
          <p className="meta">Reuse files already in projects, uploads, or the assets folder.</p>
        </div>
        <p className="meta">{visible.length} shown</p>
      </div>

      <div className="admin-library-toolbar">
        <input
          className="admin-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search filename, path, or project"
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
          <option value="all">All types</option>
          <option value="image">Images</option>
          <option value="video">Videos</option>
          <option value="file">Files</option>
          <option value="embed">Embeds</option>
        </select>
      </div>

      {loading ? <p className="meta">Loading library…</p> : null}
      {error ? <p className="meta">{error}</p> : null}

      {!loading && !error ? (
        <div className="admin-library-grid">
          {visible.map((item) => {
            const already = attachedKeys.has(item.src);
            const add = () => {
              if (already) return;
              onAdd({ src: item.src, type: item.type, title: item.title });
            };
            return (
              <div
                key={item.src}
                role="button"
                tabIndex={already ? -1 : 0}
                aria-disabled={already}
                className={`admin-library-card${already ? " is-attached" : ""}`}
                onClick={add}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    add();
                  }
                }}
              >
                <LibraryPreview item={item} />
                <span className="admin-library-card-meta">
                  <strong title={decodeLabel(item.src)}>{mediaLabel(item)}</strong>
                  <span>
                    {already ? "Already on this project" : item.usedBy?.length ? `Used in ${item.usedBy.length}` : "Unused"}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
