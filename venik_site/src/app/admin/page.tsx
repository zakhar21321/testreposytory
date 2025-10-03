"use client";
import { useEffect, useState } from "react";
import type { MenuItem, Page, SiteSettings, Section } from "@/lib/types";

type SiteDataResponse = {
  settings: SiteSettings;
  menu: MenuItem[];
  pages: Page[];
};

export default function AdminPage() {
  const [data, setData] = useState<SiteDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [settingsRes, menuRes, pagesRes] = await Promise.all([
          fetch("/api/settings").then((r) => r.json()),
          fetch("/api/menu").then((r) => r.json()),
          fetch("/api/pages").then((r) => r.json()),
        ]);
        setData({ settings: settingsRes.settings, menu: menuRes.menu, pages: pagesRes.pages });
      } catch (e) {
        setError("Не удалось загрузить данные");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  async function saveSettings(s: SiteSettings) {
    await fetch("/api/settings", { method: "POST", body: JSON.stringify(s) });
  }

  async function saveMenu(menu: MenuItem[]) {
    await fetch("/api/menu", { method: "POST", body: JSON.stringify({ menu }) });
  }

  async function savePage(page: Page) {
    await fetch("/api/pages", { method: "POST", body: JSON.stringify(page) });
  }

  if (loading) return <div className="p-8">Загрузка…</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!data) return null;

  const { settings, menu, pages } = data;

  function addSection(p: Page, kind: Section["kind"]) {
    if (kind === "hero") {
      p.sections.push({
        id: crypto.randomUUID(),
        kind: "hero",
        title: "Hero",
        headline: "Заголовок",
        subheadline: "Подзаголовок",
        ctaLabel: "Подробнее",
        ctaHref: "/",
      } as Section);
    } else if (kind === "text") {
      p.sections.push({ id: crypto.randomUUID(), kind: "text", title: "Текст", markdown: "Текстовый блок" } as Section);
    }
    setData({ ...data });
  }

  function removeSection(p: Page, id: string) {
    p.sections = p.sections.filter((s) => s.id !== id);
    setData({ ...data });
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold">Админ-панель</h1>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Настройки сайта</h2>
        <div className="grid gap-2 md:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span>Название сайта</span>
            <input
              defaultValue={settings.siteName}
              className="border rounded p-2"
              onChange={(e) => (settings.siteName = e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>Слоган</span>
            <input defaultValue={settings.tagline} className="border rounded p-2" onChange={(e) => (settings.tagline = e.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            <span>Цвет (основной)</span>
            <input type="color" defaultValue={settings.theme.primaryColorHex} onChange={(e) => (settings.theme.primaryColorHex = e.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            <span>Цвет (акцент)</span>
            <input type="color" defaultValue={settings.theme.accentColorHex} onChange={(e) => (settings.theme.accentColorHex = e.target.value)} />
          </label>
        </div>
        <button
          className="mt-2 px-3 py-2 rounded bg-blue-600 text-white"
          onClick={async () => {
            await saveSettings({ ...settings });
            alert("Сохранено");
          }}
        >
          Сохранить настройки
        </button>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Меню</h2>
        <div className="space-y-2">
          {menu
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((m, idx) => (
              <div key={m.id} className="flex items-center gap-2">
                <input defaultValue={m.label} className="border rounded p-2" onChange={(e) => (m.label = e.target.value)} />
                <input defaultValue={m.href} className="border rounded p-2" onChange={(e) => (m.href = e.target.value)} />
                <input type="number" defaultValue={m.order} className="border rounded p-2 w-20" onChange={(e) => (m.order = Number(e.target.value))} />
                <button
                  className="px-2 py-1 rounded bg-red-600 text-white"
                  onClick={() => {
                    data.menu = data.menu.filter((x) => x.id !== m.id);
                    setData({ ...data });
                  }}
                >
                  Удалить
                </button>
              </div>
            ))}
          <button
            className="px-3 py-2 rounded bg-emerald-600 text-white"
            onClick={() => {
              data.menu.push({ id: crypto.randomUUID(), label: "Новый", href: "/", order: data.menu.length + 1 });
              setData({ ...data });
            }}
          >
            Добавить пункт
          </button>
        </div>
        <button
          className="mt-2 px-3 py-2 rounded bg-blue-600 text-white"
          onClick={async () => {
            await saveMenu(menu);
            alert("Сохранено");
          }}
        >
          Сохранить меню
        </button>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Страницы</h2>
        <div className="space-y-4">
          {pages.map((p) => (
            <div key={p.slug} className="border rounded p-4 space-y-3">
              <div className="grid md:grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span>Slug</span>
                  <input defaultValue={p.slug} className="border rounded p-2" onChange={(e) => (p.slug = e.target.value)} />
                </label>
                <label className="flex flex-col gap-1">
                  <span>Заголовок</span>
                  <input defaultValue={p.title} className="border rounded p-2" onChange={(e) => (p.title = e.target.value)} />
                </label>
                <label className="flex flex-col gap-1 md:col-span-2">
                  <span>Описание</span>
                  <input defaultValue={p.description} className="border rounded p-2" onChange={(e) => (p.description = e.target.value)} />
                </label>
              </div>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" defaultChecked={p.published} onChange={(e) => (p.published = e.target.checked)} />
                <span>Опубликована</span>
              </label>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">Блоков: {p.sections.length}</div>
                  <div className="flex gap-2">
                    <button className="px-2 py-1 border rounded" onClick={() => addSection(p, "hero")}>+ Hero</button>
                    <button className="px-2 py-1 border rounded" onClick={() => addSection(p, "text")}>+ Text</button>
                  </div>
                </div>
                {p.sections.map((s) => (
                  <div key={s.id} className="rounded border p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{s.kind.toUpperCase()}</div>
                      <button className="px-2 py-1 rounded bg-red-600 text-white" onClick={() => removeSection(p, s.id)}>
                        Удалить блок
                      </button>
                    </div>
                    {s.kind === "hero" && (
                      <div className="grid md:grid-cols-2 gap-2">
                        <input defaultValue={s.title ?? ""} className="border rounded p-2" placeholder="Заголовок блока" onChange={(e) => (s.title = e.target.value)} />
                        <input defaultValue={s.headline} className="border rounded p-2" placeholder="Headline" onChange={(e) => (s.headline = e.target.value)} />
                        <input defaultValue={s.subheadline ?? ""} className="border rounded p-2" placeholder="Subheadline" onChange={(e) => (s.subheadline = e.target.value)} />
                        <input defaultValue={s.ctaLabel ?? ""} className="border rounded p-2" placeholder="CTA label" onChange={(e) => (s.ctaLabel = e.target.value)} />
                        <input defaultValue={s.ctaHref ?? ""} className="border rounded p-2" placeholder="CTA href" onChange={(e) => (s.ctaHref = e.target.value)} />
                        <input defaultValue={(s as any).imageUrl ?? ""} className="border rounded p-2" placeholder="Image URL" onChange={(e) => ((s as any).imageUrl = e.target.value)} />
                      </div>
                    )}
                    {s.kind === "text" && (
                      <div className="space-y-2">
                        <input defaultValue={s.title ?? ""} className="border rounded p-2 w-full" placeholder="Заголовок блока" onChange={(e) => (s.title = e.target.value)} />
                        <textarea defaultValue={s.markdown} className="border rounded p-2 w-full" rows={4} onChange={(e) => (s.markdown = e.target.value)} />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  className="px-3 py-2 rounded bg-blue-600 text-white"
                  onClick={async () => {
                    await savePage(p);
                    alert("Сохранено");
                  }}
                >
                  Сохранить страницу
                </button>
                <a className="px-3 py-2 rounded border" href={`/${p.slug}`} target="_blank" rel="noreferrer">
                  Открыть
                </a>
              </div>
            </div>
          ))}
          <button
            className="px-3 py-2 rounded bg-emerald-600 text-white"
            onClick={() => {
              const now = new Date().toISOString();
              pages.push({ slug: `page-${pages.length + 1}`, title: "Новая страница", published: false, sections: [], updatedAt: now });
              setData({ ...data });
            }}
          >
            Добавить страницу
          </button>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Контакты</h2>
        <form
          className="grid gap-2 md:grid-cols-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget as HTMLFormElement);
            const name = String(fd.get("name") || "");
            const email = String(fd.get("email") || "");
            const message = String(fd.get("message") || "");
            await fetch("/api/contact", { method: "POST", body: JSON.stringify({ name, email, message }) });
            (e.currentTarget as HTMLFormElement).reset();
            alert("Отправлено");
          }}
        >
          <input name="name" placeholder="Имя" className="border rounded p-2" />
          <input name="email" placeholder="Email" className="border rounded p-2" />
          <textarea name="message" placeholder="Сообщение" className="border rounded p-2 md:col-span-2" />
          <button className="px-3 py-2 rounded bg-blue-600 text-white md:col-span-2">Отправить сообщение</button>
        </form>
      </section>
    </div>
  );
}

