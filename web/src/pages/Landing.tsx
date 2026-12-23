import { useEffect, useState } from "react";
import { Link, scrollToId } from "../lib/router";
import { MAX_ACTIVE, START_CREDITS, TTS_COST, useStore } from "../lib/store";
import { Arrow, Counter, Marquee, Reveal, W } from "../components/ui";
import { PhoneMock, SCENES } from "../components/PhoneMock";

function Hero() {
  const { user } = useStore();
  return (
    <section className="hero">
      <div className="hero-bg" />
      <div className="blob b1" />
      <div className="blob b2" />
      <div className="container hero-grid">
        <div>
          <div className="hero-eyebrow">
            <span className="live-dot" /> Antrean dibuka · dikerjakan admin
          </div>
          <div className="hero-title">
            <span className="sticker">Tanpa edit sendiri</span>
            <h1 className="h-xl">
              <W i={0}>Ide</W> <W i={1}>jadi</W> <W i={2} cls="hl-lime">video.</W>
              <br />
              <W i={4}>Kamu</W> <W i={5}><span className="mark">santai.</span></W>
            </h1>
          </div>
          <p className="lead">
            Kirim topik atau naskah, pilih template dan rasio, pakai voice-over sendiri atau TTS dari server kami. Kami yang garap sampai
            siap upload — hasilnya muncul di dashboard-mu.
          </p>
          <div className="hero-cta">
            <Link className="btn btn-lg" to={user ? "/order/new" : "/register"}>
              {user ? "Buat order" : `Daftar & dapat ${START_CREDITS} kredit`} <Arrow />
            </Link>
            <button className="btn btn-lg btn-ghost" onClick={() => scrollToId("template")}>
              Lihat template
            </button>
          </div>
          <div className="hero-stats">
            <div>
              <b>
                <Counter to={START_CREDITS} />
              </b>
              <span>Kredit gratis</span>
            </div>
            <div>
              <b>
                <Counter to={60} />
              </b>
              <span>FPS render</span>
            </div>
            <div>
              <b>
                <Counter to={65} suffix="s" />
              </b>
              <span>Maks durasi</span>
            </div>
            <div>
              <b>0</b>
              <span>Edit manual</span>
            </div>
          </div>
        </div>
        <div style={{ position: "relative" }}>
          <PhoneMock />
          <div className="spin-badge" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs>
                <path id="circ" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
              </defs>
              <circle cx="60" cy="60" r="58" fill="#c6ff3d" stroke="#0b0b0d" strokeWidth="2" />
              <text fontFamily="Archivo Black" fontSize="11.6" fill="#0b0b0d" letterSpacing="1.6">
                <textPath href="#circ">TOPIK ✦ JADI ✦ VIDEO ✦ TOPIK ✦ JADI ✦ VIDEO ✦</textPath>
              </text>
            </svg>
            <div className="c">▶</div>
          </div>
        </div>
      </div>
      <div className="container" style={{ marginTop: 40 }}>
        <Marquee
          items={["Topik jadi video", "Voice-over sendiri atau TTS", "Bayar pakai kredit", "Unduh MP4", "Untuk kanal apa pun"]}
        />
        <Marquee alt items={["9:16 Shorts", "16:9 YouTube", "1:1 Feed", "60 FPS", "Motion design 2D", "Siap upload"]} />
      </div>
    </section>
  );
}

