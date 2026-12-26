import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "../lib/router";
import { TTS_COST, VIDEO_COST, useStore } from "../lib/store";
import type { Payment } from "../lib/store";
import { Go } from "../components/ui";
import { Page } from "../components/Layout";

// Harga satuan quantity: 1 quantity = 10 kredit Rp10.000.
// Tiap kelipatan 5 quantity (50 kredit) harganya Rp40.000,
// sisa quantity dihitung Rp10.000 per quantity. Server menghitung ulang
// dan menambahkan kode unik 1–999 ke total tagihan.
const CREDITS_PER_QTY = 10;
const PRICE_PER_QTY = 10000;
const DISCOUNT_QTY = 5;
const DISCOUNT_PRICE = 40000;
const MAX_QTY = 100;

const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");
const fmtDate = (ts: number) =>
  new Date(ts).toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) + " WIB";

export function creditPrice(qty: number) {
  const groups = Math.floor(qty / DISCOUNT_QTY);
  const rest = qty % DISCOUNT_QTY;
  return groups * DISCOUNT_PRICE + rest * PRICE_PER_QTY;
}

const STATUS_LABEL: Record<Payment["status"], string> = {
  menunggu: "Menunggu verifikasi",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
  kedaluwarsa: "Kedaluwarsa",
};

function CopyRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="pay-copy-row">
      <span>{label}</span>
      <b className={mono ? "mono" : ""}>{value}</b>
      <button
        type="button"
        className="btn btn-sm btn-ghost btn-noico"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          } catch {
            /* clipboard tidak tersedia */
          }
        }}
      >
        {copied ? "Tersalin" : "Salin"}
      </button>
    </div>
  );
}


// Ornamen Natal murni SVG/CSS inline ringan: garland lampu di atas, pohon
// Natal + bintang + lonceng/pita di sudut, salju titik-titik. Semua
// aria-hidden dan tidak menimpa teks harga/batas/tombol.
function ChristmasOrnaments() {
  const bulbs = ["#fbbf24", "#ef4444", "#22c55e", "#f8fafc", "#f59e0b", "#dc2626", "#4ade80", "#fde68a", "#ef4444", "#22c55e", "#fbbf24"];
  return (
    <div className="promo-ornaments" aria-hidden="true">
      <svg className="promo-garland" viewBox="0 0 560 54" preserveAspectRatio="none" focusable="false">
        <path d="M0 6 Q 140 44 280 18 T 560 8" fill="none" stroke="rgba(250,204,21,.65)" strokeWidth="2.5" />
        <path d="M0 20 Q 160 54 320 30 T 560 24" fill="none" stroke="rgba(74,222,128,.45)" strokeWidth="2" />
        {bulbs.map((c, i) => {
          const x = 28 + i * 50;
          const y = 18 + Math.sin(i * 1.15) * 9 + (i % 2) * 7;
          return (
            <g key={i}>
              <line x1={x} y1={y - 8} x2={x} y2={y} stroke="rgba(255,255,255,.55)" strokeWidth="1.6" />
              <circle cx={x} cy={y + 5} r="6.5" fill={c} opacity="0.95" />
              <circle cx={x} cy={y + 5} r="11" fill={c} opacity="0.22" />
            </g>
          );
        })}
      </svg>
      <svg className="promo-tree" viewBox="0 0 180 230" focusable="false">
        <polygon points="90,6 102,30 128,30 107,46 115,71 90,56 65,71 73,46 52,30 78,30" fill="#facc15" />
        <polygon points="90,34 128,92 52,92" fill="#15803d" />
        <polygon points="90,72 142,140 38,140" fill="#166534" />
        <polygon points="90,112 156,192 24,192" fill="#14532d" />
        <rect x="80" y="192" width="20" height="26" rx="3" fill="#92400e" />
        <circle cx="90" cy="76" r="6" fill="#ef4444" />
        <circle cx="72" cy="112" r="6" fill="#fbbf24" />
        <circle cx="110" cy="118" r="6" fill="#f8fafc" />
        <circle cx="62" cy="158" r="7" fill="#dc2626" />
        <circle cx="96" cy="150" r="6" fill="#facc15" />
        <circle cx="124" cy="166" r="7" fill="#4ade80" />
        <path d="M58 96 Q 90 116 122 96" fill="none" stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
        <path d="M46 142 Q 90 166 134 142" fill="none" stroke="#f87171" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg className="promo-bells" viewBox="0 0 92 64" focusable="false">
        <path d="M46 10 C 30 -4 8 4 12 18 C 15 30 34 28 46 18 C 58 28 77 30 80 18 C 84 4 62 -4 46 10 Z" fill="#dc2626" />
        <circle cx="46" cy="16" r="7" fill="#b91c1c" />
        <path d="M24 34 a13 13 0 0 1 26 0 l3 12 H21 Z" fill="#facc15" />
        <circle cx="37" cy="50" r="4.5" fill="#b45309" />
        <path d="M50 34 a13 13 0 0 1 26 0 l3 12 H47 Z" fill="#f59e0b" />
        <circle cx="63" cy="50" r="4.5" fill="#92400e" />
      </svg>
      <span className="promo-snow s1" />
      <span className="promo-snow s2" />
      <span className="promo-snow s3" />
      <span className="promo-snow s4" />
      <span className="promo-snow s5" />
      <span className="promo-snow s6" />
    </div>
  );
}

