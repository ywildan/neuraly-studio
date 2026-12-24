import { useEffect, useState } from "react";
import { Icon } from "./ui";

export const SCENES = [
  { name: "Hook", sub: "Satu kalimat yang menahan jempol" },
  { name: "Penjelasan inti", sub: "Kartu bergerak mengikuti narasi" },
  { name: "Detail / spek / batas", sub: "Angka dan batas yang jelas" },
  { name: "Syarat & risiko jujur", sub: "Tanpa janji berlebihan" },
  { name: "Penutup CTA subscribe", sub: "Ajakan subscribe yang bersih" },
];

function SceneBody({ i, brand }: { i: number; brand: string }) {
  switch (i) {
    case 0:
      return (
        <>
          <div className="sc-tag">Fakta 01</div>
          <div className="sc-title" style={{ fontSize: 46 }}>
            Kenapa kopi bikin <em>melek?</em>
          </div>
          <div style={{ marginTop: "auto" }}>
            <div className="sc-card" style={{ ["--d" as string]: ".5s" }}>
              <i />
              Jawabannya bukan kafein saja.
            </div>
          </div>
        </>
      );
    case 1:
      return (
        <>
          <div className="sc-tag">Cara kerja</div>
          <div className="sc-title sm">
            Adenosin <em>diblokir.</em>
          </div>
          <div style={{ display: "grid", gap: 9, marginTop: 18 }}>
            <div className="sc-card" style={{ ["--d" as string]: ".15s" }}>
              <i />
              Otak menumpuk adenosin
            </div>
            <div className="sc-card alt" style={{ ["--d" as string]: ".3s" }}>
              <i />
              Kafein menempati reseptor
            </div>
            <div className="sc-card" style={{ ["--d" as string]: ".45s" }}>
              <i />
              Sinyal kantuk tertahan
            </div>
          </div>
          <div className="sc-bars">
            {[40, 62, 48, 80, 58, 92, 70].map((h, k) => (
              <span key={k} style={{ height: `${h}%`, ["--i" as string]: k }} />
            ))}
          </div>
        </>
      );
    case 2:
      return (
        <>
          <div className="sc-tag">Spek singkat</div>
          <div className="sc-title sm">
            Angka yang <em>perlu tahu.</em>
          </div>
          <div className="sc-tiles">
            {[
              ["95", "mg / cangkir"],
              ["240", "ml seduhan"],
              ["±4", "jam efek"],
              ["400", "mg batas harian"],
            ].map(([b, s], k) => (
              <div className="sc-tile" key={s} style={{ ["--d" as string]: `${0.15 + k * 0.12}s` }}>
                <b>{b}</b>
                <span>{s}</span>
              </div>
            ))}
          </div>
        </>
      );
    case 3:
      return (
        <>
          <div className="sc-tag">Jujur dulu</div>
          <div className="sc-title sm">
            Syarat &amp; <em>risiko.</em>
          </div>
          <ul className="sc-list">
            {["Maks 400 mg per hari", "Hindari jelang tidur", "Hamil? Konsultasi dulu", "Respons tiap orang beda"].map((t, k) => (
              <li key={t} style={{ ["--d" as string]: `${0.15 + k * 0.12}s` }}>
                {t}
              </li>
            ))}
          </ul>
        </>
      );
    default:
      return (
        <>
          <div className="sc-tag">Sampai jumpa</div>
          <div className="sc-title" style={{ fontSize: 44 }}>
            Suka? <em>Lanjut</em> bareng.
          </div>
          <div className="sc-sub">
            <span className="sc-pill">
              <Icon d="M8 5.5v13l11-6.5z" size={16} /> Subscribe
            </span>
            {brand && (
              <span className="mono" style={{ fontSize: 11, color: "var(--mute)" }}>
                {brand}
              </span>
            )}
          </div>
        </>
      );
  }
}

export function PhoneMock({
  active,
  onChange,
  brand = "",
}: {
  active?: number;
  onChange?: (i: number) => void;
  brand?: string;
}) {
  const [auto, setAuto] = useState(0);
  const controlled = active !== undefined;
  useEffect(() => {
    if (controlled) return;
    const t = setInterval(() => setAuto((x) => (x + 1) % SCENES.length), 3200);
    return () => clearInterval(t);
  }, [controlled]);
  const i = controlled ? active! : auto;
  const go = (k: number) => (controlled ? onChange?.(k) : setAuto(k));

  return (
    <div className="phone" style={{ marginBottom: 34 }}>
      <div className="phone-screen">
        <div className="phone-notch" />
        {brand && <span className="sc-brand">{brand}</span>}
        <div className="scene" key={i}>
          <SceneBody i={i} brand={brand} />
        </div>
      </div>
      <div className="dots-nav">
        {SCENES.map((s, k) => (
          <button key={s.name} className={k === i ? "on" : ""} onClick={() => go(k)} aria-label={`Scene ${k + 1}: ${s.name}`} />
        ))}
      </div>
    </div>
  );
}
