"use client";

import { useMemo, useState } from "react";
import { MediaLibraryPicker } from "@/components/admin/MediaLibraryPicker";
import type {
  PortfolioCategory,
  PortfolioMedia,
  PortfolioProject,
  PortfolioStore,
} from "@/lib/portfolio-types";

function decodeLabel(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function mediaLabel(item: PortfolioMedia) {
  const raw = item.title || item.src.split("/").pop() || item.src;
  return decodeLabel(raw);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function savePortfolio(store: PortfolioStore) {
  const response = await fetch("/api/admin/portfolio", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(store),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Save failed");
  return data as PortfolioStore;
}

export function CategoryAdmin({ initial }: { initial: PortfolioStore }) {
  const [store, setStore] = useState(initial);
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const project of store.projects) {
      map[project.categoryId] = (map[project.categoryId] ?? 0) + 1;
    }
    return map;
  }, [store.projects]);

  async function persist(next: PortfolioStore) {
    setSaving(true);
    setMessage("");
    try {
      const saved = await savePortfolio(next);
      setStore(saved);
      setMessage("Saved. Work page categories are live.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function move(id: string, dir: -1 | 1) {
    const list = [...store.categories].sort((a, b) => a.order - b.order);
    const index = list.findIndex((item) => item.id === id);
    const swap = index + dir;
    if (index < 0 || swap < 0 || swap >= list.length) return;
    [list[index], list[swap]] = [list[swap], list[index]];
    persist({
      ...store,
      categories: list.map((item, order) => ({ ...item, order })),
    });
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h1>Work categories</h1>
          <p className="meta">Create the major categories that arrange the work page.</p>
        </div>
      </div>

      <div className="admin-form-stack" style={{ marginBottom: 24 }}>
        <label>
          Category name
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Unity" />
        </label>
        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Shown on the work page under this category."
          />
        </label>
        <button
          type="button"
          className="pill solid"
          disabled={saving || !label.trim()}
          onClick={() => {
            const idBase = slugify(label) || `category-${store.categories.length + 1}`;
            let id = idBase;
            let n = 2;
            while (store.categories.some((item) => item.id === id)) {
              id = `${idBase}-${n++}`;
            }
            const next: PortfolioCategory = {
              id,
              label: label.trim(),
              description: description.trim(),
              order: store.categories.length,
              enabled: true,
              hue: "#16120e",
              accent: "#f0a45c",
            };
            setLabel("");
            setDescription("");
            persist({ ...store, categories: [...store.categories, next] });
          }}
        >
          Create category
        </button>
      </div>

      <div className="admin-project-list">
        {[...store.categories]
          .sort((a, b) => a.order - b.order)
          .map((category) => (
            <article key={category.id} className="admin-project-card">
              <div className="admin-form-stack">
                <label>
                  Name
                  <input
                    value={category.label}
                    onChange={(e) =>
                      setStore((current) => ({
                        ...current,
                        categories: current.categories.map((item) =>
                          item.id === category.id ? { ...item, label: e.target.value } : item,
                        ),
                      }))
                    }
                  />
                </label>
                <label>
                  Description
                  <textarea
                    rows={2}
                    value={category.description}
                    onChange={(e) =>
                      setStore((current) => ({
                        ...current,
                        categories: current.categories.map((item) =>
                          item.id === category.id ? { ...item, description: e.target.value } : item,
                        ),
                      }))
                    }
                  />
                </label>
                <p className="meta">
                  {counts[category.id] ?? 0} projects · #{category.id}
                </p>
                <label className="admin-inline-check">
                  <input
                    type="checkbox"
                    checked={category.enabled}
                    onChange={(e) =>
                      setStore((current) => ({
                        ...current,
                        categories: current.categories.map((item) =>
                          item.id === category.id ? { ...item, enabled: e.target.checked } : item,
                        ),
                      }))
                    }
                  />
                  Show on work page
                </label>
                <div className="hero-actions" style={{ justifyContent: "flex-start" }}>
                  <button type="button" className="pill" onClick={() => move(category.id, -1)}>
                    Move up
                  </button>
                  <button type="button" className="pill" onClick={() => move(category.id, 1)}>
                    Move down
                  </button>
                  <button
                    type="button"
                    className="pill solid"
                    disabled={saving}
                    onClick={() => persist(store)}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="pill"
                    disabled={saving || (counts[category.id] ?? 0) > 0}
                    onClick={() =>
                      persist({
                        ...store,
                        categories: store.categories.filter((item) => item.id !== category.id),
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
      </div>
      {message ? <p className="meta">{message}</p> : null}
    </section>
  );
}

function emptyProject(categoryId: string): PortfolioProject {
  return {
    slug: "",
    title: "",
    categoryId,
    summary: "",
    description: "",
    year: "2026",
    role: "",
    cover: "",
    media: [],
    links: [],
    featured: false,
    published: true,
    order: 0,
  };
}

export function ProjectAdmin({ initial }: { initial: PortfolioStore }) {
  const [store, setStore] = useState(initial);
  const [editing, setEditing] = useState<PortfolioProject | null>(null);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [linkLabel, setLinkLabel] = useState("");
  const [linkHref, setLinkHref] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryTick, setLibraryTick] = useState(0);
  const [uploading, setUploading] = useState(false);

  async function persist(next: PortfolioStore) {
    setSaving(true);
    setMessage("");
    try {
      const saved = await savePortfolio(next);
      setStore(saved);
      setMessage("Saved. Projects are live.");
      return saved;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function uploadFile(file: File) {
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/admin/upload", { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Upload failed");
    return data as { src: string; type: "image" | "video" | "file"; title?: string };
  }

  function attachMedia(item: PortfolioMedia) {
    setEditing((current) => {
      if (!current) return current;
      if (current.media.some((media) => media.src === item.src)) return current;
      return {
        ...current,
        media: [...current.media, item],
        cover: current.cover || item.src,
      };
    });
  }

  const categories = [...store.categories].sort((a, b) => a.order - b.order);

  if (editing) {
    return (
      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h1>{creating ? "Create project" : "Edit project"}</h1>
            <p className="meta">Title, description, links, and media for the full project page.</p>
          </div>
          <button
            type="button"
            className="pill"
            onClick={() => {
              setEditing(null);
              setCreating(false);
            }}
          >
            Back
          </button>
        </div>

        <div className="admin-form-stack">
          <label>
            Title
            <input
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            />
          </label>
          <label>
            Slug
            <input
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
              placeholder="auto from title if empty"
            />
          </label>
          <label>
            Category
            <select
              value={editing.categoryId}
              onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Short summary
            <textarea
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
            />
          </label>
          <label>
            Full description
            <textarea
              rows={6}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
          </label>
          <label>
            Role
            <input
              value={editing.role}
              onChange={(e) => setEditing({ ...editing, role: e.target.value })}
            />
          </label>
          <label>
            Year
            <input
              value={editing.year}
              onChange={(e) => setEditing({ ...editing, year: e.target.value })}
            />
          </label>
          <label className="admin-inline-check">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
            />
            Published
          </label>
          <label className="admin-inline-check">
            <input
              type="checkbox"
              checked={editing.featured}
              onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
            />
            Feature on homepage
          </label>

          <h2>Links</h2>
          {editing.links.map((link, index) => (
            <div key={`${link.href}-${index}`} className="admin-link-row">
              <span className="meta">
                {link.label} · {link.href}
              </span>
              <button
                type="button"
                className="admin-media-btn"
                onClick={() =>
                  setEditing({
                    ...editing,
                    links: editing.links.filter((_, i) => i !== index),
                  })
                }
              >
                Remove
              </button>
            </div>
          ))}
          <label>
            Link label
            <input value={linkLabel} onChange={(e) => setLinkLabel(e.target.value)} />
          </label>
          <label>
            Link URL
            <input value={linkHref} onChange={(e) => setLinkHref(e.target.value)} placeholder="https://" />
          </label>
          <button
            type="button"
            className="pill"
            onClick={() => {
              if (!linkLabel.trim() || !linkHref.trim()) return;
              setEditing({
                ...editing,
                links: [...editing.links, { label: linkLabel.trim(), href: linkHref.trim() }],
              });
              setLinkLabel("");
              setLinkHref("");
            }}
          >
            Add link
          </button>

          <div className="admin-media-section">
            <div className="admin-media-section-head">
              <div>
                <h2>Media</h2>
                <p className="meta">
                  {editing.media.length} attached · cover is the work-page thumbnail
                </p>
              </div>
              <button
                type="button"
                className="pill"
                onClick={() => setLibraryOpen((open) => !open)}
              >
                {libraryOpen ? "Hide library" : "Choose existing media"}
              </button>
            </div>

            {editing.media.length ? (
              <div className="admin-media-grid">
                {editing.media.map((item) => {
                  const isCover = editing.cover === item.src;
                  return (
                    <figure
                      key={item.src}
                      className={`admin-media-card${isCover ? " is-cover" : ""}`}
                    >
                      <div className="admin-media-thumb">
                        {item.type === "video" ? (
                          <video
                            src={item.src}
                            muted
                            playsInline
                            preload="metadata"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                              event.currentTarget.parentElement?.classList.add("is-broken");
                            }}
                            onLoadedMetadata={(event) => {
                              const video = event.currentTarget;
                              if (video.currentTime === 0) video.currentTime = 0.1;
                            }}
                          />
                        ) : item.type === "image" ? (
                          <img
                            src={item.src}
                            alt=""
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                              event.currentTarget.parentElement?.classList.add("is-broken");
                            }}
                          />
                        ) : (
                          <span className="admin-media-fallback">{item.title || item.type}</span>
                        )}
                        {isCover ? <span className="admin-media-cover-badge">Cover</span> : null}
                      </div>
                      <figcaption className="admin-media-card-body">
                        <p className="admin-media-type">{item.type}</p>
                        <p className="admin-media-title" title={decodeLabel(item.src)}>
                          {mediaLabel(item)}
                        </p>
                        <div className="admin-media-card-actions">
                          <button
                            type="button"
                            className={`admin-media-btn${isCover ? " is-active" : ""}`}
                            onClick={() => setEditing({ ...editing, cover: item.src })}
                          >
                            {isCover ? "Cover" : "Set cover"}
                          </button>
                          <button
                            type="button"
                            className="admin-media-btn"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                media: editing.media.filter((media) => media.src !== item.src),
                                cover:
                                  editing.cover === item.src
                                    ? editing.media.find((media) => media.src !== item.src)?.src || ""
                                    : editing.cover,
                              })
                            }
                          >
                            Remove
                          </button>
                        </div>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            ) : (
              <p className="meta">No media on this project yet. Upload a file or pick one from the library.</p>
            )}

            <div className="admin-media-add">
              <label className="admin-upload-drop">
                <strong>{uploading ? "Uploading…" : "Upload new media"}</strong>
                <span>Images, videos, or PDFs up to 100 MB. You can select more than one file.</span>
                <input
                  type="file"
                  accept="image/*,video/*,.pdf"
                  multiple
                  disabled={uploading}
                  onChange={async (e) => {
                    const files = [...(e.target.files ?? [])];
                    if (!files.length) return;
                    setUploading(true);
                    setMessage("");
                    try {
                      for (const file of files) {
                        const uploaded = await uploadFile(file);
                        attachMedia(uploaded);
                      }
                      setLibraryTick((tick) => tick + 1);
                    } catch (error) {
                      setMessage(error instanceof Error ? error.message : "Upload failed");
                    } finally {
                      setUploading(false);
                      e.target.value = "";
                    }
                  }}
                />
              </label>

              <div className="admin-media-url-row">
                <label>
                  Or paste a media / embed URL
                  <input
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="/assets/... or https://..."
                  />
                </label>
                <button
                  type="button"
                  className="pill"
                  onClick={() => {
                    const src = mediaUrl.trim();
                    if (!src) return;
                    const type = /\.(mp4|webm|mov)(\?|$)/i.test(src)
                      ? "video"
                      : /\.pdf(\?|$)/i.test(src)
                        ? "file"
                        : /^https?:\/\//i.test(src) && !/\.(gif|png|jpe?g|webp|svg)(\?|$)/i.test(src)
                          ? "embed"
                          : "image";
                    attachMedia({ src, type });
                    setMediaUrl("");
                  }}
                >
                  Add media URL
                </button>
              </div>
            </div>

            {libraryOpen ? (
              <MediaLibraryPicker
                key={libraryTick}
                attached={editing.media}
                onAdd={attachMedia}
              />
            ) : null}
          </div>

          <button
            type="button"
            className="pill solid"
            disabled={saving || !editing.title.trim()}
            onClick={async () => {
              const slug = slugify(editing.slug || editing.title);
              if (!slug) return;
              const project = {
                ...editing,
                slug,
                title: editing.title.trim(),
                order: creating ? store.projects.length : editing.order,
              };
              const others = store.projects.filter((item) => item.slug !== (creating ? "" : editing.slug) && item.slug !== slug);
              const featuredSlugs = project.featured
                ? Array.from(new Set([...store.home.featuredSlugs.filter((item) => item !== editing.slug), slug]))
                : store.home.featuredSlugs.filter((item) => item !== slug && item !== editing.slug);
              const saved = await persist({
                ...store,
                projects: [...others, project],
                home: { ...store.home, featuredSlugs },
              });
              if (saved) {
                setEditing(null);
                setCreating(false);
              }
            }}
          >
            {saving ? "Saving…" : "Save project"}
          </button>
          {message ? <p className="meta">{message}</p> : null}
        </div>
      </section>
    );
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h1>Projects</h1>
          <p className="meta">Create, edit, or delete full projects with media and links.</p>
        </div>
        <button
          type="button"
          className="pill solid"
          onClick={() => {
            setCreating(true);
            setEditing(emptyProject(categories[0]?.id ?? "unity"));
          }}
        >
          Create project
        </button>
      </div>

      <div className="admin-project-list">
        {[...store.projects]
          .sort((a, b) => a.order - b.order)
          .map((project) => {
            const category = store.categories.find((item) => item.id === project.categoryId);
            return (
              <article key={project.slug} className="admin-project-card">
                <p className="kicker">{category?.label ?? project.categoryId}</p>
                <h2>{project.title}</h2>
                <p className="meta">
                  {project.published ? "Published" : "Hidden"} · {project.media.length} media
                  {project.featured ? " · Homepage" : ""}
                </p>
                <div className="hero-actions" style={{ justifyContent: "flex-start" }}>
                  <button
                    type="button"
                    className="pill solid"
                    onClick={() => {
                      setCreating(false);
                      setEditing(project);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="pill"
                    disabled={saving}
                    onClick={() =>
                      persist({
                        ...store,
                        projects: store.projects.filter((item) => item.slug !== project.slug),
                        home: {
                          ...store.home,
                          featuredSlugs: store.home.featuredSlugs.filter((slug) => slug !== project.slug),
                        },
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
      </div>
      {message ? <p className="meta">{message}</p> : null}
    </section>
  );
}

export function HomepageAdmin({ initial }: { initial: PortfolioStore }) {
  const [store, setStore] = useState(initial);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function persist(next: PortfolioStore) {
    setSaving(true);
    setMessage("");
    try {
      const saved = await savePortfolio(next);
      setStore(saved);
      setMessage("Saved. Homepage arrangement is live.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  function moveFeatured(slug: string, dir: -1 | 1) {
    const list = [...store.home.featuredSlugs];
    const index = list.indexOf(slug);
    const swap = index + dir;
    if (index < 0 || swap < 0 || swap >= list.length) return;
    [list[index], list[swap]] = [list[swap], list[index]];
    setStore({ ...store, home: { ...store.home, featuredSlugs: list } });
  }

  return (
    <section className="admin-panel">
      <div className="admin-panel-head">
        <div>
          <h1>Homepage</h1>
          <p className="meta">Arrange hero copy, hero media, and featured project order.</p>
        </div>
        <button type="button" className="pill solid" disabled={saving} onClick={() => persist(store)}>
          {saving ? "Saving…" : "Save homepage"}
        </button>
      </div>

      <div className="admin-form-stack">
        <label>
          Eyebrow
          <input
            value={store.home.eyebrow}
            onChange={(e) => setStore({ ...store, home: { ...store.home, eyebrow: e.target.value } })}
          />
        </label>
        <label>
          Headline
          <input
            value={store.home.headline}
            onChange={(e) => setStore({ ...store, home: { ...store.home, headline: e.target.value } })}
          />
        </label>
        <label>
          Description
          <textarea
            rows={3}
            value={store.home.description}
            onChange={(e) => setStore({ ...store, home: { ...store.home, description: e.target.value } })}
          />
        </label>
        <label>
          Hero media URL
          <input
            value={store.home.heroMedia}
            onChange={(e) => setStore({ ...store, home: { ...store.home, heroMedia: e.target.value } })}
          />
        </label>
        <label>
          Work page headline
          <input
            value={store.work.headline}
            onChange={(e) => setStore({ ...store, work: { ...store.work, headline: e.target.value } })}
          />
        </label>
        <label>
          Work page intro
          <textarea
            rows={3}
            value={store.work.introduction}
            onChange={(e) => setStore({ ...store, work: { ...store.work, introduction: e.target.value } })}
          />
        </label>
      </div>

      <h2 style={{ marginTop: 28 }}>Featured projects</h2>
      <p className="meta">Order controls the homepage featured work stage.</p>
      <div className="admin-project-list">
        {store.home.featuredSlugs.map((slug) => {
          const project = store.projects.find((item) => item.slug === slug);
          if (!project) return null;
          return (
            <article key={slug} className="admin-project-card">
              <h2>{project.title}</h2>
              <div className="hero-actions" style={{ justifyContent: "flex-start" }}>
                <button type="button" className="pill" onClick={() => moveFeatured(slug, -1)}>
                  Move up
                </button>
                <button type="button" className="pill" onClick={() => moveFeatured(slug, 1)}>
                  Move down
                </button>
                <button
                  type="button"
                  className="pill"
                  onClick={() =>
                    setStore({
                      ...store,
                      home: {
                        ...store.home,
                        featuredSlugs: store.home.featuredSlugs.filter((item) => item !== slug),
                      },
                      projects: store.projects.map((item) =>
                        item.slug === slug ? { ...item, featured: false } : item,
                      ),
                    })
                  }
                >
                  Remove
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <label style={{ display: "grid", gap: 6, marginTop: 16 }}>
        Add published project
        <select
          defaultValue=""
          onChange={(e) => {
            const slug = e.target.value;
            if (!slug || store.home.featuredSlugs.includes(slug)) return;
            setStore({
              ...store,
              home: { ...store.home, featuredSlugs: [...store.home.featuredSlugs, slug] },
              projects: store.projects.map((item) =>
                item.slug === slug ? { ...item, featured: true } : item,
              ),
            });
            e.target.value = "";
          }}
        >
          <option value="">Choose a project</option>
          {store.projects
            .filter((project) => project.published && !store.home.featuredSlugs.includes(project.slug))
            .map((project) => (
              <option key={project.slug} value={project.slug}>
                {project.title}
              </option>
            ))}
        </select>
      </label>
      {message ? <p className="meta">{message}</p> : null}
    </section>
  );
}
