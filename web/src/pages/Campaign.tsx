import { useEffect, useState } from "react";
import { Link, navigate } from "../lib/router";
import { CAMPAIGN_PLATFORMS, fmtTime, useStore } from "../lib/store";
import type { CampaignSubmission } from "../lib/store";
import { useToast } from "../lib/toast";
import { Go } from "../components/ui";
import { Page } from "../components/Layout";

const STATUS_LABEL: Record<CampaignSubmission["status"], string> = {
  menunggu: "Menunggu",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
};

const STEPS: [string, string][] = [
  ["Buat dan unduh videomu", "Selesaikan satu video di Neuraly Studio, lalu unduh hasil MP4-nya dari dashboard."],
  ["Upload publik di media sosial", "Posting video itu secara publik di TikTok, Instagram, YouTube, Facebook, X, atau platform lain pilihanmu."],
  ["Beri ulasan jujur", "Tulis rating atau ulasan apa adanya sesuai pengalamanmu, dan sebut Neuraly Studio di caption atau ulasanmu. Tidak wajib bintang lima, yang penting jujur."],
  ["Kirim link postingannya", "Tempel link postingan publikmu di form di bawah. Setelah disetujui, 20 kredit masuk ke saldomu."],
];

export default function Campaign() {
  const { user, myCampaign, submitCampaign } = useStore();
  const toast = useToast();
  const [platform, setPlatform] = useState("tiktok");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reward, setReward] = useState(20);
  const [maxPending, setMaxPending] = useState(3);
  const [pendingCount, setPendingCount] = useState(0);
  const [submissions, setSubmissions] = useState<CampaignSubmission[]>([]);

  const load = async () => {
    const r = await myCampaign();
    setLoading(false);
    if (r.ok) {
      if (r.reward) setReward(r.reward);
      if (r.maxPending) setMaxPending(r.maxPending);
      setPendingCount(r.pendingCount || 0);
      setSubmissions(r.submissions || []);
    } else if (r.error) toast(r.error, "error");
  };

  useEffect(() => {
    if (user) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.username]);

  if (!user) {
    navigate("/login");
    return null;
  }

  const submit = async () => {
    const link = url.trim();
    if (!link) {
      toast("Tempel link postingan publikmu dulu.", "error");
      return;
    }
    setBusy(true);
    const r = await submitCampaign(platform, link);
    setBusy(false);
    if (!r.ok) {
      toast(r.error || "Gagal mengirim link postingan.", "error");
      return;
    }
    setUrl("");
    toast("Link postingan terkirim. Statusnya Menunggu, hasilnya tampil di riwayat bawah.");
    load();
  };

  return (
    <Page>
      <div className="page-head">
        <div>
          <span className="eyebrow">Campaign kredit gratis</span>
          <h1>
            Posting videomu, <em>dapat {reward} kredit.</em>
          </h1>
        </div>
        <Link className="btn btn-lg btn-halo" to="/dashboard">
          <Go>Ke dashboard</Go>
        </Link>
      </div>

      <section className="campaign-hero panel">
        <div>
          <h2 className="panel-h">Cara ikutnya</h2>
          <p className="muted campaign-lead">
            Bagikan hasil video Neuraly Studio ke media sosial dengan ulasan jujur, kirim link postingannya, dan terima{" "}
            <b>{reward} kredit gratis</b> setelah disetujui. Postingan yang ramai atau FYP berpeluang mendapat bonus kredit
            tambahan berdasarkan penilaian tim Neuraly Studio, besarnya tidak dijanjikan di awal.
          </p>
        </div>
        <div className="campaign-reward" aria-label={`Reward ${reward} kredit`}>
          <span>Reward</span>
          <b>{reward}</b>
          <span>kredit gratis</span>
        </div>
      </section>

      <section className="campaign-steps" aria-label="Langkah campaign">
        {STEPS.map(([title, text], i) => (
          <article className="panel campaign-step" key={title}>
            <span className="campaign-step-num">{i + 1}</span>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </article>
        ))}
      </section>

      <section className="panel campaign-form">
        <span className="eyebrow">Kirim link postingan</span>
        <p className="muted" style={{ margin: "6px 0 0" }}>
          Satu link hanya bisa dikirim satu kali. Kamu bisa punya maksimal {maxPending} kiriman berstatus Menunggu
          sekaligus{pendingCount ? `, sekarang ${pendingCount} yang sedang menunggu` : ""}. Pastikan postingannya publik
          dan bisa dibuka tanpa login.
        </p>
        <div className="campaign-form-grid">
          <div className="field">
            <label className="label" htmlFor="campaign-platform">Platform</label>
            <select
              id="campaign-platform"
              className="input campaign-select"
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              {CAMPAIGN_PLATFORMS.map((p) => (
                <option key={p.k} value={p.k}>
                  {p.l}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="campaign-url">Link postingan publik</label>
            <input
              id="campaign-url"
              className="input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.tiktok.com/@namamu/video/…"
              inputMode="url"
              autoComplete="off"
            />
          </div>
        </div>
        <button type="button" className="btn btn-ink btn-noico" disabled={busy} onClick={submit}>
          {busy ? "Mengirim…" : "Kirim link postingan"}
        </button>
      </section>

      <section className="panel campaign-history">
        <span className="eyebrow">Riwayat kirimanmu</span>
        {loading ? (
          <p className="muted" style={{ marginTop: 16 }}>Memuat riwayat…</p>
        ) : submissions.length === 0 ? (
          <p className="muted" style={{ marginTop: 16 }}>
            Belum ada kiriman. Posting hasil videomu, lalu kirim linknya lewat form di atas.
          </p>
        ) : (
          <div className="pay-history" style={{ marginTop: 8 }}>
            {submissions.map((sub) => (
              <article className="pay-row" key={sub.id}>
                <div>
                  <b>
                    {sub.platformLabel} · {fmtTime(sub.createdAt)}
                  </b>
                  <span className="campaign-link">
                    <a href={sub.url} target="_blank" rel="noopener noreferrer">
                      {sub.url}
                    </a>
                  </span>
                  <span>
                    {sub.status === "menunggu" && `${reward} kredit masuk bila disetujui.`}
                    {sub.status === "disetujui" &&
                      `+${sub.rewardCredits} kredit sudah masuk${sub.bonusCredits ? `, ditambah bonus ${sub.bonusCredits} kredit` : ""}.`}
                    {sub.status === "ditolak" && (sub.rejectReason ? `Ditolak: ${sub.rejectReason}` : "Ditolak, 0 kredit.")}
                  </span>
                  {sub.bonuses.map((b, i) => (
                    <span key={i}>
                      Bonus +{b.amount} kredit · {fmtTime(b.at)} · {b.reason}
                    </span>
                  ))}
                </div>
                <span className={`badge ${sub.status === "disetujui" ? "done" : sub.status === "ditolak" ? "failed" : "queue"}`}>
                  {STATUS_LABEL[sub.status]}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </Page>
  );
}
