"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PasswordField } from "@/components/admin/PasswordField";

export function AdminSettingsForm({ username }: { username: string }) {
  const [nextUsername, setNextUsername] = useState(username);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    if (password && password !== confirm) {
      setSaving(false);
      setError("New password and confirmation do not match.");
      return;
    }

    const response = await fetch("/api/admin/account", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({
        currentPassword,
        username: nextUsername,
        password,
      }),
    });
    const data = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(data.error || "Could not update account.");
      return;
    }

    setMessage("Account updated. Sign in again with the new details.");
    window.setTimeout(() => {
      router.push("/admin");
      router.refresh();
    }, 700);
  }

  return (
    <section className="admin-panel">
      <h1>Settings</h1>
      <p className="meta">Change the admin username and password. Current password is required.</p>
      <form className="admin-form-stack admin-settings-form" onSubmit={onSubmit}>
        <label>
          Username
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={nextUsername}
            onChange={(event) => setNextUsername(event.target.value)}
            required
          />
        </label>
        <PasswordField
          label="Current password"
          name="currentPassword"
          autoComplete="current-password"
          value={currentPassword}
          onChange={setCurrentPassword}
        />
        <PasswordField
          label="New password"
          name="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          required={false}
        />
        <PasswordField
          label="Confirm new password"
          name="confirmPassword"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
          required={false}
        />
        <p className="meta">Leave the new password blank to keep the current password.</p>
        {error ? <p className="admin-error">{error}</p> : null}
        {message ? <p className="meta">{message}</p> : null}
        <button type="submit" className="pill solid" disabled={saving}>
          {saving ? "Saving…" : "Save account"}
        </button>
      </form>
    </section>
  );
}