export default function BuyCredit() {
  const { user, paymentReady, promoChristmas, myPayments, createPayment, uploadProof, refresh } = useStore();
  const [qty, setQty] = useState(1);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [busy, setBusy] = useState(false);
  const [busyPromo, setBusyPromo] = useState(false);
  const [err, setErr] = useState("");
  const [now, setNow] = useState(Date.now());
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadForRef = useRef<string>("");

  const credits = qty * CREDITS_PER_QTY;
  const normalPrice = qty * PRICE_PER_QTY;
  const totalPrice = creditPrice(qty);
  const discount = normalPrice - totalPrice;
  const clamp = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(n) || 1));
  const active = payments.find((p) => p.status === "menunggu");

  const load = useCallback(async () => {
    if (!user) return;
    const r = await myPayments();
    if (r.ok && r.payments) setPayments(r.payments);
  }, [user, myPayments]);

  useEffect(() => {
    load();
  }, [load]);

  // Riwayat + status tagihan diperbarui berkala; jam untuk hitung mundur kedaluwarsa.
  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
      if (user && document.visibilityState === "visible") load();
    }, 10000);
    return () => clearInterval(t);
  }, [user, load]);

  const promoActive = !!promoChristmas?.active && now <= (promoChristmas?.endsAt ?? 0);
  const checkoutPromo = async () => {
    setBusyPromo(true);
    setErr("");
    const r = await createPayment(0, true);
    setBusyPromo(false);
    if (!r.ok) {
      setErr(r.error || "Tagihan promo gagal dibuat.");
      return;
    }
    await load();
  };

  const checkout = async () => {
    setBusy(true);
    setErr("");
    const r = await createPayment(qty);
    setBusy(false);
    if (!r.ok) {
      setErr(r.error || "Tagihan gagal dibuat.");
      return;
    }
    await load();
  };

  const pickProof = (id: string) => {
    uploadForRef.current = id;
    fileRef.current?.click();
  };

  const onProofFile = async (file: File | undefined) => {
    if (!file || !uploadForRef.current) return;
    if (file.size > 5 * 1024 * 1024) {
      setErr("Bukti transfer maksimal 5 MB.");
      return;
    }
    setBusy(true);
    setErr("");
    const r = await uploadProof(uploadForRef.current, file);
    setBusy(false);
    if (!r.ok) {
      setErr(r.error || "Bukti gagal diupload.");
      return;
    }
    await load();
    await refresh();
  };

  const remaining = active ? Math.max(0, active.expiresAt - now) : 0;
  const remainingText = active
    ? `${Math.floor(remaining / 3600000)} jam ${Math.floor((remaining % 3600000) / 60000)} menit`
    : "";

  return (
    <Page>
      <div className="page-head buy-head">
        <div>
          <span className="eyebrow">Beli kredit</span>
          <h1>
            Tambah kredit, <em>lanjut order.</em>
          </h1>
        </div>
        {user && (
          <span className="credit-chip" title="Saldo kredit">
            <i />
            {user.credits} kredit
          </span>
        )}
      </div>

      <div className={promoActive ? "buy-cards has-promo" : "buy-cards"}>
        {promoActive && promoChristmas && (
          <section className="price promo-card" aria-label="Promo Christmas">
            <ChristmasOrnaments />
            <div className="promo-badge">Promo Christmas · Hemat {rupiah(40000 - promoChristmas.priceIdr)}</div>
            <h3 className="h3 promo-title">Promo Christmas</h3>
            <div className="amt">
              {promoChristmas.credits}
              <small>kredit</small>
            </div>
            <p className="promo-price-line">
              <s>{rupiah(40000)}</s>
              <b>{rupiah(promoChristmas.priceIdr)}</b> · {rupiah(Math.round(promoChristmas.priceIdr / promoChristmas.credits))} per kredit
            </p>
            <ul>
              <li>Paket tetap {promoChristmas.credits} kredit, tanpa pilih quantity</li>
              <li>Setara {promoChristmas.credits / VIDEO_COST} video VO sendiri · {Math.floor(promoChristmas.credits / (VIDEO_COST + TTS_COST))} video TTS server</li>
              <li>Harga spesial musim Natal, lebih hemat dari paket 50 kredit biasa</li>
            </ul>
            <p className="promo-deadline">Berlaku sampai 6 Jan 2027 pukul 23.59 WIB</p>
            {!user ? (
              <Link className="btn btn-lg promo-cta btn-noico buy-card-cta" to="/login">
                <Go icon={false}>Masuk untuk ambil promo</Go>
              </Link>
            ) : !paymentReady ? (
              <>
                <button type="button" className="btn btn-lg promo-cta btn-noico buy-card-cta" disabled>
                  Pembayaran sedang disiapkan
                </button>
                <p className="promo-note">Checkout dibuka begitu rekening pembayaran siap. Harga promo ini tetap berlaku sampai batasnya.</p>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-lg promo-cta btn-noico buy-card-cta" disabled={busyPromo} onClick={checkoutPromo}>
                  <Go icon={false}>{busyPromo ? "Membuat tagihan…" : `Buat tagihan promo · ${rupiah(promoChristmas.priceIdr)} + kode unik`}</Go>
                </button>
                <p className="promo-note">Total tagihan ditambah kode unik 1–999 rupiah supaya transfermu mudah dikenali. Bayar persis sampai rupiah terakhir.</p>
              </>
            )}
          </section>
        )}
        <section className="price best buy-price-card">
        <h3 className="h3">Beli kredit</h3>
        <div className="amt">
          {credits}
          <small>kredit</small>
        </div>
        <p className="muted buy-price-line">
          {discount > 0 && <s>{rupiah(normalPrice)}</s>}
          <b>{rupiah(totalPrice)}</b> · {rupiah(Math.round(totalPrice / credits))} per kredit
          {discount > 0 && <> · diskon {rupiah(discount)}</>}
        </p>
        <div className="buy-card-qty">
          <span>Quantity</span>
          <div className="qty-stepper">
            <button type="button" aria-label="Kurangi quantity" onClick={() => setQty((q) => clamp(q - 1))} disabled={qty <= 1}>
              −
            </button>
            <input
              type="number"
              min={1}
              max={MAX_QTY}
              step={1}
              value={qty}
              aria-label="Quantity kredit"
              onFocus={(e) => e.currentTarget.select()}
              onChange={(e) => setQty(clamp(Number(e.target.value)))}
            />
            <button type="button" aria-label="Tambah quantity" onClick={() => setQty((q) => clamp(q + 1))} disabled={qty >= MAX_QTY}>
              +
            </button>
          </div>
        </div>
        <ul>
          <li>
            {qty} quantity × {CREDITS_PER_QTY} kredit
          </li>
          <li>
            Setara {credits / VIDEO_COST} video VO sendiri · {Math.floor(credits / (VIDEO_COST + TTS_COST))} video TTS
            server
          </li>
          <li>5 quantity (50 kredit) diskon jadi {rupiah(DISCOUNT_PRICE)}, tiap kelipatan 5</li>
        </ul>
        {!user ? (
          <Link className="btn btn-lg btn-white btn-noico buy-card-cta" to="/login">
            <Go icon={false}>Masuk untuk beli kredit</Go>
          </Link>
        ) : !paymentReady ? (
          <>
            <button type="button" className="btn btn-lg btn-white btn-noico buy-card-cta" disabled>
              Pembayaran sedang disiapkan
            </button>
            <p className="muted buy-card-note">Checkout dibuka begitu rekening pembayaran siap. Harga ini tetap berlaku.</p>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-lg btn-white btn-noico buy-card-cta"
              disabled={busy}
              onClick={checkout}
            >
              <Go icon={false}>{busy ? "Membuat tagihan…" : `Buat tagihan · ${rupiah(totalPrice)} + kode unik`}</Go>
            </button>
            <p className="muted buy-card-note">
              Total tagihan ditambah kode unik 1–999 rupiah supaya transfermu mudah dikenali. Bayar persis sampai rupiah
              terakhir.
            </p>
          </>
        )}
        {err && (
          <p className="ai-note warn" role="alert" style={{ marginTop: 14 }}>
            {err}
          </p>
        )}
        </section>
      </div>

      {active && (
        <section className="panel pay-invoice">
          <div className="pay-invoice-head">
            <div>
              <span className="eyebrow">Tagihan {active.id}</span>
              <h2 className="h3">
                Transfer {rupiah(active.totalAmount)}
              </h2>
              <p className="muted" style={{ margin: "6px 0 0" }}>
                {active.promo ? "Promo Christmas" : `${active.quantity} quantity`} · {active.credits} kredit · harga {rupiah(active.baseAmount)} + kode unik{" "}
                {active.uniqueCode}. Berlaku sampai {fmtDate(active.expiresAt)} (sisa {remainingText}).
              </p>
            </div>
            <span className={`badge ${active.hasProof ? "processing" : "queue"}`}>
              {active.hasProof ? "Bukti terkirim, menunggu verifikasi" : "Menunggu transfer + bukti"}
            </span>
          </div>
          <CopyRow label="Bank" value={active.bankName} />
          <CopyRow label="Nomor rekening" value={active.accountNumber} mono />
          <CopyRow label="Atas nama" value={active.accountName} />
          <CopyRow label="Jumlah persis" value={String(active.totalAmount)} mono />
          <div className="pay-proof">
            <button type="button" className="btn btn-ink btn-noico" disabled={busy} onClick={() => pickProof(active.id)}>
              {busy ? "Mengupload…" : active.hasProof ? "Ganti bukti transfer" : "Upload bukti transfer"}
            </button>
            <span className="hint">JPG, PNG, WebP, atau PDF · maks 5 MB · hanya terlihat pengelola untuk verifikasi.</span>
          </div>
        </section>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        style={{ display: "none" }}
        onChange={(e) => {
          onProofFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {user && payments.length > 0 && (
        <section className="panel buy-steps">
          <h2 className="h3">Riwayat pembelian</h2>
          <div className="pay-history">
            {payments.map((p) => (
              <article className="pay-row" key={p.id}>
                <div>
                  <b>
                    {p.id} · {p.credits} kredit{p.promo ? " · Promo Christmas" : ""}
                  </b>
                  <span>
                    {rupiah(p.totalAmount)} · {fmtDate(p.createdAt)}
                    {p.status === "ditolak" && p.rejectReason ? ` · ditolak: ${p.rejectReason}` : ""}
                    {p.status === "menunggu" ? ` · berlaku sampai ${fmtDate(p.expiresAt)}` : ""}
                  </span>
                </div>
                <span className={`badge ${p.status === "disetujui" ? "done" : p.status === "ditolak" ? "failed" : "queue"}`}>
                  {STATUS_LABEL[p.status]}
                </span>
                {p.status === "menunggu" && (
                  <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy} onClick={() => pickProof(p.id)}>
                    {p.hasProof ? "Ganti bukti" : "Upload bukti"}
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="panel buy-steps">
        <h2 className="h3">Cara beli</h2>
        <ol>
          <li>
            Masuk akun Google penerima kredit
            {user ? (
              <>
                {" "}
                — akunmu <b>{user.email || user.username}</b>, saldo {user.credits} kredit.
              </>
            ) : (
              <>
                {" "}
                — <Link to="/login">masuk dulu</Link>.
              </>
            )}
          </li>
          <li>Pilih quantity lalu buat tagihan. Totalnya harga kredit ditambah kode unik 1–999 rupiah.</li>
          <li>Transfer persis sejumlah tagihan ke rekening yang tampil, lalu upload bukti transfernya di halaman ini.</li>
          <li>Kredit masuk setelah pembayaran terverifikasi. Tagihan berlaku 24 jam.</li>
        </ol>
        <p className="muted" style={{ marginTop: 16, fontSize: 14 }}>
          Kredit bukan uang, tidak dapat diuangkan atau dipindahkan. Detail di{" "}
          <Link to="/syarat">Syarat &amp; Ketentuan</Link>.
        </p>
      </section>
    </Page>
  );
}
