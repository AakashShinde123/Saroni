"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

/**
 * Newsletter signup UI.
 *
 * NOTE: the current Saroni backend has no public newsletter endpoint. The form
 * posts to /api/v1/support/contact (the real contact endpoint). If the backend
 * returns 401/404 the form says so honestly instead of faking success.
 * See docs/implementation/PAGE_COMPLETION_MATRIX.md — missing dependency:
 * "public newsletter-subscriber API".
 */
export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        try {
          const res = await fetch("/api/v1/support/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ subject: "Newsletter subscription", message: `Please add ${email} to the Saroni letter.`, email }),
          });
          if (res.status === 401) {
            setState("err");
            setMsg("Please sign in to your Saroni account to join the letter — or reach us on the Contact page.");
            return;
          }
          if (!res.ok) throw new Error("Subscription service is not available right now.");
          setState("ok");
          setMsg("Thank you — your request has been received.");
          setEmail("");
        } catch (err) {
          setState("err");
          setMsg(err instanceof Error ? err.message : "Something went wrong");
        }
      }}
    >
      <div className={`flex items-center gap-2 rounded-full p-1.5 pl-5 ${tone === "dark" ? "bg-ivory/10 ring-1 ring-ivory/25" : "bg-white ring-1 ring-forest/15 shadow-lg"}`}>
        <Icon name="mail" size={18} className={tone === "dark" ? "text-ivory/60" : "text-forest/50"} />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className={`min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none ${tone === "dark" ? "text-ivory placeholder:text-ivory/50" : "placeholder:text-charcoal/40"}`}
        />
        <button disabled={state === "busy"} className={`btn !py-2.5 text-sm ${tone === "dark" ? "btn-gold" : "btn-forest"}`}>{state === "busy" ? "…" : "Subscribe"}</button>
      </div>
      {state !== "idle" && state !== "busy" && (
        <p role="status" className={`mt-3 pl-3 text-sm ${state === "ok" ? (tone === "dark" ? "text-champagne" : "text-botanical") : "text-terracotta"}`}>{msg}</p>
      )}
    </form>
  );
}
