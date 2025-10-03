"use client";
import { FormEvent, useState } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<string>("");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "");
    const email = String(fd.get("email") || "");
    const message = String(fd.get("message") || "");
    const res = await fetch("/api/contact", { method: "POST", body: JSON.stringify({ name, email, message }) });
    if (res.ok) {
      setStatus("Сообщение отправлено");
      (e.currentTarget as HTMLFormElement).reset();
    } else {
      setStatus("Ошибка отправки");
    }
  }
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Контакты</h1>
      <form className="grid gap-2 md:grid-cols-2" onSubmit={onSubmit}>
        <input name="name" placeholder="Имя" className="border rounded p-2" />
        <input name="email" placeholder="Email" className="border rounded p-2" />
        <textarea name="message" placeholder="Сообщение" className="border rounded p-2 md:col-span-2" />
        <button className="px-3 py-2 rounded bg-blue-600 text-white md:col-span-2">Отправить</button>
      </form>
      {status && <div className="mt-3 text-sm text-gray-600">{status}</div>}
    </div>
  );
}

