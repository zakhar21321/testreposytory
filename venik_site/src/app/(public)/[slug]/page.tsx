import { readSiteData } from "@/lib/storage";
import Link from "next/link";
import Image from "next/image";

export async function generateStaticParams() {
  const { pages } = await readSiteData();
  return pages.filter((p) => p.published).map((p) => ({ slug: p.slug }));
}

export default async function DynamicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await readSiteData();
  const page = data.pages.find((p) => p.slug === slug && p.published);
  if (!page) return <div className="p-8">Страница не найдена</div>;
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold">{page.title}</h1>
      {page.description && <p className="text-gray-600">{page.description}</p>}
      <div className="space-y-8">
        {page.sections.map((s) => {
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
          if (s.kind === "features") {
            return (
              <section key={s.id}>
                <h2 className="text-xl font-semibold mb-4">{s.title}</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {s.items.map((it, idx) => (
                    <div key={idx} className="rounded border p-4">
                      <div className="font-medium">{it.title}</div>
                      <div className="text-sm text-gray-600">{it.description}</div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }
          if (s.kind === "gallery") {
            return (
              <section key={s.id}>
                <h2 className="text-xl font-semibold mb-4">{s.title}</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {s.images.map((img, idx) => (
                    <Image key={idx} src={img.src} alt={img.alt ?? ""} width={600} height={400} className="w-full h-auto rounded" />
                  ))}
                </div>
              </section>
            );
          }
          if (s.kind === "cta") {
            return (
              <section key={s.id} className="rounded bg-emerald-50 dark:bg-emerald-900/20 p-6 text-center">
                <p className="text-lg">{s.message}</p>
                <Link href={s.ctaHref} className="inline-block mt-4 px-4 py-2 rounded bg-emerald-600 text-white">
                  {s.ctaLabel}
                </Link>
              </section>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
}

