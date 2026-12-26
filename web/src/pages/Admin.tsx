import { useEffect, useRef, useState } from "react";
import { Link, navigate } from "../lib/router";
import { REVISION_DEPTHS, STATUS_CLASS, STATUS_LABEL, TEMPLATE_LABEL, TTS_VOICES, fmtTime, useStore } from "../lib/store";
import type { AdminUser, AiConfig, AiProviderStatus, AiTestResult, AuditEntry, CampaignSubmission, Order, Payment, PaymentSettings, Revision, TelegramStatus } from "../lib/store";
import { useToast } from "../lib/toast";
import { BackArrow, Counter, Go } from "../components/ui";
import { Page } from "../components/Layout";
import NotFound from "./NotFound";

export function AdminList() {
  const { user, orders: all, fetchAiConfig, testAi, serviceOn, adminSetService, resultsStorageBytes } = useStore();
  const [svcBusy, setSvcBusy] = useState(false);
  const [tab, setTab] = useState<"order" | "pengguna" | "pembayaran" | "campaign" | "notifikasi" | "ai-cadangan">("order");
  const [filter, setFilter] = useState<Order["status"] | null>(null);
  const [aiConfig, setAiConfig] = useState<AiConfig | null>(null);
  const [aiTest, setAiTest] = useState<AiTestResult | null>(null);
  const [testing, setTesting] = useState(false);
  useEffect(() => {
    if (user?.isAdmin) fetchAiConfig().then((r) => { if (r.ok && r.config) setAiConfig(r.config); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.isAdmin]);
  if (!user) {
    navigate("/login");
    return null;
  }
  if (!user.isAdmin) return <NotFound code="403" text="Panel admin hanya untuk akun admin." />;
  const orders = [...all].sort((a, b) => b.createdAt - a.createdAt);
  const revisionRows = orders.flatMap((o) => (o.revisions || []).map((r) => ({ order: o, revision: r })));
  const mixed = [
    ...orders.map((o) => ({ kind: "order" as const, at: o.createdAt, order: o, revision: null as Revision | null })),
    ...revisionRows.map(({ order, revision }) => ({ kind: "revision" as const, at: revision.createdAt, order, revision })),
  ]
    .filter((row) => !filter || (row.kind === "order" ? row.order.status === filter : row.revision!.status === filter))
    .sort((a, b) => b.at - a.at);
  const c = (s: Order["status"]) =>
    orders.filter((o) => o.status === s).length + revisionRows.filter(({ revision }) => revision.status === s).length;

  return (
    <Page>
      <div className="page-head">
        <div>
          <span className="eyebrow">Panel admin</span>
          <h1>{tab === "order" ? <>Antrean <em>order.</em></> : tab === "pengguna" ? <>Kelola <em>pengguna.</em></> : tab === "pembayaran" ? <>Verifikasi <em>pembayaran.</em></> : tab === "campaign" ? <>Submission <em>campaign.</em></> : tab === "notifikasi" ? <>Notifikasi <em>Telegram.</em></> : <>AI <em>cadangan.</em></>}</h1>
        </div>
        <span className="admin-tag">Admin</span>
      </div>
      <section className="panel service-switch">
        <div>
          <span className="eyebrow">Layanan</span>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            {serviceOn
              ? "Layanan menyala: order baru diterima seperti biasa."
              : "Layanan mati: order baru ditolak server dan semua tombol order abu-abu nonaktif. Login, dashboard, unduhan, panel admin, dan order berjalan tetap jalan."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={serviceOn}
          aria-label="Layanan menerima order baru"
          className={`switch ${serviceOn ? "on" : ""}`}
          disabled={svcBusy}
          onClick={async () => {
            const next = !serviceOn;
            if (!window.confirm(next ? "Nyalakan layanan? Order baru akan diterima lagi." : "Matikan layanan? Order baru akan ditolak server sampai dinyalakan lagi. Order berjalan tetap diproses.")) return;
            setSvcBusy(true);
            const r = await adminSetService(next);
            setSvcBusy(false);
            if (!r.ok) window.alert(r.error || "Gagal mengubah layanan.");
          }}
        >
          <i />
          <span>{serviceOn ? "ON" : "OFF"}</span>
        </button>
      </section>
      <div className="admin-tabs" role="tablist" aria-label="Panel admin">
        <button type="button" role="tab" aria-selected={tab === "order"} className={tab === "order" ? "on" : ""} onClick={() => setTab("order")}>
          Order
        </button>
        <button type="button" role="tab" aria-selected={tab === "pengguna"} className={tab === "pengguna" ? "on" : ""} onClick={() => setTab("pengguna")}>
          Pengguna
        </button>
        <button type="button" role="tab" aria-selected={tab === "pembayaran"} className={tab === "pembayaran" ? "on" : ""} onClick={() => setTab("pembayaran")}>
          Pembayaran
        </button>
        <button type="button" role="tab" aria-selected={tab === "campaign"} className={tab === "campaign" ? "on" : ""} onClick={() => setTab("campaign")}>
          Campaign
        </button>
        <button type="button" role="tab" aria-selected={tab === "notifikasi"} className={tab === "notifikasi" ? "on" : ""} onClick={() => setTab("notifikasi")}>
          Notifikasi
        </button>
        <button type="button" role="tab" aria-selected={tab === "ai-cadangan"} className={tab === "ai-cadangan" ? "on" : ""} onClick={() => setTab("ai-cadangan")}>
          AI Cadangan
        </button>
      </div>
      {tab === "order" && (
        <>
      <div className="admin-stats">
        {(
          [
            ["menunggu", "Menunggu", c("menunggu")],
            ["diproses", "Diproses", c("diproses")],
            ["selesai", "Selesai", c("selesai")],
            ["gagal", "Gagal", c("gagal")],
          ] as [Order["status"], string, number][]
        ).map(([status, l, n]) => (
          <button
            key={status}
            type="button"
            className={`panel admin-stat ${filter === status ? "on" : ""}`}
            aria-pressed={filter === status}
            onClick={() => setFilter((cur) => (cur === status ? null : status))}
          >
            <span className="eyebrow">{l}</span>
            <b>
              <Counter to={n} duration={700} />
            </b>
          </button>
        ))}
      </div>
      <div className="admin-filter-row">
        <button
          type="button"
          className={`admin-filter-all ${filter === null ? "on" : ""}`}
          aria-pressed={filter === null}
          onClick={() => setFilter(null)}
        >
          Semua order
        </button>
        <span className="muted">
          {filter ? `Menampilkan ${mixed.length} baris berstatus ${STATUS_LABEL[filter]}.` : `Menampilkan semua ${orders.length} order + ${revisionRows.length} buat ulang, terbaru paling atas.`}{" "}
          Total ukuran hasil tersimpan: {(resultsStorageBytes / 1024 / 1024).toFixed(1)} MB.
        </span>
      </div>
      <div className="panel ai-config">
        <div className="ai-config-head">
          <div>
            <span className="eyebrow">Integrasi AI (internal)</span>
            <p className="muted" style={{ margin: "6px 0 0" }}>
              Narator + riset + TTS jalan saat order diklaim. Key hanya di env server, tidak tampil di sini.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-ghost btn-noico"
            disabled={testing || !aiConfig}
            onClick={async () => {
              setTesting(true);
              setAiTest(await testAi());
              setTesting(false);
            }}
          >
            {testing ? "Mengetes…" : "Tes koneksi router"}
          </button>
        </div>
        {aiConfig ? (
          <dl className="ai-config-grid">
            <div><dt>Router teks</dt><dd className="mono">{aiConfig.baseUrl}</dd></div>
            <div><dt>API key teks</dt><dd>{aiConfig.hasKey ? "Terisi" : "Belum diisi (AI_API_KEY)"}</dd></div>
            <div><dt>Model teks</dt><dd>{aiConfig.textModel || "Belum diisi (AI_TEXT_MODEL)"}</dd></div>
            <div><dt>Router TTS</dt><dd className="mono">{aiConfig.tts.baseUrl}{aiConfig.tts.separate ? "" : " (ikut router teks)"}</dd></div>
            <div><dt>API key TTS</dt><dd>{aiConfig.tts.hasKey ? (aiConfig.tts.separate ? "Terisi (TTS_API_KEY)" : "Ikut API key teks") : "Belum diisi (TTS_API_KEY)"}</dd></div>
            <div><dt>Model TTS · suara</dt><dd>{aiConfig.ttsModel ? `${aiConfig.ttsModel} · ${aiConfig.voice || "suara belum diisi"}` : "Belum diisi (AI_TTS_MODEL / AI_TTS_VOICE)"}</dd></div>
            <div><dt>Riset search</dt><dd>{aiConfig.search.configured ? `Terkonfigurasi · ${aiConfig.search.baseUrl}` : `Belum terkonfigurasi (SEARCH_API_KEY) · ${aiConfig.search.baseUrl}`}</dd></div>
            <div><dt>AI cadangan</dt><dd>{aiConfig.providers ? aiConfig.providers.filter((x) => x.id !== "utama").map((x) => `${x.label}: ${x.configured ? "siap" : "belum"}`).join(" · ") : "—"}</dd></div>
          </dl>
        ) : (
          <p className="muted">Memuat konfigurasi AI…</p>
        )}
        {aiTest && (
          <p className={aiTest.ok ? "ai-note ok" : "ai-note warn"} role="status">
            {aiTest.ok
              ? `Koneksi router teks ok · ${aiTest.modelCount ?? 0} model terdaftar · model teks ${aiTest.textModelPresent === null || aiTest.textModelPresent === undefined ? "belum diisi" : aiTest.textModelPresent ? "ditemukan" : "TIDAK ditemukan"} · router TTS ${aiTest.tts?.separate ? "terpisah" : "ikut router teks"} ok${aiTest.tts?.modelCount !== undefined ? ` · ${aiTest.tts.modelCount} model terdaftar` : ""} · model TTS ${aiTest.ttsModelPresent === null || aiTest.ttsModelPresent === undefined ? "belum diisi" : aiTest.ttsModelPresent ? "ditemukan" : "TIDAK ditemukan"}.`
              : `Tes koneksi gagal: ${aiTest.error || "tidak diketahui"}`}
          </p>
        )}
      </div>
      {mixed.length ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>User</th>
                <th>Topik</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {mixed.map((row) =>
                row.kind === "order" ? (
                  <tr key={row.order.id}>
                    <td>
                      <b className="mono" style={{ color: "var(--blue-700)", fontWeight: 500 }}>{row.order.id}</b>
                      <br />
                      <span className="muted" style={{ fontSize: ".82rem" }}>{fmtTime(row.order.createdAt)}</span>
                    </td>
                    <td>{row.order.username}</td>
                    <td>
                      {row.order.topic.slice(0, 70)}{row.order.topic.length > 70 ? "…" : ""}
                      <br />
                      <span className="muted" style={{ fontSize: ".82rem" }}>{row.order.ratio} · VO {row.order.voType}</span>
                    </td>
                    <td><span className={`badge ${STATUS_CLASS[row.order.status]}`}>{STATUS_LABEL[row.order.status]}</span></td>
                    <td><Link className="btn btn-sm btn-ghost" to={`/admin/order/${row.order.id}`}><Go>Detail</Go></Link></td>
                  </tr>
                ) : (
                  <tr key={row.revision!.id}>
                    <td>
                      <b className="mono" style={{ color: "var(--blue-700)", fontWeight: 500 }}>{row.order.id}</b>
                      <br />
                      <span className="badge processing">Buat ulang · Versi {row.revision!.targetVersion}</span>
                      <br />
                      <span className="muted" style={{ fontSize: ".82rem" }}>{fmtTime(row.revision!.createdAt)}</span>
                    </td>
                    <td>{row.order.username}</td>
                    <td>
                      {row.revision!.categoryLabel} · {row.revision!.creditLabel || (row.revision!.free ? "Gratis" : `${row.revision!.cost} kredit`)}
                      {row.revision!.note ? <><br /><span className="muted" style={{ fontSize: ".82rem" }}>{row.revision!.note.slice(0, 90)}{row.revision!.note.length > 90 ? "…" : ""}</span></> : null}
                    </td>
                    <td><span className="badge queue">{row.revision!.statusLabel}</span></td>
                    <td><Link className="btn btn-sm btn-ghost" to={`/admin/order/${row.order.id}`}><Go>Detail</Go></Link></td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted admin-empty">
          {filter ? `Tidak ada baris berstatus ${STATUS_LABEL[filter]}.` : "Antrean kosong."}
        </p>
      )}
        </>
      )}
      {tab === "pengguna" && <AdminUsers />}
      {tab === "pembayaran" && <AdminPayments />}
      {tab === "campaign" && <AdminCampaign />}
      {tab === "notifikasi" && <AdminTelegram />}
      {tab === "ai-cadangan" && <AdminAiFallback />}
    </Page>
  );
}


const PAY_STATUS_LABEL: Record<Payment["status"], string> = {
  menunggu: "Menunggu",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
  kedaluwarsa: "Kedaluwarsa",
};
const rupiahAdmin = (n: number) => "Rp" + n.toLocaleString("id-ID");

function AdminTelegram() {
  const { adminTelegram, adminSaveTelegram, adminTelegramTest, adminTelegramDetect } = useStore();
  const toast = useToast();
  const [status, setStatus] = useState<TelegramStatus | null>(null);
  const [botToken, setBotToken] = useState("");
  const [chatId, setChatId] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const load = async () => {
    const r = await adminTelegram();
    if (r.ok && r.telegram) setStatus(r.telegram);
    else if (r.error) toast(r.error, "error");
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    if (!botToken.trim() && !chatId.trim()) {
      toast("Isi token bot dan/atau chat ID baru dulu. Kolom kosong berarti nilai lama dipertahankan.", "error");
      return;
    }
    setBusy("save");
    const r = await adminSaveTelegram({
      ...(botToken.trim() ? { botToken: botToken.trim() } : {}),
      ...(chatId.trim() ? { chatId: chatId.trim() } : {}),
    });
    setBusy("");
    if (!r.ok) {
      setNote({ ok: false, text: r.error || "Gagal menyimpan konfigurasi Telegram." });
      return;
    }
    setBotToken("");
    setChatId("");
    if (r.telegram) setStatus(r.telegram);
    setNote({ ok: true, text: "Konfigurasi tersimpan. Token dan chat ID hanya tampil tersamar di panel ini." });
    load();
  };

  const detect = async () => {
    setBusy("detect");
    const r = await adminTelegramDetect();
    setBusy("");
    if (r.telegram) setStatus(r.telegram);
    setNote(
      r.ok
        ? { ok: true, text: `Chat ID terdeteksi${r.detectedName ? ` dari ${r.detectedName}` : ""} dan langsung tersimpan. Lanjut tekan Tes kirim.` }
        : { ok: false, text: r.error || "Deteksi chat ID gagal." },
    );
  };

  const test = async () => {
    setBusy("test");
    const r = await adminTelegramTest();
    setBusy("");
    if (r.telegram) setStatus(r.telegram);
    setNote(
      r.ok
        ? { ok: true, text: "Pesan tes terkirim. Cek chat Telegram tujuan." }
        : { ok: false, text: r.error || "Tes kirim gagal." },
    );
  };

  const clearAll = async () => {
    if (!window.confirm("Hapus token bot dan chat ID? Notifikasi Telegram berhenti sampai diisi lagi. Order dan pembayaran tetap jalan seperti biasa.")) return;
    setBusy("clear");
    const r = await adminSaveTelegram({ botToken: null, chatId: null });
    setBusy("");
    if (!r.ok) {
      setNote({ ok: false, text: r.error || "Gagal menghapus konfigurasi." });
      return;
    }
    setBotToken("");
    setChatId("");
    if (r.telegram) setStatus(r.telegram);
    setNote({ ok: true, text: "Konfigurasi Telegram dihapus. Notifikasi nonaktif." });
  };

  return (
    <section className="panel">
      <span className="eyebrow">Bot Telegram</span>
      <p className="muted" style={{ margin: "6px 0 0" }}>
        Order baru dan bukti pembayaran yang masuk dikirim ke chat Telegram tujuan. Bukti bayar hanya berupa
        ringkasan tagihan, tanpa file bukti dan tanpa data rekening. Bila Telegram gagal atau belum diatur,
        order dan pembayaran tetap jalan seperti biasa.
      </p>
      {status ? (
        <dl className="ai-config-grid">
          <div>
            <dt>Status</dt>
            <dd>
              {status.configured
                ? status.connected
                  ? `Terhubung${status.botUsername ? ` · @${status.botUsername}` : ""}`
                  : "Terkonfigurasi, koneksi bot belum terverifikasi"
                : "Belum terkonfigurasi"}
            </dd>
          </div>
          <div>
            <dt>Token bot</dt>
            <dd className="mono">{status.hasToken ? status.tokenMasked : "Belum diisi"}</dd>
          </div>
          <div>
            <dt>Chat ID tujuan</dt>
            <dd className="mono">{status.hasChatId ? status.chatIdMasked : "Belum diisi"}</dd>
          </div>
          <div>
            <dt>Terakhir diubah</dt>
            <dd>{status.updatedBy ? `${status.updatedBy}${status.updatedAt ? ` · ${fmtTime(status.updatedAt)}` : ""}` : "—"}</dd>
          </div>
        </dl>
      ) : (
        <p className="muted">Memuat status Telegram…</p>
      )}
      {status?.error && (
        <p className="ai-note warn" role="status">
          Koneksi bot bermasalah: {status.error}
        </p>
      )}
      <div className="pay-settings">
        <div className="field">
          <label className="label" htmlFor="tg-token">Token bot dari @BotFather</label>
          <input
            id="tg-token"
            className="input mono"
            type="password"
            value={botToken}
            onChange={(e) => setBotToken(e.target.value)}
            placeholder={status?.hasToken ? `Tersimpan ${status.tokenMasked} — isi hanya untuk mengganti` : "Tempel token bot di sini"}
            autoComplete="off"
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="tg-chat">Chat ID tujuan</label>
          <input
            id="tg-chat"
            className="input mono"
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
            placeholder={status?.hasChatId ? `Tersimpan ${status.chatIdMasked} — isi hanya untuk mengganti` : "Angka chat ID, atau pakai Deteksi di bawah"}
            autoComplete="off"
            inputMode="numeric"
          />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="btn btn-ink btn-noico" disabled={!!busy} onClick={save}>
          {busy === "save" ? "Menyimpan…" : "Simpan"}
        </button>
        <button type="button" className="btn btn-ghost btn-noico" disabled={!!busy || !status?.hasToken} onClick={detect}>
          {busy === "detect" ? "Mendeteksi…" : "Deteksi chat ID dari Start"}
        </button>
        <button type="button" className="btn btn-ghost btn-noico" disabled={!!busy || !status?.configured} onClick={test}>
          {busy === "test" ? "Mengirim tes…" : "Tes kirim"}
        </button>
        {(status?.hasToken || status?.hasChatId) && (
          <button type="button" className="btn btn-ghost btn-noico" disabled={!!busy} onClick={clearAll}>
            Hapus konfigurasi
          </button>
        )}
      </div>
      {note && (
        <p className={note.ok ? "ai-note ok" : "ai-note warn"} role="status">
          {note.text}
        </p>
      )}
      <p className="muted" style={{ marginTop: 14, fontSize: 13 }}>
        Urutan pasang: buat bot lewat @BotFather, tempel tokennya di sini lalu Simpan, buka bot itu di Telegram
        dan tekan Start, kembali ke sini tekan Deteksi chat ID dari Start, terakhir Tes kirim. Token tidak pernah
        ditampilkan utuh lagi sesudah tersimpan.
      </p>
    </section>
  );
}

function AdminAiFallback() {
  const { adminAiProviders, adminTestAiProvider } = useStore();
  const toast = useToast();
  const [providers, setProviders] = useState<AiProviderStatus[] | null>(null);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const load = async () => {
    const r = await adminAiProviders();
    if (r.ok && r.providers) setProviders(r.providers);
    else if (r.error) toast(r.error, "error");
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const test = async (p: AiProviderStatus) => {
    setBusy(p.id);
    const r = await adminTestAiProvider(p.id);
    setBusy("");
    if (r.providers) setProviders(r.providers);
    setNote(
      r.ok
        ? { ok: true, text: `Tes ${p.label} ok${r.httpStatus ? ` (HTTP ${r.httpStatus})` : ""}. Model merespons.` }
        : { ok: false, text: r.error || `Tes ${p.label} gagal.` },
    );
  };

  return (
    <section className="panel">
      <span className="eyebrow">Provider AI narator</span>
      <p className="muted" style={{ margin: "6px 0 0" }}>
        Urutan generate narator: Utama, lalu Cadangan 1, lalu Cadangan 2 dalam job yang sama bila provider
        sebelumnya kena batas (HTTP 429), error 5xx, timeout, atau respons kosong. Kegagalan provider tidak
        menghabiskan jatah generate. Provider kena 429 masuk cooldown dan dilewati sementara. API key hanya
        di env server, tidak tampil di panel ini dan jangan dikirim lewat chat.
      </p>
      {providers ? (
        <div style={{ display: "grid", gap: 16, marginTop: 16 }}>
          {providers.map((p) => (
            <div key={p.id} className="panel" style={{ margin: 0 }}>
              <div className="ai-config-head">
                <div>
                  <span className="eyebrow">{p.label}</span>
                  <p className="muted" style={{ margin: "6px 0 0" }}>
                    {p.configured
                      ? "Terkonfigurasi"
                      : p.partial
                        ? `Belum lengkap — kurang ${p.missing.join(", ")}`
                        : `Belum terkonfigurasi — isi ${p.envBase} + ${p.envKey} di env server`}
                    {p.cooldownUntil ? ` · cooldown sampai ${fmtTime(p.cooldownUntil)}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost btn-noico"
                  disabled={!!busy || !p.configured}
                  onClick={() => test(p)}
                >
                  {busy === p.id ? "Mengetes…" : `Tes ${p.label}`}
                </button>
              </div>
              <dl className="ai-config-grid">
                <div><dt>Base URL</dt><dd className="mono">{p.baseUrl || "—"}</dd></div>
                <div><dt>Model</dt><dd className="mono">{p.model ? `${p.model}${p.modelFromMain ? " (ikut model utama)" : ""}` : "—"}</dd></div>
                <div>
                  <dt>Terakhir berhasil</dt>
                  <dd>{p.lastOkAt ? fmtTime(p.lastOkAt) : "Belum pernah"}</dd>
                </div>
                <div>
                  <dt>Terakhir gagal</dt>
                  <dd>{p.lastFailAt ? `${fmtTime(p.lastFailAt)}${p.lastStatus ? ` · HTTP ${p.lastStatus}` : ""}` : "Belum pernah"}</dd>
                </div>
              </dl>
              {p.lastError && (
                <p className="ai-note warn" role="status">Error terakhir: {p.lastError}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="muted">Memuat status provider AI…</p>
      )}
      {note && (
        <p className={note.ok ? "ai-note ok" : "ai-note warn"} role="status">
          {note.text}
        </p>
      )}
      <p className="muted" style={{ marginTop: 14, fontSize: 13 }}>
        Cara mengisi cadangan: tambahkan di env server AI_FALLBACK_1_BASE_URL, AI_FALLBACK_1_API_KEY, dan
        AI_FALLBACK_1_MODEL (model boleh kosong, ikut AI_TEXT_MODEL), begitu juga AI_FALLBACK_2_* untuk slot
        kedua, lalu restart service. Slot kosong dilewati. Sesudah restart, kembali ke tab ini dan tekan Tes
        pada provider yang baru diisi.
      </p>
    </section>
  );
}

function AdminPayments() {
  const { adminPayments, adminSavePaymentSettings, adminApprovePayment, adminRejectPayment } = useStore();
  const toast = useToast();
  const [settings, setSettings] = useState<PaymentSettings>({ bankName: "", accountNumber: "", accountName: "" });
  // Nilai terakhir dari server. Draft form (settings) hanya disinkronkan dari
  // server bila admin tidak sedang mengedit, supaya polling 10 detik tidak
  // menimpa ketikan yang belum disimpan.
  const [savedSettings, setSavedSettings] = useState<PaymentSettings>({ bankName: "", accountNumber: "", accountName: "" });
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const savedRef = useRef(savedSettings);
  savedRef.current = savedSettings;
  const settingsFocusedRef = useRef(false);
  const settingsDirty =
    settings.bankName !== savedSettings.bankName ||
    settings.accountNumber !== savedSettings.accountNumber ||
    settings.accountName !== savedSettings.accountName;
  const [ready, setReady] = useState(false);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filter, setFilter] = useState<Payment["status"] | "">("");
  const [busy, setBusy] = useState(false);
  const [rejectId, setRejectId] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  const load = async (status = filter) => {
    const r = await adminPayments(status || undefined);
    if (r.ok) {
      if (r.settings) {
        const draft = settingsRef.current;
        const saved = savedRef.current;
        const dirty =
          draft.bankName !== saved.bankName ||
          draft.accountNumber !== saved.accountNumber ||
          draft.accountName !== saved.accountName;
        setSavedSettings(r.settings);
        if (!dirty && !settingsFocusedRef.current) setSettings(r.settings);
      }
      setReady(!!r.paymentReady);
      setPayments(r.payments || []);
    } else if (r.error) toast(r.error, "error");
  };
  useEffect(() => {
    load();
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 10000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const saveSettings = async () => {
    if (
      !window.confirm(
        settings.bankName.trim()
          ? "Simpan rekening pembayaran ini? Checkout beli kredit langsung aktif memakai rekening tersebut."
          : "Kosongkan rekening dan nonaktifkan checkout beli kredit?",
      )
    )
      return;
    setBusy(true);
    const r = await adminSavePaymentSettings(settings);
    setBusy(false);
    if (!r.ok) {
      toast(r.error || "Gagal menyimpan rekening.", "error");
      return;
    }
    if (r.settings) {
      setSavedSettings(r.settings);
      setSettings(r.settings);
    }
    toast(r.paymentReady ? "Rekening tersimpan, checkout aktif." : "Checkout dinonaktifkan.");
    load();
  };

  const approve = async (pay: Payment) => {
    if (!window.confirm(`Setujui ${pay.id}? ${pay.credits} kredit langsung masuk ke ${pay.username}. Pastikan transfer ${rupiahAdmin(pay.totalAmount)} sudah masuk.`)) return;
    setBusy(true);
    const r = await adminApprovePayment(pay.id);
    setBusy(false);
    if (!r.ok) {
      toast(r.error || "Gagal menyetujui.", "error");
      return;
    }
    toast(`${pay.id} disetujui, kredit masuk.`);
    load();
  };

  const reject = async (pay: Payment) => {
    if (!rejectReason.trim()) {
      toast("Alasan penolakan wajib diisi.", "error");
      return;
    }
    setBusy(true);
    const r = await adminRejectPayment(pay.id, rejectReason.trim());
    setBusy(false);
    if (!r.ok) {
      toast(r.error || "Gagal menolak.", "error");
      return;
    }
    setRejectId("");
    setRejectReason("");
    toast(`${pay.id} ditolak.`);
    load();
  };

  return (
    <>
      <section className="panel">
        <span className="eyebrow">Rekening pembayaran</span>
        <p className="muted" style={{ margin: "6px 0 0" }}>
          {ready
            ? "Checkout beli kredit aktif memakai rekening di bawah. Tagihan yang sudah dibuat tetap memakai rekening saat tagihan dibuat."
            : "Checkout beli kredit nonaktif sampai bank, nomor rekening, dan nama pemilik diisi lengkap di sini."}
        </p>
        <div
          className="pay-settings"
          onFocus={() => {
            settingsFocusedRef.current = true;
          }}
          onBlur={() => {
            settingsFocusedRef.current = false;
          }}
        >
          <div className="field">
            <label className="label" htmlFor="pay-bank">Nama bank</label>
            <input id="pay-bank" className="input" value={settings.bankName} onChange={(e) => setSettings({ ...settings, bankName: e.target.value })} placeholder="mis. BCA / BRI / DANA" autoComplete="off" />
          </div>
          <div className="field">
            <label className="label" htmlFor="pay-account">Nomor rekening</label>
            <input id="pay-account" className="input mono" value={settings.accountNumber} onChange={(e) => setSettings({ ...settings, accountNumber: e.target.value })} placeholder="Nomor rekening tujuan" autoComplete="off" inputMode="numeric" />
          </div>
          <div className="field">
            <label className="label" htmlFor="pay-owner">Nama pemilik</label>
            <input id="pay-owner" className="input" value={settings.accountName} onChange={(e) => setSettings({ ...settings, accountName: e.target.value })} placeholder="Nama sesuai rekening" autoComplete="off" />
          </div>
        </div>
        <button type="button" className="btn btn-ink btn-noico" disabled={busy} onClick={saveSettings}>
          Simpan rekening
        </button>
        {settingsDirty && (
          <p className="muted" style={{ marginTop: 10, fontSize: 13 }}>
            Ada perubahan belum disimpan. Isianmu tidak akan tertimpa pembaruan otomatis sebelum kamu menekan Simpan rekening.
          </p>
        )}
        {savedSettings.updatedBy && (
          <p className="muted" style={{ marginTop: 10, fontSize: 13 }}>
            Terakhir diubah {savedSettings.updatedBy}
            {savedSettings.updatedAt ? ` · ${fmtTime(savedSettings.updatedAt)}` : ""}. Kosongkan ketiganya lalu simpan untuk menonaktifkan checkout.
          </p>
        )}
      </section>

      <section className="panel" style={{ marginTop: 22 }}>
        <span className="eyebrow">Tagihan kredit</span>
        <div className="admin-tabs" style={{ marginTop: 14, maxWidth: 640 }} role="tablist" aria-label="Filter pembayaran">
          {(
            [
              ["", "Semua"],
              ["menunggu", "Menunggu"],
              ["disetujui", "Disetujui"],
              ["ditolak", "Ditolak"],
              ["kedaluwarsa", "Kedaluwarsa"],
            ] as [Payment["status"] | "", string][]
          ).map(([k, label]) => (
            <button key={k || "semua"} type="button" role="tab" aria-selected={filter === k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>
              {label}
            </button>
          ))}
        </div>
        {payments.length === 0 ? (
          <p className="muted" style={{ marginTop: 18 }}>Belum ada tagihan pada filter ini.</p>
        ) : (
          <div className="pay-history" style={{ marginTop: 8 }}>
            {payments.map((pay) => (
              <article className="pay-row" key={pay.id}>
                <div>
                  <b>
                    {pay.id} · {pay.username} · {pay.credits} kredit{pay.promo ? " · Promo Christmas" : ""}
                  </b>
                  <span>
                    Total {rupiahAdmin(pay.totalAmount)} (harga {rupiahAdmin(pay.baseAmount)} + kode unik {pay.uniqueCode}) ·{" "}
                    {fmtTime(pay.createdAt)} · berlaku sampai {fmtTime(pay.expiresAt)}
                    {pay.hasProof ? " · bukti sudah upload" : " · bukti belum upload"}
                    {pay.status === "ditolak" && pay.rejectReason ? ` · ditolak: ${pay.rejectReason}` : ""}
                    {pay.reviewedBy ? ` · ditinjau ${pay.reviewedBy}` : ""}
                  </span>
                  {pay.hasProof && pay.analysis && (
                    <span className="pay-analysis">
                      <i className={`pay-dot ${pay.analysis.status === "match" ? "green" : pay.analysis.status === "beda" || pay.analysis.status === "dobel" ? "red" : "yellow"}`} />
                      <span>
                        {pay.analysis.status === "match" && "Bukti cocok"}
                        {pay.analysis.status === "beda" && "Bukti berbeda"}
                        {pay.analysis.status === "dobel" && `Bukti dobel, sama persis dengan ${pay.analysis.duplicateOf}`}
                        {pay.analysis.status === "tak-terbaca" && "Bukti belum terbaca mesin"}
                        {" · nominal "}
                        {pay.analysis.amount.state === "hijau"
                          ? `cocok ${rupiahAdmin(pay.analysis.amount.expected)}`
                          : pay.analysis.amount.found.length
                            ? `terbaca ${pay.analysis.amount.found.map(rupiahAdmin).join(", ")}`
                            : "tidak terbaca"}
                        {" · rekening "}
                        {pay.analysis.account.foundFull ? "cocok penuh" : pay.analysis.account.foundTail ? "akhir cocok" : "tidak ditemukan"}
                        {" · tanggal "}
                        {pay.analysis.date.found ? fmtTime(pay.analysis.date.found) : "tidak terbaca"}
                        {pay.analysis.reference ? ` · ref ${pay.analysis.reference}` : ""}
                        {` · ${pay.analysis.method}`}
                        {" — penanda saja, keputusan tetap admin."}
                      </span>
                    </span>
                  )}
                  {rejectId === pay.id && (
                    <span style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                      <input
                        className="input"
                        style={{ flex: 1, minWidth: 220 }}
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Alasan penolakan, tampil ke pengguna"
                      />
                      <button type="button" className="btn btn-sm btn-ink btn-noico" disabled={busy} onClick={() => reject(pay)}>
                        Tolak tagihan
                      </button>
                      <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy} onClick={() => setRejectId("")}>
                        Batal
                      </button>
                    </span>
                  )}
                </div>
                <span className={`badge ${pay.status === "disetujui" ? "done" : pay.status === "ditolak" ? "failed" : "queue"}`}>
                  {PAY_STATUS_LABEL[pay.status]}
                </span>
                {pay.hasProof && (
                  <a className="btn btn-sm btn-ghost btn-noico" href={`/api/admin/payments/${pay.id}/proof`} target="_blank" rel="noreferrer">
                    Lihat bukti
                  </a>
                )}
                {pay.status === "menunggu" && (
                  <>
                    <button type="button" className="btn btn-sm btn-ink btn-noico" disabled={busy || !pay.hasProof} onClick={() => approve(pay)}>
                      Setujui
                    </button>
                    <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy} onClick={() => { setRejectId(pay.id); setRejectReason(""); }}>
                      Tolak
                    </button>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

const CAMPAIGN_STATUS_LABEL: Record<CampaignSubmission["status"], string> = {
  menunggu: "Menunggu",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
};

function AdminCampaign() {
  const { adminCampaign, adminApproveCampaign, adminRejectCampaign, adminBonusCampaign } = useStore();
  const toast = useToast();
  const [reward, setReward] = useState(20);
  const [submissions, setSubmissions] = useState<CampaignSubmission[]>([]);
  const [filter, setFilter] = useState<CampaignSubmission["status"] | "">("");
  const [busy, setBusy] = useState(false);
  const [rejectId, setRejectId] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [bonusId, setBonusId] = useState("");
  const [bonusAmount, setBonusAmount] = useState("");
  const [bonusReason, setBonusReason] = useState("");
  // Kunci idempoten dibuat sekali saat form bonus dibuka; klik dobel memakai
  // kunci yang sama sehingga server tidak menggandakan bonus yang sama.
  const bonusKeyRef = useRef("");

  const load = async (status = filter) => {
    const r = await adminCampaign(status || undefined);
    if (r.ok) {
      if (r.reward) setReward(r.reward);
      setSubmissions(r.submissions || []);
    } else if (r.error) toast(r.error, "error");
  };
  useEffect(() => {
    load();
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 10000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const approve = async (sub: CampaignSubmission) => {
    if (!window.confirm(`Setujui ${sub.id}? ${reward} kredit langsung masuk ke ${sub.username}. Pastikan postingannya publik, videonya hasil Neuraly Studio, dan ulasannya menyebut Neuraly Studio.`)) return;
    setBusy(true);
    const r = await adminApproveCampaign(sub.id);
    setBusy(false);
    if (!r.ok) {
      toast(r.error || "Gagal menyetujui.", "error");
      return;
    }
    toast(r.already ? `${sub.id} sudah disetujui sebelumnya, kredit tidak ditambah lagi.` : `${sub.id} disetujui, +${reward} kredit. Saldo ${sub.username} sekarang ${r.submission?.userCredits ?? "-"}.`);
    load();
  };

  const reject = async (sub: CampaignSubmission) => {
    if (!rejectReason.trim()) {
      toast("Alasan penolakan wajib diisi.", "error");
      return;
    }
    setBusy(true);
    const r = await adminRejectCampaign(sub.id, rejectReason.trim());
    setBusy(false);
    if (!r.ok) {
      toast(r.error || "Gagal menolak.", "error");
      return;
    }
    setRejectId("");
    setRejectReason("");
    toast(`${sub.id} ditolak, 0 kredit.`);
    load();
  };

  const openBonus = (sub: CampaignSubmission) => {
    setBonusId(sub.id);
    setBonusAmount("");
    setBonusReason("");
    bonusKeyRef.current =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `bonus-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  };

  const giveBonus = async (sub: CampaignSubmission) => {
    const amount = Number(bonusAmount);
    if (!Number.isInteger(amount) || amount < 1 || amount > 10000) {
      toast("Jumlah bonus harus bilangan bulat 1 sampai 10000.", "error");
      return;
    }
    if (!bonusReason.trim()) {
      toast("Alasan bonus wajib diisi.", "error");
      return;
    }
    if (!window.confirm(`Beri bonus +${amount} kredit ke ${sub.username} untuk ${sub.id}? Alasan: ${bonusReason.trim()}`)) return;
    setBusy(true);
    const r = await adminBonusCampaign(sub.id, amount, bonusReason.trim(), bonusKeyRef.current);
    setBusy(false);
    if (!r.ok) {
      toast(r.error || "Gagal memberi bonus.", "error");
      return;
    }
    setBonusId("");
    toast(r.already ? "Bonus ini sudah tercatat, kredit tidak ditambah lagi." : `Bonus +${amount} kredit masuk. Saldo ${sub.username} sekarang ${r.submission?.userCredits ?? "-"}.`);
    load();
  };

  return (
    <section className="panel">
      <span className="eyebrow">Campaign kredit gratis</span>
      <p className="muted" style={{ margin: "6px 0 0" }}>
        Submission link postingan terbaru paling atas. Setujui memberi +{reward} kredit tepat sekali; tolak wajib alasan
        dan 0 kredit. Bonus tambahan hanya untuk submission Disetujui, wajib jumlah dan alasan, tercatat di audit.
      </p>
      <div className="admin-tabs" style={{ marginTop: 14, maxWidth: 520 }} role="tablist" aria-label="Filter campaign">
        {(
          [
            ["", "Semua"],
            ["menunggu", "Menunggu"],
            ["disetujui", "Disetujui"],
            ["ditolak", "Ditolak"],
          ] as [CampaignSubmission["status"] | "", string][]
        ).map(([k, label]) => (
          <button key={k || "semua"} type="button" role="tab" aria-selected={filter === k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>
            {label}
          </button>
        ))}
      </div>
      {submissions.length === 0 ? (
        <p className="muted" style={{ marginTop: 18 }}>Belum ada submission pada filter ini.</p>
      ) : (
        <div className="pay-history" style={{ marginTop: 8 }}>
          {submissions.map((sub) => (
            <article className="pay-row" key={sub.id}>
              <div>
                <b>
                  {sub.id} · {sub.username} · {sub.platformLabel}
                </b>
                <span className="campaign-link">
                  <a href={sub.url} target="_blank" rel="noopener noreferrer">
                    {sub.url}
                  </a>
                </span>
                <span>
                  {fmtTime(sub.createdAt)}
                  {sub.status === "disetujui" && ` · +${sub.rewardCredits} kredit${sub.bonusCredits ? ` · bonus ${sub.bonusCredits} kredit` : ""}`}
                  {sub.status === "ditolak" && sub.rejectReason ? ` · ditolak: ${sub.rejectReason}` : ""}
                  {sub.reviewedBy ? ` · ditinjau ${sub.reviewedBy}` : ""}
                  {sub.userCredits !== null && sub.userCredits !== undefined ? ` · saldo user ${sub.userCredits} kredit` : ""}
                </span>
                {sub.bonuses.map((b, i) => (
                  <span key={i}>
                    Bonus +{b.amount} kredit · {fmtTime(b.at)}
                    {b.by ? ` · oleh ${b.by}` : ""} · {b.reason}
                  </span>
                ))}
                {rejectId === sub.id && (
                  <span style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    <input
                      className="input"
                      style={{ flex: 1, minWidth: 220 }}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Alasan penolakan, tampil ke pengguna"
                    />
                    <button type="button" className="btn btn-sm btn-ink btn-noico" disabled={busy} onClick={() => reject(sub)}>
                      Tolak submission
                    </button>
                    <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy} onClick={() => setRejectId("")}>
                      Batal
                    </button>
                  </span>
                )}
                {bonusId === sub.id && (
                  <span style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                    <input
                      className="input"
                      style={{ width: 130 }}
                      value={bonusAmount}
                      onChange={(e) => setBonusAmount(e.target.value)}
                      placeholder="Jumlah"
                      inputMode="numeric"
                    />
                    <input
                      className="input"
                      style={{ flex: 1, minWidth: 220 }}
                      value={bonusReason}
                      onChange={(e) => setBonusReason(e.target.value)}
                      placeholder="Alasan bonus, tampil ke pengguna dan audit"
                    />
                    <button type="button" className="btn btn-sm btn-ink btn-noico" disabled={busy} onClick={() => giveBonus(sub)}>
                      Beri bonus
                    </button>
                    <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy} onClick={() => setBonusId("")}>
                      Batal
                    </button>
                  </span>
                )}
              </div>
              <span className={`badge ${sub.status === "disetujui" ? "done" : sub.status === "ditolak" ? "failed" : "queue"}`}>
                {CAMPAIGN_STATUS_LABEL[sub.status]}
              </span>
              {sub.status === "menunggu" && (
                <>
                  <button type="button" className="btn btn-sm btn-ink btn-noico" disabled={busy} onClick={() => approve(sub)}>
                    Setujui +{reward}
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy} onClick={() => { setRejectId(sub.id); setRejectReason(""); }}>
                    Tolak
                  </button>
                </>
              )}
              {sub.status === "disetujui" && (
                <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy} onClick={() => openBonus(sub)}>
                  Bonus
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function AdminUsers() {
  const { user: me, adminUsers, adminAddCredit, adminSetBan, adminAudit } = useStore();
  const [q, setQ] = useState("");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");
  const [forms, setForms] = useState<Record<string, { amount: string; reason: string }>>({});
  const [detail, setDetail] = useState("");

  const load = async (query: string) => {
    const [u, a] = await Promise.all([adminUsers(query), adminAudit()]);
    if (u.ok && u.users) setUsers(u.users);
    else if (u.error) setMsg(u.error);
    if (a.ok && a.audit) setAudit(a.audit);
  };
  useEffect(() => {
    load("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const form = (username: string) => forms[username] || { amount: "10", reason: "" };
  const setForm = (username: string, patch: Partial<{ amount: string; reason: string }>) =>
    setForms((cur) => ({ ...cur, [username]: { ...form(username), ...patch } }));

  const addCredit = async (u: AdminUser) => {
    const f = form(u.username);
    const amount = Number(f.amount);
    if (!Number.isInteger(amount) || amount < 1) return setMsg("Jumlah kredit harus bilangan bulat positif.");
    if (!f.reason.trim()) return setMsg("Alasan tambah kredit wajib diisi.");
    if (!window.confirm(`Tambah ${amount} kredit ke ${u.email || u.username}? Saldo ${u.credits} menjadi ${u.credits + amount}.`)) return;
    setBusy(u.username);
    const r = await adminAddCredit(u.username, amount, f.reason.trim());
    setBusy("");
    if (!r.ok) return setMsg(r.error || "Gagal menambah kredit.");
    setMsg(`Kredit ${u.email || u.username} sekarang ${r.user?.credits}.`);
    setForm(u.username, { reason: "" });
    load(q);
  };

  const setBan = async (u: AdminUser) => {
    const banned = !u.banned;
    const label = u.email || u.username;
    if (!window.confirm(banned ? `Blokir ${label}? Akun tidak bisa masuk atau membuat order, sesi lamanya diputus.` : `Cabut blokir ${label}? Akun bisa masuk dan order lagi.`)) return;
    setBusy(u.username);
    const r = await adminSetBan(u.username, banned, banned ? "Diblokir dari panel admin." : "Blokir dicabut dari panel admin.");
    setBusy("");
    if (!r.ok) return setMsg(r.error || "Gagal mengubah status blokir.");
    setMsg(banned ? `${label} diblokir.` : `Blokir ${label} dicabut.`);
    load(q);
  };

  return (
    <section className="panel admin-users">
      <div className="ai-config-head">
        <div>
          <span className="eyebrow">Pengguna</span>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            Cari pengguna, tambah kredit sesudah pembayaran terverifikasi, atau blokir akun yang melanggar. Semua tindakan tercatat di audit log.
          </p>
        </div>
        <form
          className="admin-user-search"
          onSubmit={(e) => {
            e.preventDefault();
            load(q);
          }}
        >
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, email, username" aria-label="Cari pengguna" />
          <button type="submit" className="btn btn-sm btn-ghost btn-noico">Cari</button>
        </form>
      </div>
      {msg && <p className="ai-note" role="status">{msg}</p>}
      {users.length ? (
        <div className="admin-user-list">
          {users.map((u) => (
            <article key={u.username} className={`admin-user ${u.banned ? "banned" : ""}`}>
              <div className="admin-user-main">
                <b>{u.name || u.username}</b>
                {u.isAdmin && <span className="badge">Admin</span>}
                {u.banned && <span className="badge st-gagal">Diblokir</span>}
                {u.deviceFlag && <span className="badge st-diproses">{u.freeCreditDeniedReason === "ip" ? "IP sama" : "Perangkat sama"}</span>}
                <span className="muted">{u.email || u.username}</span>
                <span className="muted">
                  Saldo <b>{u.credits} kredit</b> · {u.orderCount} order
                  {u.createdAt ? ` · bergabung ${fmtTime(u.createdAt)}` : ""}
                </span>
              </div>
              <div className="admin-user-actions">
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={form(u.username).amount}
                  onChange={(e) => setForm(u.username, { amount: e.target.value })}
                  aria-label={`Jumlah kredit untuk ${u.username}`}
                />
                <input
                  value={form(u.username).reason}
                  onChange={(e) => setForm(u.username, { reason: e.target.value })}
                  placeholder="Alasan, mis. beli 10 kredit terverifikasi"
                  aria-label={`Alasan tambah kredit ${u.username}`}
                />
                <button type="button" className="btn btn-sm btn-ink btn-noico" disabled={busy === u.username} onClick={() => addCredit(u)}>
                  Tambah kredit
                </button>
                <button type="button" className="btn btn-sm btn-ghost btn-noico" onClick={() => setDetail(detail === u.username ? "" : u.username)}>
                  {detail === u.username ? "Tutup rincian" : "Rincian"}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-ghost btn-noico"
                  disabled={busy === u.username || u.username === me?.username || (u.isAdmin && !u.banned)}
                  title={u.username === me?.username ? "Tidak bisa memblokir akun sendiri" : u.isAdmin && !u.banned ? "Akun admin tidak bisa diblokir" : undefined}
                  onClick={() => setBan(u)}
                >
                  {u.banned ? "Cabut blokir" : "Blokir"}
                </button>
              </div>
              {detail === u.username && (
                <div className="admin-user-detail muted">
                  {u.deviceFlag ? (
                    <p>
                      Alasan tanda: {u.freeCreditDeniedReason === "ip"
                        ? "jaringan/IP ini sudah pernah dipakai akun lain untuk klaim kredit gratis dalam 30 hari (bisa wajar di Wi-Fi bersama/NAT)"
                        : "perangkat/browser ini sudah pernah dipakai akun lain untuk klaim kredit gratis"}
                      {u.freeCreditDenied ? ", jadi akun ini masuk tanpa kredit gratis — tambah kredit manual bila pengguna sah" : ""}. Akun terkait:{" "}
                      <b>{(u.deviceSharedWith || []).join(", ") || "-"}</b>. Tanda ini hanya untuk ditinjau manual, tidak ada blokir otomatis.
                    </p>
                  ) : (
                    <p>Tidak ada tanda perangkat sama untuk akun ini.</p>
                  )}
                  <p>
                    Klaim perangkat pertama: {u.deviceClaimAt ? fmtTime(u.deviceClaimAt) : "-"} · Bergabung:{" "}
                    {u.createdAt ? fmtTime(u.createdAt) : "-"} · Login terakhir: {u.lastLoginAt ? fmtTime(u.lastLoginAt) : "-"}
                  </p>
                  <p>
                    Saldo {u.credits} kredit · {u.orderCount} order · IP hash daftar {u.signupIpHash || "-"} · IP hash terakhir{" "}
                    {u.lastIpHash || "-"}
                    {u.sameIpWith && u.sameIpWith.length ? ` · IP sama dengan: ${u.sameIpWith.join(", ")} (sinyal saja, IP bisa berbagi wajar)` : ""}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <p className="muted">Tidak ada pengguna yang cocok.</p>
      )}
      {audit.length > 0 && (
        <div className="admin-audit">
          <span className="eyebrow">Audit log terbaru</span>
          <ul>
            {audit.slice(0, 20).map((a, i) => (
              <li key={`${a.at}-${i}`}>
                <span className="muted">{fmtTime(a.at)}</span> <b>{a.action}</b> {a.target} oleh {a.by}
                {a.detail ? <span className="muted"> — {a.detail}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

const AI_STATUS_LABEL: Record<string, string> = {
  idle: "Belum jalan", generating: "Sedang dibuat…", ready: "Siap", error: "Gagal", manual: "Manual (AI belum terkonfigurasi)",
};
const RESEARCH_LABEL: Record<string, string> = {
  idle: "Belum riset", searching: "Sedang riset…", ready: "Sumber siap", error: "Riset gagal",
  skipped: "Tanpa riset search", thin: "Sumber tipis",
};

function AdminRevisionCard({ order, revision }: { order: Order; revision: Revision }) {
  const { adminRevision, fetchRevisionPackage, refresh } = useStore();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [depth, setDepth] = useState(revision.depth || "assess");
  const [pkg, setPkg] = useState("");
  const [link, setLink] = useState("");
  const [draft, setDraft] = useState(revision.ai?.narrator || "");
  const ai = revision.ai;
  const aiBusy = ai?.status === "generating" || ai?.research.status === "searching" || ai?.ttsStatus === "generating";
  useEffect(() => { setDepth(revision.depth || "assess"); }, [revision.depth]);
  useEffect(() => { if (ai?.narrator) setDraft(ai.narrator); }, [ai?.narrator]);
  useEffect(() => {
    if (revision.status === "diproses") fetchRevisionPackage(order.id, revision.id).then((r) => { if (r.ok && r.package) setPkg(r.package); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision.status, ai?.updatedAt, ai?.ttsStatus]);
  useEffect(() => {
    if (!aiBusy) return;
    const t = setInterval(() => { refresh(); }, 4000);
    return () => clearInterval(t);
  }, [aiBusy, refresh]);
  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string) => {
    if (busy) return;
    setBusy(true);
    const r = await fn();
    setBusy(false);
    toast(r.ok ? okMsg : r.error || "Gagal.", r.ok ? undefined : "error");
  };
  const act = (action: string, body?: unknown) => adminRevision(order.id, revision.id, action, body);
  return (
    <div className="panel" style={{ marginTop: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <h2 className="h3" style={{ margin: 0 }}>Buat ulang · Versi {revision.targetVersion}</h2>
        <span className="badge queue">{revision.statusLabel}</span>
      </div>
      <dl className="dl" style={{ marginTop: 16 }}>
        <div><dt>Kategori</dt><dd>{revision.categoryLabel}</dd></div>
        <div><dt>Catatan user</dt><dd>{revision.note || "-"}</dd></div>
        <div><dt>Kredit</dt><dd>{revision.creditLabel || (revision.free ? "Gratis" : `${revision.cost} kredit`)}</dd></div>
        <div><dt>Kedalaman</dt><dd>{revision.depthLabel || revision.depth}</dd></div>
        <div><dt>Diminta</dt><dd>{fmtTime(revision.createdAt)}</dd></div>
        {revision.rejectReason && <div><dt>Alasan tolak</dt><dd>{revision.rejectReason}</dd></div>}
      </dl>
      {revision.status === "menunggu" && (
        <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
          <div className="field">
            <label htmlFor={`depth-${revision.id}`}>Kedalaman (bisa diubah sebelum mulai)</label>
            <select id={`depth-${revision.id}`} className="input" value={depth} onChange={(e) => setDepth(e.target.value as NonNullable<Revision["depth"]>)}>
              {REVISION_DEPTHS.map((d) => <option key={d.k} value={d.k}>{d.l}</option>)}
            </select>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-halo" disabled={busy || depth === "assess"} onClick={() => run(() => act("claim", { depth }), "Buat ulang mulai diproses, paket siap.")}>
              <Go>Mulai proses</Go>
            </button>
            <button type="button" className="btn btn-danger btn-noico" disabled={busy} onClick={() => {
              const reason = window.prompt("Alasan menolak buat ulang (wajib, tampil ke user). Kredit/jatah gratis dipulihkan.");
              if (reason && reason.trim()) run(() => act("reject", { reason: reason.trim() }), "Buat ulang ditolak, kredit/jatah dipulihkan.");
            }}>Tolak</button>
          </div>
          {depth === "assess" && <p className="muted">Pilih kedalaman dulu sebelum mulai proses.</p>}
        </div>
      )}
      {revision.status === "diproses" && (
        <div style={{ display: "grid", gap: 20, marginTop: 20 }}>
          {ai && revision.depth !== "render" && (
            <div>
              <p className="muted">
                AI buat ulang: riset {ai.research.status} · narator {ai.status} · percobaan riset {ai.researchAttempts}/{ai.maxAttempts}, narator {ai.attempts}/{ai.maxAttempts}
                {order.voType === "tts" ? `, TTS ${ai.ttsAttempts}/${ai.maxAttempts} (${ai.ttsStatus})` : ""}
              </p>
              {ai.error && <p className="ai-note warn" role="status">{ai.error}</p>}
              {ai.provider && <p className="ai-note ok" role="status">Narator oleh provider {ai.provider === "fallback1" ? "Cadangan 1" : ai.provider === "fallback2" ? "Cadangan 2" : "Utama"}{ai.providerModel ? ` · ${ai.providerModel}` : ""}.{ai.providerNote ? ` ${ai.providerNote}` : ""}</p>}
              {ai.ttsError && <p className="ai-note warn" role="status">TTS: {ai.ttsError}</p>}
              {ai.research.sources.length > 0 && (
                <div className="ai-sources"><b>Sumber riset ({ai.research.sources.length})</b>
                  <ol>{ai.research.sources.map((src) => <li key={src.url}><a className="link" href={src.url} target="_blank" rel="noopener noreferrer">{src.title}</a><span className="muted"> — {src.snippet}</span></li>)}</ol>
                </div>
              )}
              <div className="field" style={{ marginTop: 14 }}>
                <label htmlFor={`narr-${revision.id}`}>Narator buat ulang</label>
                <textarea id={`narr-${revision.id}`} className="textarea" rows={6} value={draft} onChange={(e) => setDraft(e.target.value)} disabled={ai.status === "generating" || order.scriptSource === "own"} readOnly={order.scriptSource === "own"} />
              </div>
              <div className="ai-actions">
                {revision.depth === "full" && order.scriptSource !== "own" && (
                  <>
                    <button type="button" className="btn btn-sm btn-noico" disabled={busy || aiBusy || ai.attempts >= ai.maxAttempts || (ai.failAttempts || 0) >= (ai.maxFailAttempts || 5)} onClick={() => run(() => act("ai/generate"), "Generate narator buat ulang dimulai.")}>Generate narator (sisa {ai.maxAttempts - ai.attempts})</button>
                    <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy || aiBusy || ai.researchAttempts >= ai.maxAttempts} onClick={() => run(() => act("ai/research"), "Riset ulang dimulai.")}>Riset ulang (sisa {ai.maxAttempts - ai.researchAttempts})</button>
                    <button type="button" className="btn btn-sm btn-ghost btn-noico" disabled={busy || aiBusy || !draft.trim() || draft.trim() === ai.narrator.trim()} onClick={() => run(() => act("ai/save", { narrator: draft }), "Narator buat ulang tersimpan.")}>Simpan narator</button>
                  </>
                )}
                {order.voType === "tts" && revision.category === "suara" && (
                  <label className="voice-admin"><span>Suara TTS</span>
                    <select className="voice-select" value={revision.ttsVoice || order.ttsVoice || "Zephyr"} disabled={busy || aiBusy} onChange={(e) => run(() => act("ai/voice", { voice: e.target.value }), `Suara diganti ke ${e.target.value}.`)}>
                      {TTS_VOICES.map((v) => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </label>
                )}
                {order.voType === "tts" && (
                  <button type="button" className="btn btn-sm btn-ink btn-noico" disabled={busy || aiBusy || !ai.narrator.trim() || ai.ttsAttempts >= ai.maxAttempts} onClick={() => run(() => act("ai/tts"), "TTS buat ulang dimulai.")}>Buat TTS (sisa {ai.maxAttempts - ai.ttsAttempts})</button>
                )}
              </div>
              {order.voType === "tts" && ai.ttsStatus === "ready" && ai.ttsFile && (
                <div style={{ marginTop: 14 }}>
                  <audio controls preload="metadata" src={`/admin/vo-ai/${order.id}?revision=${revision.id}&v=${ai.updatedAt || 0}`} style={{ width: "100%" }} />
                  {ai.ttsLink && <p className="muted" style={{ marginTop: 8, wordBreak: "break-all" }}>Link VO buat ulang: <a href={ai.ttsLink} target="_blank" rel="noreferrer" className="mono">{ai.ttsLink}</a></p>}
                </div>
              )}
            </div>
          )}
          <div>
            <h3 className="h3">Paket buat ulang Versi {revision.targetVersion}</h3>
            <p className="muted">Salin ke arena.ai. Selesai otomatis begitu hasil terupload memakai token sekali pakai revisi ini{revision.tokenExpires ? ` (kedaluwarsa ${fmtTime(revision.tokenExpires)})` : ""}.</p>
            <textarea className="pkg" readOnly value={pkg || "Memuat paket dari server…"} />
            <button type="button" className="btn btn-sm" style={{ marginTop: 12 }} disabled={!pkg} onClick={() => { navigator.clipboard?.writeText(pkg); toast("Paket buat ulang tersalin."); }}><Go>Salin paket</Go></button>
          </div>
          <div>
            <h3 className="h3">Atau tempel link hasil Versi {revision.targetVersion}</h3>
            <div className="field" style={{ maxWidth: 640 }}>
              <input className="input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" inputMode="url" />
            </div>
            <button type="button" className="btn btn-ink" style={{ marginTop: 14 }} disabled={busy || !link.trim()} onClick={() => run(() => act("fallback", { link: link.trim() }), `Link Versi ${revision.targetVersion} terpasang.`)}>Pasang link &amp; tandai selesai</button>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="btn btn-danger btn-noico" disabled={busy} onClick={() => {
              const reason = window.prompt("Alasan menolak buat ulang (wajib, tampil ke user). Kredit/jatah gratis dipulihkan.");
              if (reason && reason.trim()) run(() => act("reject", { reason: reason.trim() }), "Buat ulang ditolak, kredit/jatah dipulihkan.");
            }}>Tolak</button>
            <button type="button" className="btn btn-danger btn-noico" disabled={busy} onClick={() => { if (window.confirm("Tandai buat ulang gagal? Kredit/jatah gratis dipulihkan otomatis.")) run(() => act("fail"), "Buat ulang gagal, kredit/jatah dipulihkan."); }}>Gagal</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminOrder({ id }: { id: string }) {
  const { user, orders, refresh, claim, fail, fallbackLink, fetchPackage, aiGenerate, aiResearch, aiSave, aiTts, aiVoice } = useStore();
  const toast = useToast();
  const [pkg, setPkg] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const o = orders.find((x) => x.id === id);
  const ai = o?.ai;
  const aiBusy = ai?.status === "generating" || ai?.research.status === "searching" || ai?.ttsStatus === "generating";

  useEffect(() => {
    if (user?.isAdmin && o?.status === "diproses") {
      fetchPackage(id).then((r) => {
        if (r.ok && r.package) setPkg(r.package);
      });
    }
    // Paket ikut berubah saat narator/TTS selesai, jadi ambil ulang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, o?.status, o?.ai?.updatedAt, o?.ai?.ttsStatus, user?.isAdmin]);

  useEffect(() => {
    if (ai?.narrator) setDraft(ai.narrator);
  }, [ai?.narrator]);

  useEffect(() => {
    if (!aiBusy) return;
    const t = setInterval(() => { refresh(); }, 4000);
    return () => clearInterval(t);
  }, [aiBusy, refresh]);

  if (!user) {
    navigate("/login");
    return null;
  }
  if (!user.isAdmin) return <NotFound code="403" text="Khusus admin." />;
  if (!o) return <NotFound code="404" text="Order tidak ditemukan." />;

  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string) => {
    if (busy) return;
    setBusy(true);
    const r = await fn();
    setBusy(false);
    if (r.ok) toast(okMsg);
    else toast(r.error || "Gagal.", "error");
  };

  return (
    <Page>
      <div className="page-head">
        <div>
          <Link to="/admin" className="back">
            <BackArrow /> Antrean
          </Link>
          <h1>{o.id}</h1>
        </div>
        <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
      </div>

      <div className="panel">
        <dl className="dl">
          <div>
            <dt>User</dt>
            <dd>{o.username}</dd>
          </div>
          <div>
            <dt>Dibuat</dt>
            <dd>{fmtTime(o.createdAt)}</dd>
          </div>
          <div>
            <dt>Topik / naskah</dt>
            <dd>{o.topic}</dd>
          </div>
          <div>
            <dt>Template</dt>
            <dd>{TEMPLATE_LABEL[o.template]}</dd>
          </div>
          {o.templateDesc && (
            <div>
              <dt>Deskripsi template</dt>
              <dd>{o.templateDesc}</dd>
            </div>
          )}
          <div>
            <dt>Branding</dt>
            <dd>{o.brandName ? `${o.brandName} ${o.brandHandle}` : "Tanpa brand (pojok layar bersih)"}</dd>
          </div>
          <div>
            <dt>Rasio · VO</dt>
            <dd>
              {o.ratio} · {o.voType === "tts" ? "TTS server" : o.voFileName || "upload user"}
              {o.voType === "upload" && o.voFileName && (
                <>
                  {" · "}
                  <a className="link" href={`/admin/vo/${o.id}`}>
                    Unduh VO user
                  </a>
                </>
              )}
            </dd>
          </div>
          {o.notes && (
            <div>
              <dt>Catatan</dt>
              <dd>{o.notes}</dd>
            </div>
          )}
          {o.resultLink && (
            <div>
              <dt>Link hasil</dt>
              <dd>
                <a className="link" href={o.resultLink} target="_blank" rel="noopener noreferrer">
                  {o.resultLink}
                </a>
              </dd>
            </div>
          )}
        </dl>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
          {o.status === "menunggu" && (
            <button className="btn btn-halo" disabled={busy} onClick={() => run(() => claim(o.id), `${o.id} diklaim, paket master prompt siap.`)}>
              <Go>Klaim order</Go>
            </button>
          )}
          {(o.status === "menunggu" || o.status === "diproses") && (
            <button
              className="btn btn-danger btn-noico"
              disabled={busy}
              onClick={() => run(() => fail(o.id), "Order ditandai gagal, kredit dikembalikan penuh.")}
            >
              Tandai gagal
            </button>
          )}
          {o.status === "selesai" && o.hasResult && (
            <a className="btn btn-ghost" href={`/orders/${o.id}/download`}>
              <Go>Unduh hasil MP4</Go>
            </a>
          )}
        </div>
      </div>

      {o.status === "diproses" && (
        <div style={{ marginTop: 56, display: "grid", gap: 40 }}>
          {ai && (
            <div className="panel ai-panel">
              <div className="ai-config-head">
                <div>
                  <span className="eyebrow">AI internal</span>
                  <h2 className="h3" style={{ margin: "6px 0 0" }}>Riset &amp; narator</h2>
                </div>
                <span className="badge processing">{AI_STATUS_LABEL[ai.status] || ai.status}</span>
              </div>

              <p className="muted" style={{ marginTop: 14 }}>
                Riset: <b>{RESEARCH_LABEL[ai.research.status] || ai.research.status}</b>
                {ai.research.query ? <> · query “{ai.research.query}”</> : null}
                {" · "}percobaan riset {ai.researchAttempts}/{ai.maxAttempts}, narator {ai.attempts}/{ai.maxAttempts}
                {o.voType === "tts" ? <>, TTS {ai.ttsAttempts}/{ai.maxAttempts} ({AI_STATUS_LABEL[ai.ttsStatus] || ai.ttsStatus})</> : null}
              </p>
              {(ai.research.status === "skipped" || ai.research.status === "error" || ai.research.status === "thin") && (
                <p className="ai-note warn" role="status">
                  {ai.research.status === "skipped" &&
                    (o.scriptSource === "own"
                      ? "Naskah narator dari pengguna sendiri — dipakai persis apa adanya, tanpa riset dan tanpa generate AI. Langsung Buat TTS."
                      : "Tanpa riset search — narator hanya dari topik user, dilarang mengarang fakta. Isi SEARCH_API_KEY di env server untuk riset otomatis.")}
                  {ai.research.status === "error" && `Riset search gagal (${ai.research.error || "tidak diketahui"}). Narator tetap dibuat hanya dari topik user tanpa mengarang fakta.`}
                  {ai.research.status === "thin" && "Hasil riset tipis (kurang dari 2 sumber). Cek narator ekstra hati-hati sebelum dipakai."}
                </p>
              )}
              {ai.error && <p className="ai-note warn" role="status">{ai.error}</p>}
              {ai.provider && (
                <p className="ai-note ok" role="status">
                  Narator oleh provider {ai.provider === "fallback1" ? "Cadangan 1" : ai.provider === "fallback2" ? "Cadangan 2" : "Utama"}{ai.providerModel ? ` · ${ai.providerModel}` : ""}.
                  {ai.providerNote ? ` ${ai.providerNote}` : ""}
                </p>
              )}
              {ai.ttsError && <p className="ai-note warn" role="status">TTS: {ai.ttsError}</p>}

              {ai.research.sources.length > 0 && (
                <div className="ai-sources">
                  <b>Sumber riset ({ai.research.sources.length})</b>
                  <ol>
                    {ai.research.sources.map((src) => (
                      <li key={src.url}>
                        <a className="link" href={src.url} target="_blank" rel="noopener noreferrer">{src.title}</a>
                        <span className="muted"> — {src.snippet}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="field" style={{ marginTop: 18 }}>
                <label htmlFor="ai-narrator">
                  Narator final{o.scriptSource === "own" ? " · naskah sendiri pengguna" : ""}{" "}
                  {draft.trim() ? `· ${draft.trim().split(/\s+/).length} kata` : ""}
                </label>
                <textarea
                  id="ai-narrator"
                  className="textarea"
                  rows={7}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={ai.status === "generating" || ai.research.status === "searching" ? "AI sedang riset/menulis narator…" : "Narator hasil AI muncul di sini, bisa diedit manual."}
                  disabled={ai.status === "generating" || o.scriptSource === "own"}
                  readOnly={o.scriptSource === "own"}
                />
              </div>

              <div className="ai-actions">
                {o.scriptSource !== "own" && (
                  <>
                <button
                  type="button" className="btn btn-sm btn-noico"
                  disabled={busy || aiBusy || ai.attempts >= ai.maxAttempts || (ai.failAttempts || 0) >= (ai.maxFailAttempts || 5)}
                  onClick={() => run(() => aiGenerate(o.id), "Generate narator dimulai, status diperbarui otomatis.")}
                >
                  {ai.attempts > 0 ? `Regenerate narator (sisa ${ai.maxAttempts - ai.attempts})` : "Generate narator"}
                </button>
                <button
                  type="button" className="btn btn-sm btn-ghost btn-noico"
                  disabled={busy || aiBusy || ai.researchAttempts >= ai.maxAttempts}
                  onClick={() => run(() => aiResearch(o.id), "Riset ulang dimulai. Setelah sumber siap, regenerate narator.")}
                >
                  Riset ulang (sisa {ai.maxAttempts - ai.researchAttempts})
                </button>
                <button
                  type="button" className="btn btn-sm btn-ghost btn-noico"
                  disabled={busy || aiBusy || !draft.trim() || draft.trim() === ai.narrator.trim()}
                  onClick={() => run(() => aiSave(o.id, draft), "Narator tersimpan, paket master prompt ikut berubah.")}
                >
                  Simpan narator
                </button>
                  </>
                )}
                {o.voType === "tts" && (
                  <>
                    <label className="voice-admin">
                      <span>Suara TTS</span>
                      <select
                        className="voice-select"
                        value={o.ttsVoice || "Zephyr"}
                        disabled={busy || aiBusy}
                        onChange={(e) => run(() => aiVoice(o.id, e.target.value), `Suara TTS diganti ke ${e.target.value}.`)}
                      >
                        {TTS_VOICES.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button" className="btn btn-sm btn-ink btn-noico"
                      disabled={busy || aiBusy || !ai.narrator.trim() || ai.ttsAttempts >= ai.maxAttempts}
                      onClick={() => run(() => aiTts(o.id), "TTS server dimulai, status diperbarui otomatis.")}
                    >
                      Buat TTS server (sisa {ai.maxAttempts - ai.ttsAttempts})
                    </button>
                  </>
                )}
              </div>

              {o.voType === "tts" && ai.ttsStatus === "ready" && ai.ttsFile && (
                <div style={{ marginTop: 18 }}>
                  <p className="muted" style={{ marginBottom: 8 }}>
                    Audio TTS siap{ai.ttsDurationEstSec ? ` · durasi estimasi ±${ai.ttsDurationEstSec} detik` : ""} · ikut terkirim di paket master prompt.
                  </p>
                  <audio controls preload="metadata" src={`/admin/vo-ai/${o.id}?v=${ai.updatedAt || 0}`} style={{ width: "100%" }} />
                  {ai.ttsLink && (
                    <p className="muted" style={{ marginTop: 8, wordBreak: "break-all" }}>
                      Link VO untuk Arena (sudah ter-attach di paket master prompt):{" "}
                      <a href={ai.ttsLink} target="_blank" rel="noreferrer" className="mono">{ai.ttsLink}</a>
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
          <div>
            <h2 className="h3" style={{ marginBottom: 10 }}>
              Paket master prompt
            </h2>
            <p className="muted" style={{ marginBottom: 18, maxWidth: "70ch" }}>
              Salin paket ini ke arena.ai. Order otomatis selesai begitu hasil render terupload memakai token sekali pakai di dalam paket
              {o.tokenExpires ? ` (kedaluwarsa ${fmtTime(o.tokenExpires)})` : ""}.
            </p>
            <textarea className="pkg" readOnly value={pkg || "Memuat paket dari server…"} id="pkg" />
            <p style={{ marginTop: 16 }}>
              <button
                className="btn btn-sm"
                disabled={!pkg}
                onClick={() => {
                  navigator.clipboard?.writeText(pkg);
                  toast("Paket tersalin ke clipboard.");
                }}
              >
                <Go>Salin paket</Go>
              </button>
            </p>
          </div>

          <div>
            <h2 className="h3" style={{ marginBottom: 10 }}>
              Atau tempel link hasil
            </h2>
            <p className="muted" style={{ marginBottom: 18 }}>
              Bila upload otomatis tidak bisa, pasang link hasil render di sini untuk menyelesaikan order.
            </p>
            <div className="field" style={{ maxWidth: 640 }}>
              <input className="input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" inputMode="url" />
            </div>
            <button
              className="btn btn-ink"
              style={{ marginTop: 18 }}
              disabled={busy || !link.trim()}
              onClick={() => run(() => fallbackLink(o.id, link.trim()), "Link hasil terpasang, order selesai.")}
            >
              <Go>Pasang link &amp; tandai selesai</Go>
            </button>
          </div>
        </div>
      )}
      {(o.revisions || []).length > 0 && (
        <div style={{ marginTop: 40 }}>
          <h2 className="h3">Buat ulang</h2>
          {[...(o.revisions || [])].reverse().map((r) => (
            <AdminRevisionCard key={r.id} order={o} revision={r} />
          ))}
        </div>
      )}
      {(o.results || []).length > 0 && (
        <div className="panel" style={{ marginTop: 24 }}>
          <h3 className="panel-h">Versi hasil · total {((o.resultsStorageBytes || 0) / 1024 / 1024).toFixed(1)} MB</h3>
          <ul>
            {(o.results || []).map((v) => (
              <li key={v.version}>
                Versi {v.version} · {fmtTime(v.doneAt)} · {v.hasFile ? <a className="link" href={`/orders/${o.id}/download?version=${v.version}`}>Unduh</a> : v.link && !v.expired ? <a className="link" href={v.link} target="_blank" rel="noopener noreferrer">Link hasil</a> : "file kedaluwarsa"}
                {" "}· tersimpan sampai {fmtTime(v.expiresAt)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Page>
  );
}
