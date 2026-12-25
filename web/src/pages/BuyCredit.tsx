import { useState } from "react";
import { Link } from "../lib/router";
import { TTS_COST, VIDEO_COST, useStore } from "../lib/store";
import { Go } from "../components/ui";
import { Page } from "../components/Layout";

const PACKAGES: { credits: number; price: number; badge?: string }[] = [
  { credits: 10, price: 10000 },
  { credits: 20, price: 20000 },
  { credits: 50, price: 40000, badge: "Diskon" },
  { credits: 100, price: 75000, badge: "Paling hemat" },
];

const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export default function BuyCredit() {
  const { user, buyCreditFormUrl } = useStore();
  const [selected, setSelected] = useState(10);
  const selectedPack = PACKAGES.find((p) => p.credits === selected) || PACKAGES[0];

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
        Harga kredit mulai <b>{rupiah(10000)} per 10 kredit</b>, paket 50 kredit diskon jadi <b>{rupiah(40000)}</b>. Satu video {VIDEO_COST} kredit, TTS server tambah{" "}
        {TTS_COST} kredit. Pilih paket di bawah, lalu isi formulir pembelian. Kredit masuk ke akunmu setelah pembayaran
        terverifikasi.
      </p>

      <div className="buy-grid" role="radiogroup" aria-label="Pilihan paket kredit">
        {PACKAGES.map((pack) => (
          <button
            key={pack.credits}
            type="button"
            role="radio"
            aria-checked={selected === pack.credits}
            className={`buy-pack ${selected === pack.credits ? "on" : ""}`}
            onClick={() => setSelected(pack.credits)}
          >
            <b>
              {pack.credits} kredit
              {pack.badge && <span className="buy-badge">{pack.badge}</span>}
            </b>
            <span className="buy-price">{rupiah(pack.price)}</span>
            <span className="muted">
              {rupiah(Math.round(pack.price / pack.credits))} per kredit · {pack.credits / VIDEO_COST} video VO
              sendiri · {Math.floor(pack.credits / (VIDEO_COST + TTS_COST))} video TTS server
            </span>
          </button>
        ))}
      </div>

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
            Buka formulir pembelian, isi email yang sama dengan akun Neuraly Studio, paket <b>{selected} kredit</b> (
            {rupiah(selectedPack.price)}), dan bukti pembayaran sesuai petunjuk di formulir.
          </li>
          <li>Kredit ditambahkan ke saldo akunmu setelah pembayaran terverifikasi. Simpan bukti pembayaranmu.</li>
        </ol>

        {buyCreditFormUrl ? (
          <a className="btn btn-lg btn-noico" href={buyCreditFormUrl} target="_blank" rel="noreferrer">
            <Go icon={false}>Isi formulir pembelian {selected} kredit</Go>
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
