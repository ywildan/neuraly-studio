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

      <section className="buy-card">
        <div className="buy-card-top">
          <span className="buy-card-title">Kredit Neuraly Studio</span>
          {discount > 0 && <span className="buy-card-badge">Diskon {rupiah(discount)}</span>}
        </div>

        <div className="buy-card-amount">
          <b>{credits}</b>
          <span>kredit</span>
        </div>
        <p className="buy-card-price">
          {discount > 0 && <s>{rupiah(normalPrice)}</s>}
          <b>{rupiah(totalPrice)}</b>
          <span>{rupiah(Math.round(totalPrice / credits))} per kredit</span>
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

        <ul className="buy-card-list">
          <li>
            {qty} quantity × {CREDITS_PER_QTY} kredit
          </li>
          <li>
            Setara {credits / VIDEO_COST} video VO sendiri · {Math.floor(credits / (VIDEO_COST + TTS_COST))} video TTS
            server
          </li>
          <li>5 quantity (50 kredit) diskon jadi {rupiah(DISCOUNT_PRICE)}, berlaku tiap kelipatan 5</li>
        </ul>

        {buyCreditFormUrl ? (
          <a className="btn btn-lg btn-white btn-noico buy-card-cta" href={buyCreditFormUrl} target="_blank" rel="noreferrer">
            <Go icon={false}>
              Isi formulir pembelian · {rupiah(totalPrice)}
            </Go>
          </a>
        ) : (
          <>
            <button type="button" className="btn btn-lg btn-white btn-noico buy-card-cta" disabled>
              Formulir pembelian belum tersedia
            </button>
            <p className="buy-card-note">Pembelian sedang disiapkan. Harga ini berlaku begitu formulir dibuka.</p>
          </>
        )}
      </section>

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
          <li>
            Isi formulir: email sama, quantity <b>{qty}</b> ({credits} kredit, {rupiah(totalPrice)}), bukti pembayaran.
          </li>
          <li>Kredit masuk setelah pembayaran terverifikasi.</li>
        </ol>
        <p className="muted" style={{ marginTop: 16, fontSize: 14 }}>
          Kredit bukan uang, tidak dapat diuangkan atau dipindahkan. Detail di{" "}
          <Link to="/syarat">Syarat &amp; Ketentuan</Link>.
        </p>
      </section>
    </Page>
  );
}
