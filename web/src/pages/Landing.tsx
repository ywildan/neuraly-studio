import { useEffect, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { Link, scrollToId } from "../lib/router";
import { MAX_ACTIVE, START_CREDITS, STATUS_CLASS, STATUS_LABEL, TTS_COST, VIDEO_COST, useStore } from "../lib/store";
import type { Status } from "../lib/store";
import { Counter, Cross, Go, ICONS, Icon, Reveal, Rings, Ticker, useInView } from "../components/ui";
import { PhoneMock, SCENES } from "../components/PhoneMock";

/* ───────── hero ───────── */
function Hero() {
  const { user } = useStore();
  return (
    <section className="hero">
      <div className="mesh" />
      <div className="cols" />
      <Cross style={{ left: "4%", top: 120 }} />
      <Cross style={{ right: "4%", top: 120 }} />
      <Cross style={{ left: "50%", bottom: 60 }} />
      <div className="dots" style={{ left: "-60px", bottom: 40, width: 360, height: 360 }} />
      <span className="vtext" style={{ left: 14, top: 180 }}>
        Neuraly Studio, Edisi video pendek
      </span>

      <div className="wrap hero-inner">
        <div>
          <div className="pill" style={{ marginBottom: 34 }}>
            <span className="live" /> Antrean dibuka · proses otomatis
          </div>
          <h1 className="display">
            <span className="rise">
              <span style={{ ["--d" as string]: ".05s" }}>Ide jadi video.</span>
            </span>
            <span className="rise">
              <span style={{ ["--d" as string]: ".18s" }}>
                Kamu <em>santai.</em>
              </span>
            </span>
          </h1>
          <p className="lead" style={{ marginTop: 34 }}>
            Kirim topik atau naskah, pilih template dan rasio, pakai voice-over sendiri atau TTS server. Sistem memprosesnya sampai siap
            upload, hasilnya muncul di dashboard-mu.
          </p>
          <div className="hero-cta" style={{ marginTop: 40 }}>
            <Link className="btn btn-lg btn-halo" to={user ? "/order/new" : "/login"}>
              <Go>{user ? "Buat order" : `Daftar & dapat ${START_CREDITS} kredit`}</Go>
            </Link>
            <button className="btn btn-lg btn-ghost btn-noico" onClick={() => scrollToId("template")}>
              Lihat template
            </button>
          </div>
          <div className="stats">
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
              <span>Edit sendiri</span>
            </div>
          </div>
        </div>

        <div className="stage">
          <Rings size={560} style={{ top: "50%", left: "50%", marginTop: -280, marginLeft: -280 }} />
          <div className="orb" style={{ width: 70, height: 70, right: "2%", top: "6%" }} />
          <div className="orb" style={{ width: 26, height: 26, left: "6%", bottom: "14%", animationDelay: "-3s" }} />
          <PhoneMock />
          <div className="chip" style={{ left: "-2%", top: "22%" }}>
            <span className="ci">
              <Icon d={ICONS.layers} size={16} />
            </span>
            <span>
              9:16 · 16:9 · 1:1<small>Rasio bebas</small>
            </span>
          </div>
          <div className="chip" style={{ right: "-4%", bottom: "26%", animationDelay: "-2.4s" }}>
            <span className="ci">
              <Icon d={ICONS.bolt} size={16} />
            </span>
            <span>
              60 FPS<small>Motion 2D</small>
            </span>
          </div>
          <div className="spin-badge" style={{ left: "-4%", bottom: "6%" }} aria-hidden="true">
            <svg className="t" viewBox="0 0 120 120">
              <defs>
                <path id="circ" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
              </defs>
              <text fontFamily="JetBrains Mono, monospace" fontSize="9.4" fill="#33415f" letterSpacing="2.4">
                <textPath href="#circ">TOPIK ✦ NASKAH ✦ VIDEO ✦ TOPIK ✦ NASKAH ✦ VIDEO ✦</textPath>
              </text>
            </svg>
            <div className="c">
              <Icon d="M8 5.5v13l11-6.5z" size={16} />
            </div>
          </div>
        </div>
      </div>

      <Ticker
        items={["Topik jadi video", "Voice-over sendiri atau TTS", "Bayar pakai kredit", "Unduh MP4", "9:16 Shorts", "16:9 YouTube", "1:1 Feed", "Siap upload"]}
      />
    </section>
  );
}

/* ───────── manifesto ───────── */
function Manifesto() {
  return (
    <section className="manifesto">
      <Cross style={{ right: "6%", top: 60 }} />
      <div className="wrap">
        <Reveal>
          <p>
            Kami tidak menjual aplikasi edit. Kami menjual <em>waktu luangmu</em>, satu topik masuk, satu video keluar.
          </p>
          <div className="by">Prinsip studio</div>
        </Reveal>
      </div>
    </section>
  );
}

function Head({ no, kicker, children, lead }: { no: string; kicker: string; children: ReactNode; lead?: ReactNode }) {
  return (
    <Reveal className="sec-head">
      <div className="sec-no">
        § <b>{no}</b> / {kicker}
      </div>
      <div>
        <h2 className="h2">{children}</h2>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </Reveal>
  );
}

/* ───────── how ───────── */
function Steps() {
  const steps = [
    {
      ic: ICONS.pen,
      t: "Tulis order",
      p: (
        <>
          Daftar dapat <b>{START_CREDITS} kredit</b>. Isi topik atau naskah, pilih template dan rasio. Nama kanal boleh dikosongkan.
        </>
      ),
    },
    {
      ic: ICONS.mic,
      t: "Pilih suara",
      p: <>Generate video {VIDEO_COST} kredit; upload voice-over sendiri atau tambah TTS server +{TTS_COST} kredit. Order masuk antrean, maks {MAX_ACTIVE} order aktif.</>,
    },
    {
      ic: ICONS.download,
      t: "Unduh MP4",
      p: <>Sistem memproses videomu secara otomatis. Begitu status Selesai, tombol unduh muncul di dashboard.</>,
    },
  ];
  return (
    <section className="section" id="how">
      <div className="wrap">
        <Head no="01" kicker="Cara kerja">
          Tiga langkah, <em>selesai.</em>
        </Head>
        <div className="steps">
          {steps.map((s, i) => (
            <Reveal key={s.t} delay={i * 120} className="step">
              <div className="no">0{i + 1}</div>
              <div className="ic">
                <Icon d={s.ic} />
              </div>
              <h3 className="h3">{s.t}</h3>
              <p>{s.p}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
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
  counts: { menunggu: number; diproses: number; selesai: number };
  orders: PublicQueueOrder[];
  updatedAt: number;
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
        <Head no="02" kicker="Antrean live" lead="Status order tampil publik. Topik, nama pemilik, brand, catatan, dan hasil tetap privat.">
          Lihat antreannya, <em>tanpa membuka isinya.</em>
        </Head>
        <div className="public-queue">
          <div className="queue-summary" aria-label="Ringkasan antrean">
            <div><b>{data?.counts.menunggu ?? "…"}</b><span>Menunggu</span></div>
            <div><b>{data?.counts.diproses ?? "…"}</b><span>Sedang diproses</span></div>
            <div><b>{data?.counts.selesai ?? "…"}</b><span>Selesai</span></div>
            <div className="queue-live"><i /> Live · diperbarui tiap 10 detik</div>
          </div>
          {failed && !data ? (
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
        <Head no="03" kicker="Template andalan">
          Editorial, <em>bukan slideshow.</em>
        </Head>
        <Reveal className="tpl">
          <div className="dots" style={{ right: -40, top: -40, width: 280, height: 280 }} />
          <div style={{ position: "relative" }}>
            <div className="tags">
              <span className="tag solid">Andalan</span>
              <span className="tag">Universal</span>
              <span className="tag">2D motion</span>
            </div>
            <h3 className="h2" style={{ fontSize: "clamp(2.2rem,4.4vw,3.6rem)" }}>
              Creative Suite <em>Reimagined</em>
            </h3>
            <p className="lead" style={{ marginTop: 16 }}>
              Bold Creative Editorial, template universal untuk kanal apa pun. Mockup dan kartu dummy bergerak mengikuti narasi, bukan slideshow
              atau 3D. Headline display besar saja, tanpa subtitle penuh dan tanpa progress bar.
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
                <small>Palet</small>Ink · Charcoal · Warm canvas · Coral · Cobalt · Acid lime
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
          <div style={{ position: "relative", display: "grid", placeItems: "center" }}>
            <Rings size={440} style={{ opacity: 0.9 }} />
            <PhoneMock active={i} onChange={setI} brand="@infoseduh" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── bento ───────── */
function Typing() {
  const words = ["@namakanal", "Fakta Menarik", "@faktamenarik", "tanpa brand"];
  const [w, setW] = useState(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    const full = words[w];
    const t = setTimeout(
      () => {
        if (n < full.length) setN(n + 1);
        else
          setTimeout(() => {
            setN(0);
            setW((w + 1) % words.length);
          }, 1300);
      },
      n < full.length ? 90 : 0,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, w]);
  return <div className="typing">{words[w].slice(0, n)}</div>;
}

function Tile({ cls, delay = 0, children }: { cls: string; delay?: number; children: ReactNode }) {
  const move = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const [ref, seen] = useInView<HTMLElement>();
  return (
    <article
      ref={ref}
      className={`tile rv ${seen ? "in" : ""} ${cls}`}
      style={{ ["--rd" as string]: `${delay}ms` }}
      onMouseMove={move}
    >
      {children}
    </article>
  );
}

function Bento() {
  const [r, setR] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setR((x) => (x + 1) % 3), 1800);
    return () => clearInterval(t);
  }, []);
  const ratios = [
    { l: "9:16", w: 62, h: 108 },
    { l: "16:9", w: 140, h: 78 },
    { l: "1:1", w: 92, h: 92 },
  ];
  return (
    <section className="section tight">
      <div className="wrap">
        <Head no="04" kicker="Kenapa Neuraly">
          Dibuat untuk <em>kreator sibuk.</em>
        </Head>
        <div className="bento">
          <Tile cls="a">
            <div style={{ position: "relative", zIndex: 1 }}>
              <h3 className="h3">Rasio apa pun</h3>
              <p>Shorts, Reels, TikTok, YouTube, atau feed, pilih sekali, hasil langsung pas.</p>
            </div>
            <div className="ratio-row">
              {ratios.map((x, k) => (
                <div key={x.l} className={k === r ? "on" : ""} style={{ width: x.w, height: x.h }}>
                  {x.l}
                </div>
              ))}
            </div>
          </Tile>
          <Tile cls="b" delay={100}>
            <div>
              <h3 className="h3">VO sendiri / TTS</h3>
              <p>Upload audio-mu atau minta TTS dari naskah.</p>
            </div>
            <div className="wave">
              {Array.from({ length: 24 }).map((_, k) => (
                <span key={k} style={{ ["--i" as string]: k }} />
              ))}
            </div>
          </Tile>
          <Tile cls="c">
            <div>
              <h3 className="h3">Antrean transparan</h3>
              <p>Posisi order tampil di dashboard.</p>
            </div>
            <div className="q-list">
              <div>
                <span>NS-1001</span>
                <span className="badge processing">sedang diproses</span>
              </div>
              <div>
                <span>NS-1002</span>
                <span className="badge queue">menunggu · posisi 1</span>
              </div>
            </div>
          </Tile>
          <Tile cls="d" delay={100}>
            <div>
              <h3 className="h3">Hasil siap upload</h3>
              <p>Unduh langsung dari dashboard.</p>
            </div>
            <div className="bigtype">MP4</div>
          </Tile>
          <Tile cls="e" delay={200}>
            <div>
              <h3 className="h3">Branding fleksibel</h3>
              <p>Nama kanal dan handle opsional. Kosong = pojok bersih.</p>
            </div>
            <Typing />
          </Tile>
        </div>
      </div>
    </section>
  );
}

/* ───────── pricing ───────── */
function Pricing() {
  return (
    <section className="section tight" id="harga">
      <div className="wrap">
        <Head no="05" kicker="Harga kredit" lead="Tanpa langganan, tanpa kartu kredit. Setiap video memakai kredit, TTS menambah sedikit.">
          Bayar pakai <em>kredit.</em>
        </Head>
        <Reveal className="prices">
          <div className="price">
            <h3 className="h3">Order + VO sendiri</h3>
            <div className="amt">
              {VIDEO_COST}<small>kredit</small>
            </div>
            <p className="muted">Generate video dengan file audio voice-over milikmu.</p>
            <ul>
              <li>Semua template</li>
              <li>Semua rasio</li>
            </ul>
          </div>
          <div className="price best">
            <span className="flag">Populer</span>
            <h3 className="h3">Order + TTS server</h3>
            <div className="amt">
              {VIDEO_COST + TTS_COST}
              <small>kredit</small>
            </div>
            <p className="muted">Video {VIDEO_COST} kredit + TTS {TTS_COST} kredit. Voice-over dibuatkan dari naskahmu. Gagal = kredit kembali penuh.</p>
            <ul>
              <li>Tanpa rekam suara</li>
              <li>Refund otomatis bila gagal</li>
            </ul>
          </div>
          <div className="price">
            <h3 className="h3">Saldo awal</h3>
            <div className="amt">
              {START_CREDITS}
              <small>kredit</small>
            </div>
            <p className="muted">Gratis untuk akun baru.</p>
            <ul>
              <li>Tanpa kartu kredit</li>
              <li>Maks {MAX_ACTIVE} order aktif</li>
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── faq ───────── */
const FAQ = [
  ["Apakah videonya dibuat otomatis oleh AI?", "Ya. Order masuk antrean lalu diproses sistem sampai jadi MP4. Status dan hasil tampil otomatis di dashboard-mu begitu selesai."],
  ["Bagaimana kalau saya tidak punya nama kanal?", "Kosongkan kolom brand. Video akan dibuat tanpa nama kanal apa pun, pojok layar bersih dan CTA subscribe generik."],
  ["Berapa lama pengerjaan?", "Tergantung antrean. Posisi antreanmu terlihat di dashboard, dan status berubah otomatis dari Menunggu → Sedang diproses → Selesai."],
  ["Kalau order gagal, kreditku bagaimana?", "Seluruh kredit yang terpotong dikembalikan penuh: 2 kredit untuk VO sendiri, 5 kredit untuk TTS server."],
  ["Bisa pakai template sendiri?", "Bisa. Pilih “Template sendiri” dan jelaskan gaya visualmu, warna, tempo potongan, tipe tulisan, di kolom deskripsi."],
];
function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section tight" id="faq">
      <div className="wrap">
        <Reveal className="sec-head">
          <div className="sec-no">
            § <b>05</b> / FAQ
          </div>
          <div />
        </Reveal>
        <div className="faq-grid" style={{ marginTop: -24 }}>
          <Reveal>
            <h2 className="h2">
              Masih <em>ragu?</em>
            </h2>
            <p className="lead" style={{ marginTop: 20 }}>
              Jawaban singkat untuk pertanyaan yang paling sering muncul.
            </p>
          </Reveal>
          <div>
            {FAQ.map(([q, a], i) => (
              <Reveal key={q} delay={i * 60} className={`faq-item ${open === i ? "open" : ""}`}>
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                  <span className="q-n">0{i + 1}</span>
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
      </div>
    </section>
  );
}

/* ───────── cta ───────── */
function Cta() {
  const { user } = useStore();
  return (
    <section className="section tight" style={{ paddingBottom: 120 }}>
      <div className="wrap">
        <Reveal className="cta">
          <span className="cta-ring" style={{ width: 520, height: 520, right: -140, top: -160 }} />
          <span className="cta-ring" style={{ width: 340, height: 340, right: -50, top: -70 }} />
          <span className="cta-ring" style={{ width: 160, height: 160, left: -50, bottom: -60 }} />
          <div style={{ position: "relative" }}>
            <div className="eyebrow" style={{ color: "#fff", opacity: 0.85 }}>
              Gratis {START_CREDITS} kredit
            </div>
            <h2 className="h2" style={{ maxWidth: "15ch", marginTop: 22, fontSize: "clamp(2.8rem,6.4vw,5.8rem)" }}>
              Video pertamamu, <em>hari ini.</em>
            </h2>
            <p style={{ margin: "24px 0 38px", maxWidth: "40ch", fontSize: 18, opacity: 0.9 }}>
              Tidak perlu aplikasi edit. Tulis topiknya, sistem yang mengurus sisanya.
            </p>
            <Link className="btn btn-lg btn-white btn-halo" to={user ? "/order/new" : "/login"}>
              <Go>{user ? "Buat order" : "Mulai sekarang"}</Go>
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
      <Manifesto />
      <Steps />
      <PublicQueue />
      <Template />
      <Bento />
      <Pricing />
      <Faq />
      <Cta />
    </>
  );
}
