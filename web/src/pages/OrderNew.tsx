import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { navigate } from "../lib/router";
import { MAX_ACTIVE, TTS_COST, VIDEO_COST, useStore } from "../lib/store";
import type { NewOrderInput, TemplateKey, VoType } from "../lib/store";
import { useToast } from "../lib/toast";
import { Go, ICONS, Icon } from "../components/ui";
import { Page } from "../components/Layout";

const TEMPLATES: { k: TemplateKey; t: string; d: string; badge?: boolean }[] = [
  {
    k: "ink-azure",
    t: "Ink & Azure",
    d: "Template editorial sesuai gaya halaman utama Neuraly Studio, nama kanal di video mengikuti kolom branding di bawah. Shorts 9:16 1080×1920 60FPS, 50 sampai 65 detik mengikuti VO, motion-design editorial 2D dengan kartu putih bersih bergerak mengikuti narasi (bukan slideshow/3D), palet ink navy, putih, dan gradasi biru, headline serif display besar aksen italic biru tanpa subtitle penuh & tanpa progress bar, 5 scene: hook → penjelasan inti → detail/spek/batas → syarat & risiko jujur → CTA subscribe.",
    badge: true,
  },
  {
    k: "andalan",
    t: "Creative Suite Reimagined: Bold Creative Editorial",
    d: "Template editorial universal untuk kanal apa pun, nama kanal di video mengikuti kolom branding di bawah. Shorts 9:16 1080×1920 60FPS, 50 sampai 65 detik mengikuti VO, motion-design editorial 2D (mockup/kartu dummy bergerak mengikuti narasi, bukan slideshow/3D), palet ink black, deep charcoal, warm canvas, vivid coral, cobalt blue, dan acid lime, headline display besar tanpa subtitle penuh & tanpa progress bar, 5 scene: hook → penjelasan inti → detail/spek/batas → syarat & risiko jujur → CTA subscribe.",
  },
  { k: "app", t: "Template dari app", d: "Pilihan template bawaan Neuraly Studio." },
  { k: "sendiri", t: "Template sendiri", d: "Jelaskan gaya visual yang kamu mau di kolom bawah." },
];

const RATIOS: { k: NewOrderInput["ratio"]; l: string; w: number }[] = [
  { k: "9:16", l: "Vertikal · Shorts / Reels / TikTok", w: 30 },
  { k: "16:9", l: "Horizontal · YouTube", w: 96 },
  { k: "1:1", l: "Persegi · Feed", w: 54 },
];

export default function OrderNew() {
  const { user, createOrder, activeCount } = useStore();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState<NewOrderInput>({
    topic: "",
    template: "ink-azure",
    templateDesc: "",
    brandName: "",
    brandHandle: "",
    ratio: "9:16",
    voType: "upload",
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

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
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

      <form className="form-layout" onSubmit={submit}>
        <div>
          {/* 1 */}
          <section className="block">
            <h3 className="block-h">
              <span className="n">01</span>Isi video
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
                style={{ minHeight: 160 }}
              />
            </div>
            <div className="field">
              <div className="label">Rasio</div>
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

          {/* 2 */}
          <section className="block">
            <h3 className="block-h">
              <span className="n">02</span>Template &amp; branding
            </h3>
            <div className="field">
              <div className="label">Template</div>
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
            <p className="hint">Kosongkan brand bila video tanpa nama kanal, pojok layar akan bersih.</p>
          </section>

          {/* 3 */}
          <section className="block" style={{ borderBottom: 0 }}>
            <h3 className="block-h">
              <span className="n">03</span>Voice-over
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
            <div className="field">
              <label className="label" htmlFor="notes">
                Catatan tambahan <small>opsional</small>
              </label>
              <textarea
                id="notes"
                className="textarea"
                maxLength={1000}
                style={{ minHeight: 90 }}
                value={f.notes}
                onChange={(e) => set("notes", e.target.value)}
              />
            </div>
          </section>
        </div>

        <aside className="sticky">
          <div className="receipt">
            <span className="eyebrow">Ringkasan</span>
            <h3 className="h3" style={{ margin: "12px 0 14px" }}>
              Struk order
            </h3>
            <div className="sum-row">
              <span>Saldo sekarang</span>
              <b>{user.credits} kredit</b>
            </div>
            <div className="sum-row">
              <span>Rasio</span>
              <b>{f.ratio}</b>
            </div>
            <div className="sum-row">
              <span>Voice-over</span>
              <b>{f.voType === "tts" ? "TTS server" : "VO sendiri"}</b>
            </div>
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
            <div className="sum-row total">
              <span>Sisa saldo</span>
              <span style={{ color: after < 0 ? "var(--mute)" : undefined, textDecoration: after < 0 ? "line-through" : undefined }}>{after}</span>
            </div>
            <div className="note">
              <Icon d={ICONS.clock} size={18} />
              <span>
                Order aktif: {active}/{MAX_ACTIVE}. Diproses otomatis sesuai urutan antrean.
              </span>
            </div>
            {after < 0 && <p className="err">Saldo kredit tidak cukup untuk order ini.</p>}
            {err && <p className="err">{err}</p>}
            <button className="btn btn-lg btn-block btn-halo" type="submit" disabled={after < 0 || busy} style={{ marginTop: 18 }}>
              <Go>{busy ? "Mengirim…" : "Submit ke antrean"}</Go>
            </button>
          </div>
        </aside>
      </form>
    </Page>
  );
}
