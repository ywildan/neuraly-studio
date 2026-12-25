import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, scrollToId } from "../lib/router";
import { MAX_ACTIVE, START_CREDITS, STATUS_CLASS, STATUS_LABEL, TTS_COST, VIDEO_COST, useStore } from "../lib/store";
import type { Status } from "../lib/store";
import { Go, Reveal } from "../components/ui";
import { PhoneMock, SCENES } from "../components/PhoneMock";

/* ───────── hero ───────── */
function Hero() {
  const { user, serviceOn } = useStore();
  return (
    <section className="hero">
      {!serviceOn && (
        <div className="wrap" style={{ paddingTop: 18 }}>
          <div className="service-banner" role="status"><b>Layanan sedang tutup sementara.</b> Order baru belum bisa dibuat; order yang sudah berjalan tetap diproses dan hasil yang selesai tetap bisa diunduh.</div>
        </div>
      )}
      <div className="wrap hero-inner">
        <div>
          <h1 className="display">
            Ide jadi video. Kamu <em>santai.</em>
          </h1>
          <p className="lead" style={{ marginTop: 28 }}>
            Kirim topik atau naskah, pilih template dan rasio, lalu pilih suaranya: voice-over sendiri total {VIDEO_COST} kredit, atau TTS
            server total {VIDEO_COST + TTS_COST} kredit. Video yang selesai bisa diunduh sebagai MP4 dari dashboard.
          </p>
          <div className="hero-cta" style={{ marginTop: 36 }}>
            <Link className="btn btn-lg btn-noico" to={user ? "/order/new" : "/login"}>
              <Go icon={false}>{user ? "Buat order" : `Daftar & dapat ${START_CREDITS} kredit`}</Go>
            </Link>
            <button className="btn btn-lg btn-ghost btn-noico" onClick={() => scrollToId("template")}>
              Lihat template
            </button>
          </div>
        </div>

        <figure className="hero-phone">
          <PhoneMock />
          <figcaption>Contoh tampilan template Ink &amp; Azure</figcaption>
        </figure>
      </div>
    </section>
  );
}

function Head({ kicker, children, lead }: { kicker: string; children: ReactNode; lead?: ReactNode }) {
  return (
    <Reveal className="sec-head">
      <div className="sec-kicker">{kicker}</div>
      <div>
        <h2 className="h2">{children}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </Reveal>
  );
}

