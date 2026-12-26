import { Link } from "../lib/router";
import { START_CREDITS, TTS_COST, VIDEO_COST } from "../lib/store";
import { Page } from "../components/Layout";

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Layanan",
    body: [
      "Neuraly Studio adalah layanan pembuatan video pendek dari topik atau naskah yang kamu kirim. Kamu memilih template, rasio, dan suara, lalu hasil berupa file MP4 dapat diunduh dari dashboard setelah order selesai.",
      "Dengan masuk, mendaftar, atau membuat order, kamu dianggap membaca dan menyetujui Syarat & Ketentuan ini. Jika tidak setuju, jangan gunakan layanan ini.",
    ],
  },
  {
    title: "2. Akun",
    body: [
      "Masuk dan daftar hanya melalui akun Google. Akun baru dibuat otomatis saat pertama kali masuk dan langsung mendapat " +
        START_CREDITS +
        " kredit. Kami memakai nama, email, dan foto profil dari Google untuk identitas akunmu.",
      "Kamu bertanggung jawab atas keamanan akun Google yang kamu pakai dan atas semua aktivitas order dari akun tersebut. Satu orang sebaiknya memakai satu akun; pembuatan akun berulang untuk mengambil kredit awal dapat berakibat pembatasan akun. Akun baru maksimal 1 order aktif dalam 24 jam pertama, dan pembuatan akun serta order dapat dibatasi sementara bila terlalu sering dari jaringan yang sama. Untuk mencegah pengambilan kredit gratis berulang, kami menyimpan cookie perangkat berisi ID acak (HttpOnly) di browser kamu saat pertama kali masuk dan menyimpan hash-nya di server beserta akun, waktu, dan hash alamat IP; akun lain yang masuk dari perangkat/browser yang sama, atau dari jaringan/IP yang sama dalam 30 hari, tidak mendapat kredit gratis lagi. Cookie ini tidak dipakai untuk iklan atau pelacakan di situs lain, dan menghapus cookie tidak mengembalikan hak kredit gratis. Bila kamu memakai jaringan bersama yang wajar, hubungi pengelola untuk peninjauan manual.",
    ],
  },
  {
    title: "3. Kredit dan biaya",
    body: [
      "Biaya dihitung per order dalam kredit: generate video " +
        VIDEO_COST +
        " kredit, dan voice-over TTS server menambah " +
        TTS_COST +
        " kredit, sehingga order dengan VO sendiri total " +
        VIDEO_COST +
        " kredit dan order TTS server total " +
        (VIDEO_COST + TTS_COST) +
        " kredit. Kredit terpotong saat order dibuat dan saldo yang tidak cukup membuat order ditolak tanpa potongan.",
      "Kredit tambahan dapat dibeli per quantity melalui halaman Beli Kredit: 1 quantity berisi 10 kredit seharga Rp10.000, dan tiap kelipatan 5 quantity (50 kredit) harganya diskon menjadi Rp40.000, sedangkan sisa quantity dihitung Rp10.000 per quantity. Contohnya quantity 2 berisi 20 kredit Rp20.000, quantity 6 berisi 60 kredit Rp50.000, dan quantity 10 berisi 100 kredit Rp80.000. Saat membuat tagihan, total bayar ditambah kode unik 1–999 rupiah dan tagihan berlaku 24 jam. Transfer persis sejumlah total tagihan ke rekening yang tampil pada tagihanmu, lalu upload bukti transfer yang benar di halaman Beli Kredit; kredit masuk ke akun yang membuat tagihan setelah pembayaran terverifikasi. Kesalahan jumlah transfer atau bukti pembayaran dapat membuat kredit tertunda atau tagihan ditolak, jadi periksa sebelum mengirim. Bukti transfer hanya dipakai untuk verifikasi pembayaran dan hanya dapat dilihat pengelola.",
      "Kredit adalah satuan pemakaian di dalam layanan, bukan uang, tidak dapat diuangkan, dipindahkan ke akun lain, atau ditukar di luar layanan ini. Kredit yang sudah masuk ke akun tidak dapat dikembalikan menjadi uang. Harga kredit dan biaya per order dapat berubah; perubahan tidak berlaku surut untuk order yang sudah dibuat dan pembelian yang sudah terverifikasi.",
    ],
  },
  {
    title: "4. Proses dan estimasi waktu",
    body: [
      "Order masuk antrean dan diproses sesuai giliran. Status Menunggu, Sedang diproses, dan Selesai dapat dilihat di dashboard beserta posisi antrean.",
      "Waktu selesai bersifat estimasi dan tidak dijamin. Proses dapat lebih lama karena antrean, gangguan teknis, pemeliharaan, atau layanan pihak ketiga yang dipakai untuk riset, suara, dan render. Keterlambatan estimasi bukan dasar pengembalian kredit selama order akhirnya selesai atau dinyatakan gagal.",
    ],
  },
  {
    title: "5. Konten yang kamu kirim",
    body: [
      "Topik, naskah, catatan, nama kanal, handle, dan file voice-over yang kamu kirim tetap milikmu. Kamu memberi kami izin terbatas untuk menyimpan, menyalin, dan mengolah konten tersebut hanya untuk menjalankan ordermu, termasuk meneruskannya ke layanan pendukung yang diperlukan untuk riset, pembuatan suara, dan render video.",
      "Kamu menjamin konten yang kamu kirim adalah milikmu atau kamu berhak memakainya, dan tidak melanggar hukum maupun hak orang lain, termasuk hak cipta, merek, privasi, dan hak atas suara atau wajah seseorang.",
    ],
  },
  {
    title: "6. Hasil video",
    body: [
      "Setelah order selesai, kamu dapat mengunduh dan memakai video hasil untuk keperluanmu, termasuk publikasi di kanalmu. Kamu bertanggung jawab memeriksa isi video, fakta, ejaan, suara, dan kesesuaiannya sebelum dipublikasikan.",
      "Hasil dibuat dengan bantuan sistem otomatis dan dapat mengandung kekeliruan, misalnya fakta, pengucapan, atau tampilan yang tidak persis seperti yang kamu bayangkan. Perbedaan gaya atau hasil yang tidak sesuai selera, selama video selesai dibuat sesuai pilihan order, bukan kegagalan layanan.",
    ],
  },
  {
    title: "7. Masa simpan file hasil",
    body: [
      "File video hasil disimpan di server selama 30 hari sejak order selesai. Tanggal batas simpan tampil di dashboard dan detail order. Setelah melewati batas itu, file dihapus dari server dan preview serta unduhan tidak lagi tersedia, sedangkan riwayat order tetap tersimpan.",
      "Unduh dan cadangkan videomu sebelum masa simpan berakhir. Kami tidak wajib memulihkan file yang sudah terhapus sesuai aturan ini.",
    ],
  },
  {
    title: "8. Masa simpan data dan hapus akun",
    body: [
      "Masa simpan: file video hasil dan voice-over 30 hari sejak order selesai; bukti pembayaran beserta hasil pembacaan otomatisnya 90 hari sejak pembayaran diputuskan atau tagihan kedaluwarsa; teks order, riset, dan narator 180 hari sejak order selesai atau gagal; kiriman campaign 180 hari; catatan pencegahan kredit gratis berulang (hash perangkat dan hash IP) 90 hari; sesi masuk yang kedaluwarsa dibuang. Sesudah masa itu data terkait dihapus atau dianonimkan dari server, sedangkan catatan transaksi minimum yang teranonim dapat dipertahankan untuk pembukuan.",
      "Kamu dapat menghapus akunmu sendiri dari dashboard dengan konfirmasi mengetik HAPUS. Penghapusan menganonimkan identitasmu, menghapus sesi dan file pribadimu, dan tidak dapat dibatalkan; kredit yang tersisa ikut hilang dan tidak dapat diuangkan. Akun pengelola tidak dapat dihapus lewat jalur ini.",
    ],
  },
  {
    title: "9. Order gagal dan pengembalian kredit",
    body: [
      "Jika order dinyatakan gagal oleh sistem, kredit yang terpotong untuk order itu dikembalikan penuh ke saldo akunmu satu kali. Pengembalian dilakukan dalam bentuk kredit, bukan uang.",
      "Order yang sudah selesai dan file hasilnya tersedia tidak dapat dibatalkan atau dikembalikan kreditnya. Jika hasil tidak dapat diunduh karena gangguan dari sisi kami sebelum masa simpan berakhir, hubungi pengelola agar dibantu atau kredit dikembalikan sesuai keadaan.",
    ],
  },
  {
    title: "10. Larangan penggunaan",
    body: [
      "Kamu dilarang memakai layanan ini untuk konten yang melanggar hukum, menipu, menyesatkan secara berbahaya, mengandung ujaran kebencian atau pelecehan, pornografi, kekerasan ekstrem, perjudian ilegal, atau melanggar hak cipta, merek, privasi, dan hak lain milik pihak lain.",
      "Kamu juga dilarang menyalahgunakan layanan, termasuk menyerang atau membebani server, mencoba mengakses akun atau order orang lain, mengambil kredit dengan cara curang, memakai bukti pembayaran palsu, dan mengakali batas order aktif. Order atau akun yang melanggar dapat ditolak, dihentikan, dibatasi, atau diblokir sehingga tidak bisa masuk dan membuat order, tanpa pengembalian kredit untuk order yang melanggar.",
    ],
  },
  {
    title: "11. Ketersediaan layanan",
    body: [
      "Layanan disediakan sebagaimana adanya dan dapat berubah, dibatasi, atau dihentikan sewaktu-waktu, termasuk karena pemeliharaan atau gangguan penyedia infrastruktur dan layanan pendukung. Kami berusaha menjaga layanan tetap berjalan, tetapi tidak menjamin layanan selalu tersedia tanpa gangguan.",
      "Fitur, template, pilihan suara, dan batas pemakaian dapat ditambah, diubah, atau dihentikan. Perubahan penting pada syarat ini akan ditampilkan di halaman ini dengan tanggal pembaruan terbaru.",
    ],
  },
  {
    title: "12. Batas tanggung jawab",
    body: [
      "Sejauh diizinkan hukum yang berlaku, tanggung jawab kami atas kerugian yang timbul dari penggunaan layanan dibatasi pada kredit yang terpotong untuk order yang menjadi sumber masalah. Kami tidak bertanggung jawab atas kerugian tidak langsung, kehilangan keuntungan, kehilangan data di luar file hasil yang masih dalam masa simpan, atau akibat publikasi video olehmu.",
      "Ketentuan ini tidak membatasi tanggung jawab yang menurut hukum tidak dapat dibatasi.",
    ],
  },
  {
    title: "13. Kontak",
    body: [
      "Untuk pertanyaan tentang order, kredit, atau syarat ini, hubungi pengelola Neuraly Studio melalui kanal resmi tempat kamu mengenal layanan ini, dengan menyebut email akun dan nomor order bila ada. Jangan kirim kata sandi atau kunci akses apa pun melalui pesan.",
    ],
  },
];

export default function Terms() {
  return (
    <Page>
      <div className="page-head">
        <div>
          <span className="kicker">Neuraly Studio</span>
          <h1>Syarat &amp; Ketentuan</h1>
        </div>
      </div>
      <article className="terms">
        <p className="muted">Berlaku sejak 25 Desember 2026. Terakhir diperbarui 26 Desember 2026.</p>
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            {s.body.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
          </section>
        ))}
        <p style={{ marginTop: 36 }}>
          <Link className="btn btn-ghost btn-noico" to="/">
            Kembali ke halaman utama
          </Link>
        </p>
      </article>
    </Page>
  );
}
