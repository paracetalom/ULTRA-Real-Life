import { useEffect, useRef, useState, type FormEvent } from "react";
import { gsap, MQ, riseChars, splitChars, useSectionMotion } from "../lib/motion";
import { GRADES, SITE } from "../content/site";
import type { GradeId } from "./Specs";
import Sunlight from "./Sunlight";
import "./Inquiry.css";

type Status = "idle" | "sending" | "sent" | "error";
const DRAFT = "khunteeInquiryDraft";

/* Field names match apps-script/Code.gs so leads land in the same Google Sheet. */
export default function Inquiry({ grade, onGrade }: { grade: GradeId; onGrade: (g: GradeId) => void }) {
  const ref = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(false);

  useSectionMotion(ref, (mm, el) => {
    const q = gsap.utils.selector(el);
    mm.add(MQ.motion, () => {
      riseChars(splitChars(q(".inquiry__title .mask > span")), { scrollTrigger: { trigger: el, start: "top 70%" } });
      gsap.from(q(".field, .choice, .inquiry__send"), { opacity: 0, y: 20, duration: 0.8, stagger: 0.05, scrollTrigger: { trigger: q("form")[0], start: "top 80%" } });
    });
  });

  // restore an unfinished draft (visitors from social apps often switch away mid-form)
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT) || "{}") as Record<string, string>;
      const f = form.current; if (!f) return;
      for (const [k, v] of Object.entries(d)) {
        const el = f.elements.namedItem(k);
        if (el instanceof RadioNodeList) el.value = v;
        else if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.value = v;
      }
    } catch { /* ignore */ }
  }, []);

  const saveDraft = () => {
    if (!form.current) return;
    try { localStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(new FormData(form.current)))); } catch { /* ignore */ }
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    setError("");
    const bad = Array.from(f.querySelectorAll<HTMLInputElement>("[required]")).find((el) =>
      el.type === "radio" ? !f.querySelector(`[name="${el.name}"]:checked`) : !el.checkValidity());
    if (bad) {
      const label = bad.type === "radio" ? "Shipping preference" : bad.closest("label")?.querySelector(".field__label")?.textContent ?? "a required field";
      setError(`Please fill in: ${label.replace(" *", "")}.`);
      bad.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(f)) as Record<string, string>;
    if (data.hp_field) return;
    const qs = new URLSearchParams(location.search);
    data.source = qs.get("src") || qs.get("utm_source") || (document.referrer ? new URL(document.referrer).hostname : "direct");
    data.page = location.href.split("#")[0];
    data.product = `Khuntee Sweet Tamarind, ${data.grade}`;
    setStatus("sending");
    try {
      if (SITE.formEndpoint) await fetch(SITE.formEndpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(data) });
      setPreview(!SITE.formEndpoint);
      try { localStorage.removeItem(DRAFT); } catch { /* ignore */ }
      setStatus("sent");
    } catch {
      setStatus("error");
      setError("The inquiry could not be sent. Check your connection and send it again.");
    }
  }

  return (
    <section className="inquiry" id="contact" ref={ref} aria-labelledby="inquiry-title">
      <Sunlight corner />
      <div className="inquiry__side">
        <h2 className="inquiry__title display" id="inquiry-title">
          <span className="mask"><span>Let's discuss</span></span>
          <span className="mask"><span className="it">your next</span></span>
          <span className="mask"><span>shipment.</span></span>
        </h2>
        <p className="inquiry__lead">Send your port, quantity and terms. We reply with a quotation for your market. No payment is taken on this website.</p>
      </div>

      <div className="inquiry__panel">
        {status === "sent" ? (
          <div className="sent" role="status">
            <p className="tech">Inquiry sent</p>
            <p className="sent__big">Thank you. We will reply with a quotation by email or WhatsApp.</p>
            {preview && <p className="sent__note">Preview mode: the form is not connected to Google Sheets yet, so nothing was saved.</p>}
            <button type="button" className="btn" onClick={() => { form.current?.reset(); setStatus("idle"); }}>Send another inquiry <span className="line" aria-hidden="true" /></button>
          </div>
        ) : null}
        <form ref={form} onSubmit={submit} onInput={saveDraft} noValidate hidden={status === "sent"}>
          <fieldset className="choice">
            <legend className="field__label">Grade *</legend>
            <div className="choice__row">
              {GRADES.map((g) => (
                <label key={g.id}><input type="radio" name="grade" value={g.label} checked={grade === g.id} onChange={() => onGrade(g.id)} /><span>{g.label}{g.note ? ` (${g.note.toLowerCase()})` : ""}</span></label>
              ))}
            </div>
          </fieldset>
          <div className="row">
            <label className="field"><span className="field__label">Full name *</span><input name="name" autoComplete="name" required /></label>
            <label className="field"><span className="field__label">Company name</span><input name="company" autoComplete="organization" /></label>
          </div>
          <div className="row">
            <label className="field"><span className="field__label">Country *</span><input name="country" autoComplete="country-name" required /></label>
            <label className="field"><span className="field__label">Destination port</span><input name="port" placeholder="e.g. Jebel Ali" /></label>
          </div>
          <div className="row">
            <label className="field"><span className="field__label">Business email *</span><input name="email" type="email" autoComplete="email" inputMode="email" required /></label>
            <label className="field"><span className="field__label">WhatsApp</span><input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="With country code" /></label>
          </div>
          <div className="row">
            <label className="field"><span className="field__label">Required quantity (40ft containers) *</span><input name="containers" type="number" min={1} step={1} defaultValue={1} inputMode="numeric" required /></label>
            <fieldset className="choice">
              <legend className="field__label">Shipping preference *</legend>
              <div className="choice__row">
                {["FOB", "CIF", "Not sure"].map((t) => (
                  <label key={t}><input type="radio" name="incoterm" value={t} required={t === "FOB"} /><span>{t}</span></label>
                ))}
              </div>
            </fieldset>
          </div>
          <label className="field"><span className="field__label">Additional requirements</span><textarea name="message" rows={3} placeholder="Packing, labelling, documents, delivery month" /></label>
          <label className="hp" aria-hidden="true">Leave empty<input name="hp_field" tabIndex={-1} autoComplete="off" /></label>
          <p className="inquiry__error" role="alert">{error}</p>
          <button className="btn btn--solid inquiry__send" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send inquiry"} <span className="line" aria-hidden="true" />
          </button>
          <p className="inquiry__fine">FOB: you collect at a Thai port with your own forwarder. CIF: we arrange sea freight and insurance to your port. Your details go to our sales team only.</p>
        </form>
      </div>
    </section>
  );
}
