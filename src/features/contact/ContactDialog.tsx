"use client";

// Imports
import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Mail, X } from "lucide-react";
//-------------------------------

type Status = "idle" | "sending" | "success" | "error" | "rateLimited";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

export default function ContactDialog() {
  const t = useTranslations("contact");
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  // Opening and Closing
  function openDialog() {
    dialogRef.current?.showModal();
    nameRef.current?.focus();
  }

  function closeDialog() {
    if (status === "sending") return;
    dialogRef.current?.close();
  }

  function handleCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    if (status === "sending") event.preventDefault();
  }

  function handleBackdropClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) closeDialog();
  }

  // Sending
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message"),
      website: formData.get("website"),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStatus("success");
      } else if (res.status === 429) {
        setStatus("rateLimited");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 print:hidden"
      >
        <Mail className="h-4 w-4" />
        {t("open")}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={handleBackdropClick}
        onCancel={handleCancel}
        onClose={() => setStatus("idle")}
        className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        {status === "success" ? (
          <section className="space-y-4 p-6">
            <h2 id={titleId} className="text-lg font-semibold">
              {t("successTitle")}
            </h2>
            <p
              role="status"
              className="text-sm text-slate-600 dark:text-slate-400"
            >
              {t("successText")}
            </p>
            <button
              type="button"
              onClick={closeDialog}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-600 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-400 dark:hover:text-indigo-400"
            >
              {t("close")}
            </button>
          </section>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            <header className="flex items-start justify-between gap-4">
              <h2 id={titleId} className="text-lg font-semibold">
                {t("title")}
              </h2>
              <button
                type="button"
                onClick={closeDialog}
                aria-label={t("close")}
                className="text-slate-400 transition hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {t("intro")}
            </p>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("name")}
              <input
                ref={nameRef}
                name="name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("email")}
              <input
                name="email"
                type="email"
                required
                maxLength={200}
                autoComplete="email"
                className={inputClass}
              />
            </label>

            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("message")}
              <textarea
                name="message"
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                className={`${inputClass} resize-y`}
              />
            </label>
            <p
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
            >
              <label>
                Website
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>
            </p>

            {status === "error" && (
              <p
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
              >
                {t("errorGeneric")}
              </p>
            )}
            {status === "rateLimited" && (
              <p
                role="alert"
                className="text-sm text-red-600 dark:text-red-400"
              >
                {t("errorRateLimited")}
              </p>
            )}

            <button
              type="submit"
              disabled={status === "sending"}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {status === "sending" ? t("sending") : t("send")}
            </button>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t("privacy")}
            </p>
          </form>
        )}
      </dialog>
    </>
  );
}
