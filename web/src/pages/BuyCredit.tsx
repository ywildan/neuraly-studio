import { useState } from "react";
import { Link } from "../lib/router";
import { TTS_COST, VIDEO_COST, useStore } from "../lib/store";
import { Go } from "../components/ui";
import { Page } from "../components/Layout";

// Harga satuan quantity: 1 quantity = 10 kredit Rp10.000.
// Tiap kelipatan 5 quantity (50 kredit) harganya Rp40.000,
// sisa quantity dihitung Rp10.000 per quantity.
const CREDITS_PER_QTY = 10;
const PRICE_PER_QTY = 10000;
const DISCOUNT_QTY = 5;
const DISCOUNT_PRICE = 40000;
const MAX_QTY = 100;

const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export function creditPrice(qty: number) {
  const groups = Math.floor(qty / DISCOUNT_QTY);
  const rest = qty % DISCOUNT_QTY;
  return groups * DISCOUNT_PRICE + rest * PRICE_PER_QTY;
}

export default function BuyCredit() {
  const { user, buyCreditFormUrl } = useStore();
  const [qty, setQty] = useState(1);

  const credits = qty * CREDITS_PER_QTY;
  const normalPrice = qty * PRICE_PER_QTY;
  const totalPrice = creditPrice(qty);
  const discount = normalPrice - totalPrice;
  const clamp = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(n) || 1));

  return (
    <Page>
      <div className="page-head">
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

      <p className="lead" style={{ maxWidth: "62ch" }}>
        Kredit dijual per quantity: <b>1 quantity = 10 kredit seharga {rupiah(PRICE_PER_QTY)}</b>. Ambil{" "}
        {DISCOUNT_QTY} quantity sekaligus (50 kredit) harganya diskon jadi <b>{rupiah(DISCOUNT_PRICE)}</b>, berlaku
        untuk tiap kelipatan {DISCOUNT_QTY} quantity. Satu video {VIDEO_COST} kredit, TTS server tambah {TTS_COST}{" "}
        kredit.
      </p>

      <section className="panel buy-panel">
        <div className="buy-qty-row">
          <div>
            <span className="label">Quantity</span>
            <p className="muted" style={{ margin: "4px 0 0" }}>
              1 quantity = {CREDITS_PER_QTY} kredit. Contoh: quantity 2 = 20 kredit {rupiah(20000)}, quantity 5 = 50
              kredit {rupiah(DISCOUNT_PRICE)}, quantity 6 = 60 kredit {rupiah(creditPrice(6))}, quantity 10 = 100
              kredit {rupiah(creditPrice(10))}.
            </p>
          </div>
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
              onChange={(e) => setQty(clamp(Number(e.target.value)))}
            />
            <button type="button" aria-label="Tambah quantity" onClick={() => setQty((q) => clamp(q + 1))} disabled={qty >= MAX_QTY}>
              +
            </button>
          </div>
        </div>

        <div className="buy-quick" aria-label="Pilihan cepat quantity">
          {[1, 2, 5, 10].map((n) => (
            <button key={n} type="button" className={qty === n ? "on" : ""} onClick={() => setQty(n)}>
              {n} quantity · {n * CREDITS_PER_QTY} kredit
              {n % DISCOUNT_QTY === 0 && <span className="buy-badge">Diskon</span>}
            </button>
          ))}
        </div>

        <dl className="buy-summary">
          <div>
            <dt>Total kredit</dt>
            <dd>
              {credits} kredit
              <span className="muted">
                {" "}
                · {credits / VIDEO_COST} video VO sendiri · {Math.floor(credits / (VIDEO_COST + TTS_COST))} video TTS
                server
              </span>
            </dd>
          </div>
          <div>
            <dt>Harga normal</dt>
            <dd>{rupiah(normalPrice)}</dd>
          </div>
          <div>
            <dt>Diskon</dt>
            <dd>{discount > 0 ? `−${rupiah(discount)}` : "Belum ada, ambil kelipatan 5 quantity"}</dd>
          </div>
          <div className="buy-total">
            <dt>Total bayar</dt>
            <dd>
              {rupiah(totalPrice)}
              <span className="muted"> · {rupiah(Math.round(totalPrice / credits))} per kredit</span>
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel buy-steps">
        <h2 className="h3">Cara beli</h2>
        <ol>
          <li>
            Pastikan kamu masuk dengan akun Google yang akan menerima kredit
            {user ? (
              <>
                {" "}
                — akunmu sekarang <b>{user.email || user.username}</b>, saldo {user.credits} kredit.
              </>
            ) : (
              <>
                {" "}
                — <Link to="/login">masuk dulu</Link> supaya email akunmu jelas.
              </>
            )}
          </li>
          <li>
            Buka formulir pembelian, isi email yang sama dengan akun Neuraly Studio, quantity <b>{qty}</b> (
            {credits} kredit, total bayar {rupiah(totalPrice)}), dan bukti pembayaran sesuai petunjuk di formulir.
          </li>
          <li>Kredit ditambahkan ke saldo akunmu setelah pembayaran terverifikasi. Simpan bukti pembayaranmu.</li>
        </ol>

        {buyCreditFormUrl ? (
          <a className="btn btn-lg btn-noico" href={buyCreditFormUrl} target="_blank" rel="noreferrer">
            <Go icon={false}>
              Isi formulir pembelian {credits} kredit · {rupiah(totalPrice)}
            </Go>
          </a>
        ) : (
          <>
            <button type="button" className="btn btn-lg btn-noico" disabled>
              Formulir pembelian belum tersedia
            </button>
            <p className="muted" style={{ marginTop: 12 }}>
              Pembelian kredit sedang disiapkan. Harga di atas sudah berlaku begitu formulir dibuka; saldo awal akun
              baru tetap bisa dipakai seperti biasa.
            </p>
          </>
        )}
        <p className="muted" style={{ marginTop: 16, fontSize: 14 }}>
          Kredit adalah satuan pemakaian di Neuraly Studio, bukan uang dan tidak dapat diuangkan atau dipindahkan ke
          akun lain. Detailnya ada di <Link to="/syarat">Syarat &amp; Ketentuan</Link>.
        </p>
      </section>
    </Page>
  );
}