function Steps() {
  const steps = [
    {
      n: "1",
      ico: "✍️",
      t: "Tulis order",
      p: (
        <>
          Daftar dapat <b>{START_CREDITS} kredit</b>. Isi topik/naskah, pilih template dan rasio 9:16 / 16:9 / 1:1. Nama kanal boleh dikosongkan.
        </>
      ),
    },
    {
      n: "2",
      ico: "🎙️",
      t: "Pilih suara",
      p: <>Upload voice-over sendiri (0 kredit) atau TTS server. Order masuk antrean, maks {MAX_ACTIVE} order aktif.</>,
    },
    {
      n: "3",
      ico: "📥",
      t: "Unduh MP4",
      p: <>Admin mengerjakan videomu. Begitu status Selesai, tombol unduh muncul di dashboard.</>,
    },
  ];
  return (
    <section className="section" id="how">
      <div className="container">
        <Reveal className="section-head">
          <span className="kicker">Cara kerja</span>
          <h2 className="h-lg">
            Tiga langkah.
            <br />
            <span className="outline-text">Selesai.</span>
          </h2>
        </Reveal>
        <div className="steps">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 120} as="article" className="card step spot">
              <span className="num">{s.n}</span>
              <span className="ico">{s.ico}</span>
              <h3 className="h-md">{s.t}</h3>
              <p className="muted">{s.p}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const SCENE_ORDER = ["Hook", "Penjelasan inti", "Detail / spek / batas", "Syarat & risiko jujur", "Penutup CTA subscribe"];

function Template() {
  const [i, setI] = useState(0);
  return (
    <section className="section" id="template" style={{ paddingTop: 20 }}>
      <div className="container">
        <Reveal className="section-head">
          <span className="kicker">Template andalan</span>
          <h2 className="h-lg">
            Editorial.
            <br />
            <span className="hl-coral">Bukan slideshow.</span>
          </h2>
        </Reveal>
        <Reveal className="featured">
          <div>
            <div className="tags">
              <span className="tag">Andalan</span>
              <span className="tag">Universal</span>
              <span className="tag">2D motion</span>
            </div>
            <h3 className="h-lg" style={{ fontSize: "clamp(1.8rem,5vw,3rem)" }}>
              Creative Suite Reimagined
            </h3>
            <p className="muted" style={{ marginTop: 10, maxWidth: "46ch" }}>
              Bold Creative Editorial — template universal untuk kanal apa pun. Kartu visual bergerak mengikuti narasi. Headline
              display besar saja, tanpa subtitle penuh, tanpa progress bar.
            </p>
            <ul className="spec-list">
              <li>
                <b>Format</b>9:16 · 1080×1920
              </li>
              <li>
                <b>Frame rate</b>60 FPS
              </li>
              <li>
                <b>Durasi</b>50–65 detik
              </li>
              <li>
                <b>Palet</b>Ink · Coral · Cobalt · Lime
              </li>
            </ul>
            <ul className="scene-list">
              {SCENE_ORDER.map((s, k) => (
                <li key={s}>
                  <button className={k === i ? "on" : ""} onClick={() => setI(k)} onMouseEnter={() => setI(k)}>
                    <span className="n">{k + 1}</span>
                    <span>
                      {s}
                      <small>{SCENES[k].sub}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <PhoneMock active={i} onChange={setI} brand="Info Seduh · @infoseduh" stickers={false} />
        </Reveal>
      </div>
    </section>
  );
}

function Typing() {
  const words = ["@namakanal", "Fakta Menarik", "@faktamenarik", "tanpa brand"];
  const [w, setW] = useState(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    const full = words[w];
    const t = setTimeout(
      () => {
        if (n < full.length) setN(n + 1);
        else {
          setTimeout(() => {
            setN(0);
            setW((w + 1) % words.length);
          }, 1300);
        }
      },
      n < full.length ? 90 : 0,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, w]);
  return <div className="typing">{words[w].slice(0, n)}</div>;
}

function Bento() {
  const [r, setR] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setR((x) => (x + 1) % 3), 1800);
    return () => clearInterval(t);
  }, []);
  const ratios = [
    { l: "9:16", w: 46, h: 82 },
    { l: "16:9", w: 96, h: 54 },
    { l: "1:1", w: 66, h: 66 },
  ];
  return (
    <section className="section" style={{ paddingTop: 20 }}>
      <div className="container">
        <Reveal className="section-head">
          <span className="kicker">Kenapa Neuraly</span>
          <h2 className="h-lg">
            Dibuat untuk
            <br />
            <span className="hl-lime">kreator sibuk.</span>
          </h2>
        </Reveal>
        <div className="bento">
          <Reveal className="card cobalt a spot">
            <div>
              <h3 className="h-md">Rasio apa pun</h3>
              <p style={{ opacity: 0.85, maxWidth: "40ch" }}>Shorts, Reels, TikTok, YouTube, atau feed — pilih sekali, hasil langsung pas.</p>
            </div>
            <div className="ratio-preview">
              {ratios.map((x, k) => (
                <div key={x.l} className={k === r ? "on" : ""} style={{ width: x.w, height: x.h }}>
                  {x.l}
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={100} className="card canvas b spot">
            <div>
              <h3 className="h-md">VO sendiri / TTS</h3>
              <p className="muted">Upload audio-mu atau minta TTS.</p>
            </div>
            <div className="wave">
              {Array.from({ length: 22 }).map((_, k) => (
                <span key={k} style={{ ["--i" as string]: k }} />
              ))}
            </div>
          </Reveal>
          <Reveal className="card c spot">
            <div>
              <h3 className="h-md">Antrean transparan</h3>
              <p className="muted">Posisi order tampil real-time di dashboard.</p>
            </div>
            <div className="q-list">
              <div>
                <span>NS-1001</span>
                <span className="badge processing plain">proses</span>
              </div>
              <div>
                <span>NS-1002</span>
                <span className="badge queue plain">antre #1</span>
              </div>
              <div>
                <span>NS-1003</span>
                <span className="badge queue plain">antre #2</span>
              </div>
            </div>
          </Reveal>
          <Reveal delay={100} className="card limec d spot">
            <div>
              <h3 className="h-md">Siap upload</h3>
              <p className="muted">Hasil akhir MP4 — unduh dari dashboard.</p>
            </div>
            <div className="big-stat" style={{ color: "var(--ink)", fontSize: "4.4rem" }}>
              MP4<span style={{ color: "var(--coral)" }}>.</span>
            </div>
          </Reveal>
          <Reveal delay={200} className="card e spot">
            <div>
              <h3 className="h-md">Branding fleksibel</h3>
              <p className="muted">Nama kanal &amp; handle opsional. Kosong = pojok bersih.</p>
            </div>
            <Typing />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section className="section" id="harga" style={{ paddingTop: 20 }}>
      <div className="container">
        <Reveal className="section-head">
          <span className="kicker">Harga kredit</span>
          <h2 className="h-lg">
            Bayar pakai
            <br />
            kredit.
          </h2>
        </Reveal>
        <div className="price-grid">
          <Reveal className="card price spot">
            <h3 className="h-sm">Order + VO sendiri</h3>
            <div className="amount">
              0<small>kredit</small>
            </div>
            <p className="muted">Upload file audio voice-over milikmu.</p>
            <ul>
              <li>Semua template</li>
              <li>Semua rasio</li>
            </ul>
          </Reveal>
          <Reveal delay={120} className="card price best spot">
            <span className="sticker">Populer</span>
            <h3 className="h-sm">Order + TTS server</h3>
            <div className="amount hl-lime">
              {TTS_COST}
              <small>kredit</small>
            </div>
            <p className="muted">Voice-over dibuatkan dari naskahmu. Gagal = kredit kembali.</p>
            <ul>
              <li>Tanpa rekam suara</li>
              <li>Refund otomatis bila gagal</li>
            </ul>
          </Reveal>
          <Reveal delay={240} className="card price spot">
            <h3 className="h-sm">Saldo awal</h3>
            <div className="amount">
              {START_CREDITS}
              <small>kredit</small>
            </div>
            <p className="muted">Gratis untuk akun baru.</p>
            <ul>
              <li>Tanpa kartu kredit</li>
              <li>Maks {MAX_ACTIVE} order aktif</li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  ["Apakah videonya dibuat otomatis oleh AI?", "Order dikerjakan admin lewat paket master prompt. Status & hasil tampil otomatis di dashboard-mu begitu selesai."],
  ["Bagaimana kalau saya tidak punya nama kanal?", "Kosongkan kolom brand. Video akan dibuat tanpa nama kanal apa pun — pojok layar bersih dan CTA subscribe generik."],
  ["Berapa lama pengerjaan?", "Tergantung antrean. Posisi antreanmu terlihat di dashboard, dan status berubah otomatis dari Menunggu → Diproses → Selesai."],
  ["Kalau order gagal, kreditku bagaimana?", "Order TTS yang gagal otomatis dikembalikan 3 kredit. Order dengan VO sendiri memang tidak memakai kredit."],
  ["Bisa pakai template sendiri?", "Bisa. Pilih “Template sendiri” dan jelaskan gaya visualmu — warna, tempo potongan, tipe tulisan — di kolom deskripsi."],
];

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section" style={{ paddingTop: 20 }}>
      <div className="container">
        <Reveal className="section-head">
          <span className="kicker">FAQ</span>
          <h2 className="h-lg">Masih ragu?</h2>
        </Reveal>
        <div className="faq">
          {FAQ.map(([q, a], i) => (
            <Reveal key={q} delay={i * 70} className={`faq-item ${open === i ? "open" : ""}`}>
              <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                {q}
                <span className="pm">+</span>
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

function Cta() {
  const { user } = useStore();
  return (
    <section className="section" style={{ paddingTop: 20 }}>
      <div className="container">
        <Reveal className="cta-band">
          <span className="sticker cobalt">Gratis {START_CREDITS} kredit</span>
          <h2 className="h-lg" style={{ maxWidth: "12ch" }}>
            Video pertamamu, hari ini.
          </h2>
          <p style={{ margin: "18px 0 28px", maxWidth: "40ch", fontWeight: 500 }}>
            Tidak perlu aplikasi edit. Tulis topiknya, kami yang urus sisanya.
          </p>
          <Link className="btn btn-lg btn-ink" to={user ? "/order/new" : "/register"}>
            {user ? "Buat order" : "Mulai sekarang"} <Arrow />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <>
      <Hero />
      <Steps />
      <Template />
      <Bento />
      <Pricing />
      <Faq />
      <Cta />
    </>
  );
}
