import { NextResponse } from "next/server";
import { readSiteData, writeSiteData } from "@/lib/storage";

export async function POST() {
  const data = await readSiteData();
  const now = new Date().toISOString();
  data.settings.siteName = "Venik";
  data.settings.tagline = "Прототип превратился в полноценный сайт";
  data.menu = [
    { id: "m-home", label: "Домой", href: "/", order: 1 },
    { id: "m-about", label: "О нас", href: "/about", order: 2 },
    { id: "m-contact", label: "Контакты", href: "/contact", order: 3 },
  ];
  data.pages = [
    {
      slug: "home",
      title: "Добро пожаловать в Venik",
      description: "Сайт, созданный автоматически",
      published: true,
      updatedAt: now,
      sections: [
        {
          id: "s-hero",
          kind: "hero",
          title: "Hero",
          headline: "Venik — ваш сайт готов",
          subheadline: "Создан без вмешательства программиста",
          ctaLabel: "Подробнее",
          ctaHref: "/about",
        },
        {
          id: "s-text",
          kind: "text",
          title: "Что внутри",
          markdown: "Страницы, меню, настройки, контактная форма и админка.",
        },
      ],
    },
    {
      slug: "about",
      title: "О нас",
      description: "Информация о проекте Venik",
      published: true,
      updatedAt: now,
      sections: [
        { id: "s-about", kind: "text", title: "О проекте", markdown: "Этот сайт разворачивается автоматически." },
      ],
    },
    {
      slug: "contact",
      title: "Контакты",
      description: "Свяжитесь с нами",
      published: true,
      updatedAt: now,
      sections: [
        { id: "s-contact", kind: "text", title: "Email", markdown: "Пишите на contact@example.com" },
      ],
    },
  ];
  await writeSiteData(data);
  return NextResponse.json({ ok: true });
}

export const GET = POST;

