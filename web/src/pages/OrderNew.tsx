import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, navigate } from "../lib/router";
import { MAX_ACTIVE, TEMPLATE_LABEL, TTS_COST, TTS_VOICES, VIDEO_COST, useStore } from "../lib/store";
import type { NewOrderInput, TemplateKey, VoType } from "../lib/store";
import { useToast } from "../lib/toast";
import { Go, ICONS, Icon } from "../components/ui";
import { Page } from "../components/Layout";

const TEMPLATES: { k: TemplateKey; t: string; d: string; badge?: boolean }[] = [
  {
    k: "ink-azure",
    t: "Ink & Azure",
    d: "Gaya halaman utama: ink navy, putih, dan gradasi biru dengan headline serif besar. Kartu putih bersih bergerak mengikuti narasi.",
    badge: true,
  },
  {
    k: "andalan",
    t: "Creative Suite Reimagined: Bold Creative Editorial",
    d: "Editorial berani dengan palet ink, warm canvas, coral, cobalt, dan acid lime. Mockup dan kartu dummy bergerak mengikuti narasi.",
  },
  {
    k: "kertas-warna",
    t: "Kertas Warna",
    d: "Dasar krem hangat dengan aksen oranye, biru, dan hijau dalam gaya kolase kertas yang playful tapi tetap rapi. Stiker, kartu, dan label warna bergerak mengikuti narasi dengan headline besar yang mudah dibaca.",
  },
  { k: "sendiri", t: "Template sendiri", d: "Jelaskan gaya visual yang kamu mau di kolom bawah." },
];

const RATIOS: { k: NewOrderInput["ratio"]; l: string; w: number }[] = [
  { k: "9:16", l: "Vertikal · Shorts / Reels / TikTok", w: 30 },
  { k: "16:9", l: "Horizontal · YouTube", w: 96 },
  { k: "1:1", l: "Persegi · Feed", w: 54 },
];

const STEPS = ["Topik / naskah", "Rasio", "Template", "Branding", "Voice-over", "Catatan", "Invoice"];

