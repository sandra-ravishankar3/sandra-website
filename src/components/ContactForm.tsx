"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/lib/content";

// There is no backend, so the form writes an email in your mail app. It says so plainly.
export default function ContactForm() {
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "");
    const company = String(data.get("company") || "");
    const topic = String(data.get("topic") || "");
    const message = String(data.get("message") || "");
    const subject = `${topic || "Hello"} from ${name || "your website"}`;
    const body = [message, "", name, company].filter((line, i) => i < 2 || line).join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="company">Company or school</label>
        <input id="company" name="company" autoComplete="organization" />
      </div>
      <div className="field field--full">
        <label htmlFor="topic">What is this about?</label>
        <select id="topic" name="topic" defaultValue="Internship or job">
          <option>Internship or job</option>
          <option>Research</option>
          <option>Something else</option>
        </select>
      </div>
      <div className="field field--full">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" required />
      </div>
      <div className="form__foot">
        <p className="form__note">{sent ? "Your email app should be open now." : "Opens your email app with this filled in."}</p>
        <button type="submit" className="pill">
          Write email <span className="arrow">↗</span>
        </button>
      </div>
    </form>
  );
}