/* ───────── antrean publik ───────── */
interface PublicQueueOrder {
  id: string;
  status: Status;
  position: number | null;
  ratio: string;
  voType: "upload" | "tts";
  createdAt: number;
}
interface PublicQueueData {
  serviceOn?: boolean;
  counts: { menunggu: number; diproses: number; selesai: number };
  orders: PublicQueueOrder[];
  updatedAt: number;
  requiresLogin?: boolean;
}
function PublicQueue() {
  const [data, setData] = useState<PublicQueueData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch("/api/queue/public", { credentials: "same-origin" });
        if (!res.ok) throw new Error("queue");
        const json = (await res.json()) as PublicQueueData;
        if (alive) {
          setData(json);
          setFailed(false);
        }
      } catch {
        if (alive) setFailed(true);
      }
    };
    load();
    const t = setInterval(load, 10000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);
  const fmt = (ts: number) =>
    new Date(ts).toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) + " WIB";
  return (
    <section className="section tight" id="antrean">
      <div className="wrap">
        <Head
          kicker="Antrean"
          lead="Angka antreannya tampil untuk semua. Daftar ordernya tampil setelah masuk, itu pun hanya ID, status, posisi, rasio, dan tipe suara. Topik, nama pemilik, brand, catatan, dan hasil video tidak ditampilkan."
        >
          Status order yang sedang berjalan
        </Head>
        <div className="public-queue">
          <div style={{ marginBottom: 14 }}>
            {data?.serviceOn === false ? <span className="service-badge off"><i />Layanan OFF · order baru ditutup, order berjalan tetap diproses</span> : <span className="service-badge on"><i />Layanan ON · menerima order baru</span>}
          </div>
          <div className="queue-summary" aria-label="Ringkasan antrean">
            <div><b>{data?.counts.menunggu ?? "…"}</b><span>Menunggu</span></div>
            <div><b>{data?.counts.diproses ?? "…"}</b><span>Sedang diproses</span></div>
            <div><b>{data?.counts.selesai ?? "…"}</b><span>Selesai</span></div>
            <div className="queue-updated">Diperbarui tiap 10 detik</div>
          </div>
          {data?.requiresLogin ? (
            <div className="queue-empty">
              <p>Daftar antrean hanya tampil untuk pengguna yang sudah masuk.</p>
              <p style={{ marginTop: 16 }}>
                <Link className="btn btn-noico queue-login-btn" to="/login">Masuk / daftar</Link>
              </p>
            </div>
          ) : failed && !data ? (
            <p className="queue-empty">Antrean belum bisa dimuat. Coba lagi sebentar.</p>
          ) : data && data.orders.length === 0 ? (
            <p className="queue-empty">Antrean sedang kosong. Order berikutnya bisa langsung masuk.</p>
          ) : (
            <div className="queue-list">
              {(data?.orders || []).map((o) => (
                <article className="queue-row" key={o.id}>
                  <div>
                    <b>{o.id}</b>
                    <span>{o.position ? `Posisi ${o.position}` : "Sedang diproses"} · masuk {fmt(o.createdAt)}</span>
                  </div>
                  <div className="queue-meta">
                    <span>{o.ratio}</span>
                    <span>{o.voType === "tts" ? "TTS server" : "VO sendiri"}</span>
                    <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                  </div>
                </article>
              ))}
              {!data && <p className="queue-empty">Memuat antrean…</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────── template ───────── */
function Template() {
  const [i, setI] = useState(0);
  return (
    <section className="section tight" id="template">
      <div className="wrap">
        <Head kicker="Template andalan">Ink &amp; Azure</Head>
        <Reveal className="tpl">
          <div style={{ position: "relative" }}>
            <div className="tags">
              <span className="tag solid">Template andalan</span>
              <span className="tag">Motion 2D</span>
            </div>
            <p className="lead" style={{ marginTop: 16 }}>
              Gaya halaman utama ini: ink navy, putih, dan gradasi biru. Kartu putih bergerak mengikuti narasi, headline serif besar jadi
              fokus tiap scene, dan tidak ada subtitle penuh atau progress bar di video.
            </p>
            <ul className="specs">
              <li>
                <small>Format</small>9:16 · 1080×1920
              </li>
              <li>
                <small>Frame rate</small>60 FPS
              </li>
              <li>
                <small>Durasi</small>50 sampai 65 detik
              </li>
              <li>
                <small>Palet</small>Ink · Putih · Biru
              </li>
            </ul>
            <ul className="scene-list">
              {SCENES.map((s, k) => (
                <li key={s.name}>
                  <button className={k === i ? "on" : ""} onClick={() => setI(k)} onMouseEnter={() => setI(k)}>
                    <span className="n">{k + 1}</span>
                    <span>
                      <b>{s.name}</b>
                      <small>{s.sub}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <figure className="tpl-phone">
            <PhoneMock active={i} onChange={setI} />
            <figcaption>Contoh tampilan template Ink &amp; Azure. Klik daftar scene untuk melihat urutannya.</figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}


/* ───────── contoh hasil ───────── */
const RESULT_SLIDES = [
  {
    template: "Ink & Azure",
    duration: "58 detik",
    src: "/assets/ink-azure-preview.mp4",
    poster: "/assets/ink-azure-poster.jpg",
    lead: "Video hasil order sungguhan dengan template Ink & Azure, bukan mockup. Tekan play untuk melihat gerak kartunya dan mendengar voice-over-nya.",
  },
  {
    template: "Creative Suite Reimagined",
    duration: "68 detik",
    src: "/assets/creative-suite-preview.mp4",
    poster: "/assets/creative-suite-poster.jpg",
    lead: "Video hasil order sungguhan dengan template Creative Suite Reimagined: editorial berani, warm canvas, coral, cobalt, dan acid lime. Tekan play untuk melihatnya bergerak.",
  },
];

function ResultPreview() {
  const [idx, setIdx] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const touchX = useRef<number | null>(null);
  const slide = RESULT_SLIDES[idx];

  const go = (n: number) => {
    videoRefs.current[idx]?.pause();
    setIdx(((n % RESULT_SLIDES.length) + RESULT_SLIDES.length) % RESULT_SLIDES.length);
  };

  return (
    <section className="section tight" id="contoh-hasil">
      <div className="wrap">
        <Head kicker="Hasil nyata">Contoh hasil template</Head>
        <Reveal className="result-preview">
          <div>
            <div className="tags">
              <span className="tag solid">{slide.template}</span>
              <span className="tag">9:16 · {slide.duration}</span>
            </div>
            <p className="lead" style={{ marginTop: 16 }}>
              {slide.lead}
            </p>
            <ul className="specs">
              <li>
                <small>Template</small>
                {slide.template}
              </li>
              <li>
                <small>Rasio</small>9:16 · 1080×1920
              </li>
              <li>
                <small>Durasi</small>
                {slide.duration}
              </li>
              <li>
                <small>Hasil order</small>MP4 siap unduh
              </li>
            </ul>
          </div>
          <figure
            className="result-phone"
            onTouchStart={(e) => {
              touchX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (Math.abs(dx) > 48) go(idx + (dx < 0 ? 1 : -1));
            }}
          >
            {RESULT_SLIDES.map((s, i) => (
              <video
                key={s.src}
                ref={(el) => {
                  videoRefs.current[i] = el;
                }}
                src={s.src}
                poster={s.poster}
                controls={i === idx}
                preload="metadata"
                playsInline
                hidden={i !== idx}
                aria-label={`Contoh hasil template ${s.template}`}
              />
            ))}
            <div className="result-nav">
              <button type="button" aria-label="Contoh sebelumnya" onClick={() => go(idx - 1)}>
                ←
              </button>
              <span className="result-dots">
                {RESULT_SLIDES.map((s, i) => (
                  <button
                    key={s.src}
                    type="button"
                    aria-label={`Lihat contoh ${s.template}`}
                    aria-current={i === idx}
                    className={i === idx ? "on" : ""}
                    onClick={() => go(i)}
                  />
                ))}
              </span>
              <button type="button" aria-label="Contoh berikutnya" onClick={() => go(idx + 1)}>
                →
              </button>
            </div>
            <figcaption>
              Hasil nyata template {slide.template}. Preview diperkecil, file hasil order tetap 1080×1920.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── fitur ───────── */
function Features() {
  const items: [string, ReactNode][] = [
    ["Tiga rasio", "9:16 untuk Shorts, Reels, dan TikTok; 16:9 untuk YouTube; 1:1 untuk feed. Rasio dipilih saat order."],
    [
      "Dua pilihan suara",
      <>
        Upload voice-over sendiri, total {VIDEO_COST} kredit. Atau naskah dibacakan TTS server, total {VIDEO_COST + TTS_COST} kredit.
      </>,
    ],
    ["Posisi antrean terlihat", "Status Menunggu, Sedang diproses, dan Selesai tampil di dashboard beserta posisi antrean ordermu."],
    ["Unduh MP4 dari dashboard", "Hasil akhir berupa file MP4 60 FPS, durasi 50–65 detik mengikuti voice-over."],
    ["Branding opsional", "Isi nama kanal dan handle bila mau tampil di video. Dikosongkan, pojok layar bersih dan tidak ada nama kanal apa pun."],
  ];
  return (
    <section className="section tight">
      <div className="wrap">
        <Head kicker="Fitur">Yang didapat tiap order</Head>
        <dl className="feature-list">
          {items.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ───────── harga ───────── */
function Pricing() {
  return (
    <section className="section tight" id="harga">
      <div className="wrap">
        <Head
          kicker="Harga kredit"
          lead={`Harga dihitung per video. Akun baru dapat ${START_CREDITS} kredit, cukup untuk 1 video TTS server atau ${Math.floor(START_CREDITS / VIDEO_COST)} video VO sendiri.`}
        >
          Harga per video
        </Head>
        <Reveal className="prices">
          <div className="price">
            <h3 className="h3">Order + VO sendiri</h3>
            <div className="amt">
              {VIDEO_COST}<small>kredit</small>
            </div>
            <p className="muted">Kamu upload file audio voice-over sendiri.</p>
            <ul>
              <li>Perlu file audio yang siap pakai</li>
              <li>Durasi video mengikuti voice-over</li>
              <li>Maks {MAX_ACTIVE} order aktif</li>
            </ul>
          </div>
          <div className="price best">
            <h3 className="h3">Order + TTS server</h3>
            <div className="amt">
              {VIDEO_COST + TTS_COST}
              <small>kredit</small>
            </div>
            <p className="muted">
              Video {VIDEO_COST} kredit + TTS {TTS_COST} kredit. Naskahmu dibacakan jadi voice-over.
            </p>
            <ul>
              <li>Tidak perlu rekam suara sendiri</li>
              <li>Cocok bila naskah sudah final</li>
              <li>Maks {MAX_ACTIVE} order aktif</li>
            </ul>
          </div>
          <div className="price">
            <h3 className="h3">Saldo awal</h3>
            <div className="amt">
              {START_CREDITS}
              <small>kredit</small>
            </div>
            <p className="muted">Masuk untuk akun baru setelah daftar.</p>
            <ul>
              <li>Cukup {Math.floor(START_CREDITS / VIDEO_COST)} video VO sendiri</li>
              <li>Atau 1 video TTS server</li>
              <li>Dipakai per order, bukan langganan</li>
            </ul>
          </div>
        </Reveal>
        <p className="muted" style={{ marginTop: 20 }}>
          Butuh kredit tambahan? <b>1 quantity = 10 kredit Rp10.000</b>, ambil 5 quantity (50 kredit) diskon jadi <b>Rp40.000</b>.{" "}
          <Link to="/beli-kredit">Beli kredit</Link>. Bila order gagal, kredit yang terpotong dikembalikan penuh.
        </p>
      </div>
    </section>
  );
}

/* ───────── faq ───────── */
const FAQ = [
  [
    "Videoku dibuat dari apa saja?",
    "Dari topik atau naskah yang kamu kirim, template dan rasio yang kamu pilih, dan suara yang kamu tentukan: file voice-over sendiri atau TTS server. Hasilnya MP4 yang bisa diunduh dari dashboard.",
  ],
  [
    "Bagaimana kalau saya tidak punya nama kanal?",
    "Kosongkan kolom brand saat order. Video dibuat tanpa nama kanal apa pun dan pojok layar bersih.",
  ],
  [
    "Berapa lama pengerjaan?",
    "Tergantung antrean yang sedang berjalan, jadi kami tidak menjanjikan jam tertentu. Posisi antrean dan status ordermu terlihat di dashboard: Menunggu, Sedang diproses, lalu Selesai.",
  ],
  [
    "Kalau order gagal, kreditku bagaimana?",
    `Seluruh kredit yang terpotong dikembalikan penuh: ${VIDEO_COST} kredit untuk VO sendiri, ${VIDEO_COST + TTS_COST} kredit untuk TTS server.`,
  ],
  [
    "Bisa pakai template sendiri?",
    "Bisa. Pilih “Template sendiri” saat order dan jelaskan gaya visualmu di kolom deskripsi: warna, tempo potongan, dan tipe tulisan yang kamu mau.",
  ],
];
function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section tight" id="faq">
      <div className="wrap">
        <Head kicker="FAQ">Pertanyaan umum</Head>
        <div className="faq-list">
          {FAQ.map(([q, a], i) => (
            <Reveal key={q} delay={i * 40} className={`faq-item ${open === i ? "open" : ""}`}>
              <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                <span>{q}</span>
                <span className="pm" />
              </button>
              <div className="faq-body">
                <div>
                  <p>{a}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── cta ───────── */
function Cta() {
  const { user } = useStore();
  return (
    <section className="section tight" style={{ paddingBottom: 96 }}>
      <div className="wrap">
        <Reveal className="cta">
          <div style={{ position: "relative" }}>
            <h2 className="h2" style={{ maxWidth: "18ch", fontSize: "clamp(2.2rem,4.6vw,3.6rem)" }}>
              Coba order pertamamu
            </h2>
            <p style={{ margin: "18px 0 30px", maxWidth: "46ch", fontSize: 17, opacity: 0.92 }}>
              Akun baru dapat {START_CREDITS} kredit. Satu video {VIDEO_COST} kredit dengan voice-over sendiri, atau {VIDEO_COST + TTS_COST}{" "}
              kredit dengan TTS server.
            </p>
            <Link className="btn btn-lg btn-white btn-noico" to={user ? "/order/new" : "/login"}>
              <Go icon={false}>{user ? "Buat order" : "Daftar dan mulai"}</Go>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <>
      <Hero />
      <PublicQueue />
      <Template />
      <ResultPreview />
      <Features />
      <Pricing />
      <Faq />
      <Cta />
    </>
  );
}
