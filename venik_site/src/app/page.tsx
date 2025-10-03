import Link from "next/link";
import { readSiteData } from "@/lib/storage";
import Image from "next/image";

export default async function Home() {
  const data = await readSiteData();
  const home = data.pages.find((p) => p.slug === "home" && p.published);
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold">{data.settings.siteName}</h1>
      {data.settings.tagline && <p className="text-gray-600">{data.settings.tagline}</p>}
      <nav className="mt-6 flex gap-4">
        {data.menu.map((m) => (
          <Link key={m.id} href={m.href} className="underline">
            {m.label}
          </Link>
        ))}
      </nav>
      <div className="mt-10">
        {home ? (
          <div className="space-y-8">
            {home.sections.map((s) => {
              if (s.kind === "hero") {
                return (
                  <section key={s.id} className="rounded-lg bg-sky-50 p-6 dark:bg-sky-900/20">
                    <h2 className="text-2xl font-semibold">{s.headline}</h2>
                    {s.subheadline && <p className="mt-2 text-gray-600">{s.subheadline}</p>}
                    {s.imageUrl && (
                      <div className="mt-4">
                        <Image src={s.imageUrl} alt={s.title ?? ""} width={1200} height={600} className="w-full h-auto rounded" />
                      </div>
                    )}
                    {s.ctaLabel && s.ctaHref && (
                      <Link href={s.ctaHref} className="inline-block mt-4 px-4 py-2 rounded bg-blue-600 text-white">
                        {s.ctaLabel}
                      </Link>
                    )}
                  </section>
                );
              }
              if (s.kind === "text") {
                return (
                  <section key={s.id} className="prose dark:prose-invert max-w-none">
                    <h2 className="text-xl font-semibold mb-2">{s.title}</h2>
                    <pre className="whitespace-pre-wrap">{s.markdown}</pre>
                  </section>
                );
              }
              return null;
            })}
          </div>
        ) : (
          <div className="text-gray-700">
            Контент еще не создан. Зайдите в <Link href="/admin" className="underline">админку</Link> и добавьте его.
          </div>
        )}
      </div>
    </div>
  );
}
