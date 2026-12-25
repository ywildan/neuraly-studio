import { useState } from "react";
import { Link } from "../lib/router";
import { TTS_COST, VIDEO_COST, useStore } from "../lib/store";
import { Go } from "../components/ui";
import { Page } from "../components/Layout";

const PACKAGES = [10, 20, 50, 100];
const PRICE_PER_10 = 10000;

const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export default function BuyCredit() {
  const { user, buyCreditFormUrl } = useStore();
  const [selected, setSelected] = useState(10);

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
        Harga kredit <b>{rupiah(PRICE_PER_10)} per 10 kredit</b>. Satu video {VIDEO_COST} kredit, TTS server tambah{" "}
        {TTS_COST} kredit. Pilih paket di bawah, lalu isi formulir pembelian. Kredit masuk ke akunmu setelah pembayaran
        terverifikasi.
      </p>

      <div className="buy-grid" role="radiogroup" aria-label="Pilihan paket kredit">
        {PACKAGES.map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={selected === n}
            className={`buy-pack ${selected === n ? "on" : ""}`}
            onClick={() => setSelected(n)}
          >
            <b>{n} kredit</b>
            <span className="buy-price">{rupiah((n / 10) * PRICE_PER_10)}</span>
            <span className="muted">
              {n / VIDEO_COST} video VO sendiri · {Math.floor(n / (VIDEO_COST + TTS_COST))} video TTS server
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
            {rupiah((selected / 10) * PRICE_PER_10)}), dan bukti pembayaran sesuai petunjuk di formulir.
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