export default function OrderNew() {
  const { user, createOrder, activeCount, serviceOn, orderOpen, serviceSchedule } = useStore();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [step, setStep] = useState(0);
  const [returnToInvoice, setReturnToInvoice] = useState(false);
  const [f, setF] = useState<NewOrderInput>({
    topic: "",
    template: "ink-azure",
    templateDesc: "",
    brandName: "",
    brandHandle: "",
    ratio: "9:16",
    voType: "upload",
    ttsVoice: "Zephyr",
    scriptSource: "ai",
    ownScript: "",
    voFileName: "",
    voFile: null,
    notes: "",
  });

  if (!user) {
    navigate("/login");
    return null;
  }
  const set = <K extends keyof NewOrderInput>(k: K, v: NewOrderInput[K]) => setF((s) => ({ ...s, [k]: v }));
  const cost = VIDEO_COST + (f.voType === "tts" ? TTS_COST : 0);
  const after = user.credits - cost;
  const active = activeCount(user.username);

  const stepError = (s: number): string => {
    if (s === 0 && !f.topic.trim()) return "Isi topik atau naskah dulu ya.";
    if (s === 2 && f.template === "sendiri" && !f.templateDesc.trim()) return "Deskripsi template sendiri wajib diisi.";
    if (s === 4 && f.voType === "upload" && !f.voFile) return "Pilih file voice-over dulu, atau ganti ke TTS server.";
    if (s === 4 && f.voType === "tts" && f.scriptSource === "own") {
      const words = f.ownScript.trim() ? f.ownScript.trim().split(/\s+/).length : 0;
      if (!f.ownScript.trim()) return "Naskah narator sendiri wajib diisi.";
      if (f.ownScript.trim().length > 2000) return "Naskah narator sendiri maksimal 2000 karakter.";
      if (words < 135 || words > 150) return `Naskah narator sendiri harus 135–150 kata, sekarang ${words} kata.`;
    }
    return "";
  };

  const goNext = () => {
    const problem = stepError(step);
    if (problem) {
      setErr(problem);
      return;
    }
    setErr("");
    if (returnToInvoice) {
      setReturnToInvoice(false);
      setStep(6);
    } else {
      setStep((s) => Math.min(s + 1, 6));
    }
  };

  const goBack = () => {
    setErr("");
    if (returnToInvoice) {
      setReturnToInvoice(false);
      setStep(6);
    } else {
      setStep((s) => Math.max(s - 1, 0));
    }
  };

  const editStep = (s: number) => {
    setErr("");
    setReturnToInvoice(true);
    setStep(s);
  };

  const onFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step < 6) goNext();
  };

  const createOrderNow = async () => {
    if (busy || step !== 6) return;
    for (let s = 0; s < 6; s++) {
      const problem = stepError(s);
      if (problem) {
        setErr(problem);
        setReturnToInvoice(true);
        setStep(s);
        return;
      }
    }
    if (after < 0) {
      setErr("Saldo kredit tidak cukup untuk order ini.");
      return;
    }
    setErr("");
    setBusy(true);
    const r = await createOrder(f);
    setBusy(false);
    if (!r.ok) {
      setErr(r.error || "Gagal.");
      toast(r.error || "Gagal membuat order.", "error");
      return;
    }
    toast(`Order ${r.id} masuk antrean.`);
    navigate(`/order/${r.id}`);
  };

  const topicSummary = f.topic.trim().length > 90 ? `${f.topic.trim().slice(0, 90)}…` : f.topic.trim();
  const brandSummary = [f.brandName.trim(), f.brandHandle.trim()].filter(Boolean).join(" · ") || "Tanpa brand";

  return (
    <Page>
      <div className="page-head">
        <div>
          <span className="eyebrow">Order baru</span>
          <h1>
            Tulis <em>ordermu.</em>
          </h1>
        </div>
      </div>

      <form className="wizard" onSubmit={onFormSubmit}>
        <div className="wizard-card">
          <div className="wizard-top">
            <span className="eyebrow">
              Step {step + 1}/7 · {STEPS[step]}
            </span>
            <span className="wizard-count">{Math.round(((step + 1) / 7) * 100)}%</span>
          </div>
          <div className="wizard-progress" aria-hidden="true">
            <i style={{ width: `${((step + 1) / 7) * 100}%` }} />
          </div>

          <div className="wizard-body" key={step}>
            {step === 0 && (
              <section>
                <h3 className="block-h">
                  <span className="n">01</span>Topik / naskah
                </h3>
                <div className="field">
                  <label className="label" htmlFor="topic">
                    Topik / naskah <small>{f.topic.length}/4000</small>
                  </label>
                  <textarea
                    id="topic"
                    className="textarea"
                    maxLength={4000}
                    value={f.topic}
                    onChange={(e) => set("topic", e.target.value)}
                    placeholder="Contoh: Fakta unik tentang kopi, gaya santai, 45 detik…"
                    style={{ minHeight: 180 }}
                    autoFocus
                  />
                </div>
              </section>
            )}

            {step === 1 && (
              <section>
                <h3 className="block-h">
                  <span className="n">02</span>Pilih rasio
                </h3>
                <div className="field">
                  <div className="ratios">
                    {RATIOS.map((r) => (
                      <button type="button" key={r.k} className={f.ratio === r.k ? "on" : ""} onClick={() => set("ratio", r.k)}>
                        <i style={{ width: r.w }} />
                        {r.k}
                        <small>{r.l}</small>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {step === 2 && (
              <section>
                <h3 className="block-h">
                  <span className="n">03</span>Pilih template
                </h3>
                <div className="field">
                  {TEMPLATES.map((t) => (
                    <label key={t.k} className={`choice ${f.template === t.k ? "on" : ""}`}>
                      <input type="radio" name="template" checked={f.template === t.k} onChange={() => set("template", t.k)} />
                      <span className="radio" />
                      <span>
                        <b>{t.t}</b>
                        {t.badge && <span className="mini-badge">andalan</span>}
                        <span className="d">{t.d}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {f.template === "sendiri" && (
                  <div className="field">
                    <label className="label" htmlFor="td">
                      Deskripsi template sendiri
                    </label>
                    <textarea
                      id="td"
                      className="textarea"
                      maxLength={2000}
                      value={f.templateDesc}
                      onChange={(e) => set("templateDesc", e.target.value)}
                      placeholder="Contoh: latar gelap, teks besar kuning, potongan cepat tiap 2 detik…"
                    />
                  </div>
                )}
              </section>
            )}

            {step === 3 && (
              <section>
                <h3 className="block-h">
                  <span className="n">04</span>Branding
                </h3>
                <div className="grid2 field">
                  <div>
                    <label className="label" htmlFor="bn">
                      Nama kanal / brand <small>opsional</small>
                    </label>
                    <input
                      id="bn"
                      className="input"
                      maxLength={80}
                      value={f.brandName}
                      onChange={(e) => set("brandName", e.target.value)}
                      placeholder="Contoh: Fakta Menarik"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="bh">
                      Handle YouTube <small>opsional</small>
                    </label>
                    <input
                      id="bh"
                      className="input"
                      maxLength={40}
                      value={f.brandHandle}
                      onChange={(e) => set("brandHandle", e.target.value)}
                      placeholder="@faktamenarik"
                    />
                  </div>
                </div>
                <p className="hint">Boleh dilewati. Kosongkan brand bila video tanpa nama kanal, pojok layar akan bersih.</p>
              </section>
            )}

            {step === 4 && (
              <section>
                <h3 className="block-h">
                  <span className="n">05</span>Voice-over
                </h3>
                {(
                  [
                    ["upload", `VO sendiri (total ${VIDEO_COST} kredit)`, "Upload file audio di bawah."],
                    ["tts", `TTS server (total ${VIDEO_COST + TTS_COST} kredit)`, "Voice-over dibuat otomatis dari naskahmu."],
                  ] as [VoType, string, string][]
                ).map(([k, t, d]) => (
                  <label key={k} className={`choice ${f.voType === k ? "on" : ""}`}>
                    <input type="radio" name="vo" checked={f.voType === k} onChange={() => set("voType", k)} />
                    <span className="radio" />
                    <span>
                      <b>{t}</b>
                      <span className="d">{d}</span>
                    </span>
                  </label>
                ))}
                {f.voType === "tts" && (
                  <>
                    <div className="field">
                      <div className="label">Sumber naskah narator</div>
                      {(
                        [
                          ["ai", "Dibuatkan", "Naskah ditulis dari topikmu dengan riset fakta, 135–150 kata."],
                          ["own", "Naskah sendiri", "Teks naratormu dipakai persis apa adanya, tanpa diubah."],
                        ] as ["ai" | "own", string, string][]
                      ).map(([k, t, d]) => (
                        <label key={k} className={`choice ${f.scriptSource === k ? "on" : ""}`}>
                          <input type="radio" name="script-source" checked={f.scriptSource === k} onChange={() => set("scriptSource", k)} />
                          <span className="radio" />
                          <span>
                            <b>{t}</b>
                            <span className="d">{d}</span>
                          </span>
                        </label>
                      ))}
                      {f.scriptSource === "own" && (
                        <div style={{ marginTop: 14 }}>
                          <label className="label" htmlFor="own-script">
                            Teks narator{" "}
                            <small>
                              {f.ownScript.trim() ? f.ownScript.trim().split(/\s+/).length : 0} / 135–150 kata · maks 2000 karakter
                            </small>
                          </label>
                          <textarea
                            id="own-script"
                            className="textarea"
                            rows={8}
                            maxLength={2000}
                            value={f.ownScript}
                            onChange={(e) => set("ownScript", e.target.value)}
                            placeholder="Tulis teks persis yang akan dibacakan suara TTS, 135–150 kata."
                          />
                          <p className="hint">
                            Teks ini dibacakan apa adanya tanpa riset dan tanpa ditulis ulang. Pastikan ejaan dan tanda bacanya sudah
                            seperti yang kamu mau dengar.
                          </p>
                        </div>
                      )}
                    </div>
                  <div className="field">
                    <label className="label" htmlFor="tts-voice">
                      Pilihan suara <small>bawaan Zephyr · tetap +{TTS_COST} kredit</small>
                    </label>
                    <select
                      id="tts-voice"
                      className="voice-select"
                      value={f.ttsVoice}
                      onChange={(e) => set("ttsVoice", e.target.value)}
                    >
                      {TTS_VOICES.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <p className="hint">Suara ini yang membacakan naskahmu. Bisa diganti lagi di langkah ini sebelum order dibuat.</p>
                  </div>
                  </>
                )}
                {f.voType === "upload" && (
                  <div className="field">
                    <div className="label">
                      File VO <small>mp3 / wav / m4a / ogg · maks 50 MB</small>
                    </div>
                    <div
                      className={`drop ${f.voFileName ? "has" : ""}`}
                      onClick={() => fileRef.current?.click()}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && fileRef.current?.click()}
                    >
                      <span className="ico">
                        <Icon d={f.voFileName ? ICONS.headphones : ICONS.upload} />
                      </span>
                      <div>
                        <b>{f.voFileName || "Pilih file audio"}</b>
                        <div className="hint" style={{ margin: 0 }}>
                          {f.voFileName ? "Klik untuk ganti file" : "Klik untuk memilih dari perangkatmu"}
                        </div>
                      </div>
                      <input
                        ref={fileRef}
                        type="file"
                        accept="audio/*,.mp3,.wav,.m4a,.ogg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 50 * 1024 * 1024) {
                              toast("File terlalu besar (maks 50 MB).", "error");
                              return;
                            }
                            setF((prev) => ({ ...prev, voFileName: file.name, voFile: file }));
                          }
                        }}
                      />
                    </div>
                  </div>
                )}
              </section>
            )}

            {step === 5 && (
              <section>
                <h3 className="block-h">
                  <span className="n">06</span>Catatan
                </h3>
                <div className="field">
                  <label className="label" htmlFor="notes">
                    Catatan tambahan <small>opsional</small>
                  </label>
                  <textarea
                    id="notes"
                    className="textarea"
                    maxLength={1000}
                    style={{ minHeight: 140 }}
                    value={f.notes}
                    onChange={(e) => set("notes", e.target.value)}
                    placeholder="Ada permintaan khusus? Tulis di sini, atau lewati saja."
                  />
                </div>
              </section>
            )}

            {step === 6 && (
              <section>
                <h3 className="block-h">
                  <span className="n">07</span>Invoice
                </h3>
                <p className="hint" style={{ marginTop: 0 }}>
                  Cek lagi pilihanmu. Klik baris mana pun untuk mengubahnya, lalu kembali ke invoice ini.
                </p>
                <div className="invoice-rows">
                  <button type="button" className="invoice-row" onClick={() => editStep(0)}>
                    <span>Topik / naskah</span>
                    <b>{topicSummary || "Belum diisi"}</b>
                  </button>
                  <button type="button" className="invoice-row" onClick={() => editStep(1)}>
                    <span>Rasio</span>
                    <b>{f.ratio}</b>
                  </button>
                  <button type="button" className="invoice-row" onClick={() => editStep(2)}>
                    <span>Template</span>
                    <b>{TEMPLATE_LABEL[f.template]}</b>
                  </button>
                  <button type="button" className="invoice-row" onClick={() => editStep(3)}>
                    <span>Branding</span>
                    <b>{brandSummary}</b>
                  </button>
                  <button type="button" className="invoice-row" onClick={() => editStep(4)}>
                    <span>Voice-over</span>
                    <b>
                      {f.voType === "tts"
                        ? `TTS server · suara ${f.ttsVoice} · ${f.scriptSource === "own" ? "naskah sendiri" : "naskah dibuatkan"}`
                        : `VO sendiri${f.voFileName ? ` · ${f.voFileName}` : ""}`}
                    </b>
                    {f.voType === "tts" && f.scriptSource === "own" && f.ownScript.trim() && (
                      <span className="d">
                        “{f.ownScript.trim().slice(0, 90)}
                        {f.ownScript.trim().length > 90 ? "…" : ""}” · {f.ownScript.trim().split(/\s+/).length} kata
                      </span>
                    )}
                  </button>
                  <button type="button" className="invoice-row" onClick={() => editStep(5)}>
                    <span>Catatan</span>
                    <b>{f.notes.trim() || "Tidak ada"}</b>
                  </button>
                </div>
                <div className="invoice-cost">
                  <div className="sum-row">
                    <span>Generate video</span>
                    <b>{VIDEO_COST} kredit</b>
                  </div>
                  {f.voType === "tts" && (
                    <div className="sum-row">
                      <span>TTS server</span>
                      <b>+{TTS_COST} kredit</b>
                    </div>
                  )}
                  <div className="sum-row">
                    <span>Biaya order</span>
                    <b>{cost} kredit</b>
                  </div>
                  <div className="sum-row">
                    <span>Saldo sekarang</span>
                    <b>{user.credits} kredit</b>
                  </div>
                  <div className="sum-row total">
                    <span>Sisa setelah order</span>
                    <span style={{ color: after < 0 ? "var(--mute)" : undefined, textDecoration: after < 0 ? "line-through" : undefined }}>
                      {after}
                    </span>
                  </div>
                </div>
                <div className="note">
                  <Icon d={ICONS.clock} size={18} />
                  <span>
                    Order aktif: {active}/{MAX_ACTIVE}. Diproses otomatis sesuai urutan antrean.
                  </span>
                </div>
                <p className="muted" style={{ fontSize: 13 }}>
                  Dengan membuat order, kamu menyetujui <Link to="/syarat">Syarat &amp; Ketentuan</Link>, termasuk masa simpan file hasil 30 hari.
                </p>
                {after < 0 && <p className="err">Saldo kredit tidak cukup untuk order ini.</p>}
              </section>
            )}
          </div>

          {err && <p className="err">{err}</p>}
          {serviceOn && !orderOpen && serviceSchedule && (
            <p className="sched-note" role="status">
              Di luar jam layanan (sekarang {serviceSchedule.nowWib} WIB). Tombol Buat order aktif lagi pukul {serviceSchedule.next.startLabel} WIB
              {serviceSchedule.next.tomorrow ? " besok" : " hari ini"}; isian form ini tetap tersimpan selama halaman terbuka.
            </p>
          )}

          <div className="wizard-nav">
            {step > 0 ? (
              <button type="button" className="btn btn-ghost btn-noico wizard-btn" onClick={goBack} disabled={busy}>
                Kembali
              </button>
            ) : (
              <span className="wizard-nav-spacer" aria-hidden="true" />
            )}
            {step < 6 ? (
              <button key="wizard-next" type="button" className="btn btn-noico wizard-btn" onClick={goNext}>
                <Go icon={false}>{returnToInvoice ? "Kembali ke invoice" : step === 5 ? "Lihat invoice" : "Lanjut"}</Go>
              </button>
            ) : (
              <button key="wizard-submit" type="button" className="btn btn-noico wizard-btn" onClick={createOrderNow} disabled={after < 0 || busy || !orderOpen}>
                <Go icon={false}>{busy ? "Mengirim…" : "Buat order"}</Go>
              </button>
            )}
          </div>
        </div>
      </form>
    </Page>
  );
}
