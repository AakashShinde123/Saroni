"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/context/AuthContext";

/**
 * Review form wired to the real backend endpoint POST /api/v1/reviews
 * (authentication required). If the visitor is not signed in we say so
 * instead of pretending the review was saved.
 */
export function ReviewForm({ products, productId, tone = "light" }: { products?: { id: string; name: string }[]; productId?: string; tone?: "light" | "dark" }) {
  const { isAuthenticated } = useAuth();
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
          setState("err");
          setMsg("Please sign in to write a review.");
          return;
        }
        const f = new FormData(e.currentTarget);
        setState("busy");
        try {
          const res = await fetch("/api/v1/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ title: f.get("title"), comment: f.get("body"), rating, productId: productId ?? f.get("productId") }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data?.message || data?.error || "Could not submit the review right now.");
          setState("ok");
          setMsg("Thank you — your review has been submitted for moderation.");
          (e.target as HTMLFormElement).reset();
          setRating(0);
        } catch (err) {
          setState("err");
          setMsg(err instanceof Error ? err.message : "Something went wrong");
        }
      }}
    >
      {!isAuthenticated && (
        <p className="rounded-2xl bg-mint/70 px-4 py-3 text-sm text-forest">
          <Link href="/auth/login?redirect=/products" className="font-semibold underline decoration-champagne underline-offset-4">Sign in</Link> to write a review.
        </p>
      )}
      <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} star${i > 1 ? "s" : ""}`} onClick={() => setRating(i)} className={`transition hover:scale-110 ${i <= rating ? "text-turmeric" : "text-forest/25"}`}>
            <Icon name="star" size={30} filled={i <= rating} strokeWidth={1.3} />
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {!productId && products && products.length > 0 && (
          <select name="productId" className="field" aria-label="Product" defaultValue="">
            <option value="">Saroni in general</option>
            {products.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
          </select>
        )}
      </div>
      <input name="title" required placeholder="Review title" className="field" aria-label="Review title" />
      <textarea name="body" required minLength={10} placeholder="Share your experience" className="field" aria-label="Your review" />
      <div className="flex flex-wrap items-center gap-4">
        <button disabled={state === "busy"} className={`btn ${tone === "dark" ? "btn-gold" : "btn-forest"}`}>{state === "busy" ? "Submitting…" : "Submit review"}</button>
        {state !== "idle" && state !== "busy" && <p role="status" className={`text-sm ${state === "ok" ? "text-botanical" : "text-terracotta"}`}>{msg}</p>}
      </div>
    </form>
  );
}
