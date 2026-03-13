"use client";

import { FormEvent, useState, useTransition } from "react";

export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("Enter the admin password to open the writing studio.");
  const [isPending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password })
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        setMessage(payload.message ?? "Login failed.");
        return;
      }

      window.location.reload();
    });
  }

  return (
    <div className="admin-wrap shell">
      <aside className="admin-card admin-stack">
        <div className="eyebrow">Protected Admin</div>
        <h1 className="admin-title">Private Studio</h1>
        <p className="hero-copy">
          Writing, editing, deleting, and uploads are protected behind a simple admin password.
        </p>
        <div className="status">{message}</div>
      </aside>

      <section className="admin-card">
        <form className="admin-form" onSubmit={submit}>
          <label className="field-label">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="ADMIN_PASSWORD"
            />
          </label>
          <button className="button" type="submit" disabled={isPending}>
            {isPending ? "Entering..." : "Enter Admin"}
          </button>
        </form>
      </section>
    </div>
  );
}
