import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export type Status = "menunggu" | "diproses" | "selesai" | "gagal";
export type TemplateKey = "ink-azure" | "andalan" | "kertas-warna" | "app" | "sendiri";
export type VoType = "upload" | "tts";

export interface User {
  username: string;
  email?: string;
  name?: string;
  avatar?: string;
  credits: number;
  isAdmin: boolean;
}
/* Substatus AI internal — hanya diterima akun admin dari server. */
export interface AiResearchSource {
  title: string;
  url: string;
  snippet: string;
}
export interface AiState {
  status: "idle" | "generating" | "ready" | "error" | "manual";
  narrator: string;
  attempts: number;
  failAttempts?: number;
  maxFailAttempts?: number;
  maxAttempts: number;
  error: string;
  updatedAt: number | null;
  researchAttempts: number;
  research: {
    status: "idle" | "searching" | "ready" | "error" | "skipped" | "thin";
    query: string;
    sources: AiResearchSource[];
    error: string;
    updatedAt: number | null;
  };
  provider?: "" | "utama" | "fallback1" | "fallback2";
  providerAttempts?: number;
  providerModel?: string;
  providerNote?: string;
  ttsStatus: "idle" | "generating" | "ready" | "error";
  ttsAttempts: number;
  ttsError: string;
  ttsFile: string | null;
  ttsLink: string | null;
  ttsDurationEstSec: number | null;
}
export interface AiConfig {
  baseUrl: string;
  hasKey: boolean;
  textModel: string;
  ttsModel: string;
  voice: string;
  missing: string[];
  tts: { baseUrl: string; hasKey: boolean; separate: boolean; configured: boolean };
  search: { baseUrl: string; hasKey: boolean; configured: boolean };
  providers?: AiProviderStatus[];
}
export interface AiProviderStatus {
  id: "utama" | "fallback1" | "fallback2";
  label: string;
  configured: boolean;
  partial: boolean;
  baseUrl: string;
  model: string;
  modelFromMain: boolean;
  missing: string[];
  envBase: string;
  envKey: string;
  envModel: string;
  cooldownUntil: number | null;
  lastOkAt: number | null;
  lastFailAt: number | null;
  lastStatus: number | null;
  lastError: string;
}
export interface AiTestResult {
  ok: boolean;
  error?: string;
  modelCount?: number;
  textModelPresent?: boolean | null;
  ttsModelPresent?: boolean | null;
  tts?: { ok: boolean; separate: boolean; modelCount?: number; ttsModelPresent?: boolean | null; error?: string } | null;
}
export type RevisionStatus = "menunggu" | "diproses" | "selesai" | "ditolak" | "gagal" | "dibatalkan";
export type RevisionCategory = "visual" | "teks" | "suara" | "isi" | "lainnya";
export type RevisionDepth = "render" | "tts" | "full" | "assess";
export interface ResultVersion {
  version: number;
  doneAt: number;
  expiresAt: number;
  hasFile: boolean;
  expired: boolean;
  link: string;
  revisionId: string | null;
}
export interface Revision {
  id: string;
  targetVersion: number;
  category: RevisionCategory;
  categoryLabel: string;
  note: string;
  status: RevisionStatus;
  statusLabel: string;
  free: boolean;
  cost: number;
  refunded: boolean;
  createdAt: number;
  claimedAt?: number | null;
  doneAt?: number | null;
  rejectReason: string;
  queuePosition?: number | null;
  depth?: RevisionDepth;
  depthLabel?: string;
  ttsVoice?: string;
  tokenExpires?: number | null;
  creditLabel?: string;
  ai?: AiState;
}
export interface RevisionInfo {
  max: number;
  used: number;
  nextFree: boolean;
  nextCost: number;
  targetVersion: number;
  canRequest: boolean;
  reason: string;
}
export const REVISION_CATEGORIES: { k: RevisionCategory; l: string }[] = [
  { k: "visual", l: "Visual/template" },
  { k: "teks", l: "Teks di layar salah" },
  { k: "suara", l: "Suara" },
  { k: "isi", l: "Isi/fakta tidak sesuai" },
  { k: "lainnya", l: "Lainnya" },
];
export const REVISION_DEPTHS: { k: RevisionDepth; l: string }[] = [
  { k: "render", l: "Render ulang (paket/VO sama)" },
  { k: "tts", l: "TTS baru narator sama + render ulang" },
  { k: "full", l: "Riset + narator baru (+ TTS baru bila TTS server) + render ulang" },
  { k: "assess", l: "Dinilai dulu sebelum mulai" },
];
export interface Order {
  id: string;
  username: string;
  topic: string;
  template: TemplateKey;
  templateDesc: string;
  brandName: string;
  brandHandle: string;
  ratio: "9:16" | "16:9" | "1:1";
  voType: VoType;
  ttsVoice?: string;
  scriptSource?: "ai" | "own";
  ownScript?: string;
  voFileName: string;
  notes: string;
  status: Status;
  createdAt: number;
  claimedAt?: number;
  doneAt?: number;
  refunded?: boolean;
  hasResult?: boolean;
  resultExpiresAt?: number | null;
  resultExpired?: boolean;
  resultLink?: string;
  queuePosition?: number | null;
  tokenExpires?: number | null;
  creditCharged?: number;
  results?: ResultVersion[];
  revisions?: Revision[];
  revisionInfo?: RevisionInfo;
  resultsStorageBytes?: number;
  ai?: AiState;
}

export const TTS_VOICES = ["Zephyr", "Puck", "Charon", "Kore", "Fenrir", "Leda", "Orus", "Aoede", "Callirrhoe", "Autonoe", "Enceladus", "Iapetus", "Umbriel", "Algieba", "Despina", "Erinome", "Algenib", "Rasalgethi", "Laomedeia", "Achernar", "Alnilam", "Schedar", "Gacrux", "Pulcherrima", "Achird", "Zubenelgenubi", "Vindemiatrix", "Sadachbia", "Sadaltager", "Sulafat"];
export const START_CREDITS = 5;
export const VIDEO_COST = 2;
export const TTS_COST = 3;
export const MAX_ACTIVE = 3;
export const STATUS_LABEL: Record<Status, string> = {
  menunggu: "Menunggu antrean",
  diproses: "Sedang diproses",
  selesai: "Selesai",
  gagal: "Gagal",
};
export const STATUS_CLASS: Record<Status, string> = {
  menunggu: "queue",
  diproses: "processing",
  selesai: "done",
  gagal: "failed",
};
export const TEMPLATE_LABEL: Record<TemplateKey, string> = {
  "ink-azure": "Ink & Azure",
  andalan: "Creative Suite Reimagined: Bold Creative Editorial",
  "kertas-warna": "Kertas Warna",
  app: "Template dari app",
  sendiri: "Template sendiri",
};

interface Result {
  ok: boolean;
  error?: string;
  id?: string;
  admin?: boolean;
}
export interface NewOrderInput {
  topic: string;
  template: TemplateKey;
  templateDesc: string;
  brandName: string;
  brandHandle: string;
  ratio: Order["ratio"];
  voType: VoType;
  ttsVoice: string;
  scriptSource: "ai" | "own";
  ownScript: string;
  voFileName: string;
  voFile?: File | null;
  notes: string;
}

export interface AdminUser {
  username: string;
  name: string;
  email: string;
  avatar: string;
  credits: number;
  isAdmin: boolean;
  banned: boolean;
  orderCount: number;
  createdAt: number | null;
  lastLoginAt: number | null;
  deviceFlag?: boolean;
  deviceSharedWith?: string[];
  freeCreditDenied?: boolean;
  freeCreditDeniedReason?: string;
  deviceClaimAt?: number | null;
  signupIpHash?: string;
  lastIpHash?: string;
  sameIpWith?: string[];
}
export interface AuditEntry {
  at: number;
  action: string;
  target: string;
  by: string;
  detail: string;
}

export type PaymentStatus = "menunggu" | "disetujui" | "ditolak" | "kedaluwarsa";
export interface Payment {
  id: string;
  username: string;
  quantity: number;
  credits: number;
  promo?: string;
  baseAmount: number;
  uniqueCode: number;
  totalAmount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: PaymentStatus;
  createdAt: number;
  expiresAt: number;
  hasProof: boolean;
  proofUploadedAt?: number | null;
  reviewedBy?: string;
  reviewedAt?: number | null;
  rejectReason?: string;
  analysis?: {
    status: "match" | "beda" | "tak-terbaca" | "dobel";
    method: string;
    analyzedAt: number;
    amount: { state: string; expected: number; found: number[] };
    account: { state: string; expectedTail: string; foundFull: boolean; foundTail: boolean };
    date: { state: string; found: number | null };
    reference: string;
    duplicateOf: string;
    textChars: number;
  } | null;
}
export type CampaignStatus = "menunggu" | "disetujui" | "ditolak";
export interface CampaignBonus {
  amount: number;
  reason: string;
  at: number;
  by?: string;
}
export interface CampaignSubmission {
  id: string;
  username: string;
  platform: string;
  platformLabel: string;
  url: string;
  status: CampaignStatus;
  createdAt: number;
  reviewedBy?: string;
  reviewedAt?: number | null;
  rejectReason?: string;
  rewardCredits: number;
  bonusCredits: number;
  bonuses: CampaignBonus[];
  userCredits?: number | null;
}
export const CAMPAIGN_PLATFORMS: { k: string; l: string }[] = [
  { k: "tiktok", l: "TikTok" },
  { k: "instagram", l: "Instagram" },
  { k: "youtube", l: "YouTube" },
  { k: "facebook", l: "Facebook" },
  { k: "x", l: "X" },
  { k: "lainnya", l: "Lainnya" },
];
export interface PromoChristmas {
  id: string;
  active: boolean;
  credits: number;
  priceIdr: number;
  endsAt: number;
}
export interface PaymentSettings {
  bankName: string;
  accountNumber: string;
  accountName: string;
  updatedBy?: string;
  updatedAt?: number | null;
}
/* Status notifikasi Telegram — server hanya mengirim bentuk tersamar. */
export interface TelegramStatus {
  configured: boolean;
  hasToken: boolean;
  tokenMasked: string;
  hasChatId: boolean;
  chatIdMasked: string;
  botUsername: string;
  botName?: string;
  connected?: boolean;
  error?: string;
  updatedBy?: string;
  updatedAt?: number | null;
}

export interface ServiceSessionInfo {
  name: string;
  label: string;
  startLabel: string;
  endLabel: string;
  tomorrow?: boolean;
}
export interface ServiceSchedule {
  timeZone: string;
  nowWib: string;
  dateWib: string;
  inSession: boolean;
  current: ServiceSessionInfo | null;
  next: ServiceSessionInfo;
  sessions: ServiceSessionInfo[];
}

interface Store {
  ready: boolean;
  user: User | null;
  orders: Order[];
  banned: boolean;
  buyCreditFormUrl: string;
  paymentReady: boolean;
  promoChristmas: PromoChristmas | null;
  serviceOn: boolean;
  orderOpen: boolean;
  serviceSchedule: ServiceSchedule | null;
  adminSetService: (on: boolean) => Promise<{ ok: boolean; serviceOn?: boolean; error?: string }>;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  createOrder: (i: NewOrderInput) => Promise<Result>;
  claim: (id: string) => Promise<Result>;
  fail: (id: string) => Promise<Result>;
  fallbackLink: (id: string, link: string) => Promise<Result>;
  fetchPackage: (id: string) => Promise<{ ok: boolean; package?: string; error?: string }>;
  fetchAiConfig: () => Promise<{ ok: boolean; config?: AiConfig; error?: string }>;
  adminAiProviders: () => Promise<{ ok: boolean; providers?: AiProviderStatus[]; error?: string }>;
  adminTestAiProvider: (id: string) => Promise<{ ok: boolean; httpStatus?: number | null; providers?: AiProviderStatus[]; error?: string }>;
  testAi: () => Promise<AiTestResult>;
  aiGenerate: (id: string) => Promise<Result>;
  aiResearch: (id: string) => Promise<Result>;
  aiSave: (id: string, narrator: string) => Promise<Result>;
  aiTts: (id: string) => Promise<Result>;
  aiVoice: (id: string, voice: string) => Promise<Result>;
  adminUsers: (q: string) => Promise<{ ok: boolean; users?: AdminUser[]; error?: string }>;
  adminAddCredit: (username: string, amount: number, reason: string) => Promise<{ ok: boolean; user?: AdminUser; error?: string }>;
  adminSetBan: (username: string, banned: boolean, reason: string) => Promise<{ ok: boolean; user?: AdminUser; error?: string }>;
  adminAudit: () => Promise<{ ok: boolean; audit?: AuditEntry[]; error?: string }>;
  myPayments: () => Promise<{ ok: boolean; paymentReady?: boolean; payments?: Payment[]; error?: string }>;
  createPayment: (quantity: number, promo?: boolean) => Promise<{ ok: boolean; payment?: Payment; error?: string }>;
  uploadProof: (id: string, file: File) => Promise<{ ok: boolean; payment?: Payment; error?: string }>;
  adminPayments: (status?: string) => Promise<{ ok: boolean; settings?: PaymentSettings; paymentReady?: boolean; payments?: Payment[]; error?: string }>;
  adminSavePaymentSettings: (v: PaymentSettings) => Promise<{ ok: boolean; settings?: PaymentSettings; paymentReady?: boolean; error?: string }>;
  adminApprovePayment: (id: string) => Promise<{ ok: boolean; payment?: Payment; error?: string }>;
  adminRejectPayment: (id: string, reason: string) => Promise<{ ok: boolean; payment?: Payment; error?: string }>;
  adminTelegram: () => Promise<{ ok: boolean; telegram?: TelegramStatus; error?: string }>;
  adminSaveTelegram: (v: { botToken?: string | null; chatId?: string | null }) => Promise<{ ok: boolean; telegram?: TelegramStatus; error?: string }>;
  adminTelegramTest: () => Promise<{ ok: boolean; telegram?: TelegramStatus; error?: string }>;
  adminTelegramDetect: () => Promise<{ ok: boolean; detectedName?: string; telegram?: TelegramStatus; error?: string }>;
  myCampaign: () => Promise<{ ok: boolean; reward?: number; maxPending?: number; pendingCount?: number; submissions?: CampaignSubmission[]; error?: string }>;
  submitCampaign: (platform: string, url: string) => Promise<{ ok: boolean; submission?: CampaignSubmission; error?: string }>;
  adminCampaign: (status?: string) => Promise<{ ok: boolean; reward?: number; submissions?: CampaignSubmission[]; error?: string }>;
  adminApproveCampaign: (id: string) => Promise<{ ok: boolean; submission?: CampaignSubmission; already?: boolean; error?: string }>;
  adminRejectCampaign: (id: string, reason: string) => Promise<{ ok: boolean; submission?: CampaignSubmission; already?: boolean; error?: string }>;
  adminBonusCampaign: (id: string, amount: number, reason: string, bonusKey: string) => Promise<{ ok: boolean; submission?: CampaignSubmission; already?: boolean; error?: string }>;
  resultsStorageBytes: number;
  requestRevision: (id: string, body: { category: RevisionCategory; note: string; ttsVoice?: string; requestId: string }) => Promise<{ ok: boolean; error?: string; already?: boolean }>;
  cancelRevision: (id: string, revisionId: string) => Promise<{ ok: boolean; error?: string }>;
  adminRevision: (id: string, revisionId: string, action: string, body?: unknown) => Promise<{ ok: boolean; error?: string }>;
  fetchRevisionPackage: (id: string, revisionId: string) => Promise<{ ok: boolean; package?: string; error?: string }>;
  queuePosition: (o: Order) => number | null;
  activeCount: (username: string) => number;
}

const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("StoreProvider missing");
  return c;
};

/* Semua panggilan API aman: kegagalan jaringan tidak pernah melempar error. */
async function api(path: string, init?: RequestInit): Promise<any> {
  try {
    const res = await fetch(path, { credentials: "same-origin", cache: "no-store", ...init });
    let data: any = null;
    try {
      data = await res.json();
    } catch {
      /* bukan JSON */
    }
    if (!res.ok) return { ok: false, error: data?.error || `Permintaan gagal (HTTP ${res.status}).` };
    return data ?? { ok: true };
  } catch {
    return { ok: false, error: "Tidak dapat terhubung ke server. Coba lagi sebentar." };
  }
}
const jsonInit = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const newRequestId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `req-${Date.now()}-${Math.random().toString(36).slice(2, 14)}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [banned, setBanned] = useState(false);
  const [buyCreditFormUrl, setBuyCreditFormUrl] = useState("");
  const [paymentReady, setPaymentReady] = useState(false);
  const [promoChristmas, setPromoChristmas] = useState<PromoChristmas | null>(null);
  const [serviceOn, setServiceOn] = useState(true);
  const [orderOpen, setOrderOpen] = useState(false); // tertutup sampai bootstrap membuktikan terbuka
  const [serviceSchedule, setServiceSchedule] = useState<ServiceSchedule | null>(null);
  const [resultsStorageBytes, setResultsStorageBytes] = useState(0);

  const inflightRef = useRef(false);
  // Idempotency: requestId dipertahankan untuk payload yang sama selama
  // belum berhasil, supaya retry/klik dobel/respons hilang tidak membuat
  // order/tagihan kedua. Payload berubah atau sukses = requestId baru.
  const pendingOrderRef = useRef<{ key: string; id: string } | null>(null);
  const pendingPaymentRef = useRef<{ key: string; id: string } | null>(null);
  const lastRefreshRef = useRef(0);
  const userRef = useRef<User | null>(null);
  const ordersRef = useRef<Order[]>([]);
  userRef.current = user;
  ordersRef.current = orders;

  const refresh = useCallback(async () => {
    if (inflightRef.current) return;
    inflightRef.current = true;
    lastRefreshRef.current = Date.now();
    try {
      const d = await api("/api/bootstrap");
      if (d && d.ok !== false) {
        setUser(d.user ?? null);
        setOrders(Array.isArray(d.orders) ? d.orders : []);
        setBanned(!!d.banned);
        setBuyCreditFormUrl(typeof d.buyCreditFormUrl === "string" ? d.buyCreditFormUrl : "");
        setPaymentReady(!!d.paymentReady);
        setPromoChristmas(d.promoChristmas && typeof d.promoChristmas === "object" ? d.promoChristmas : null);
        setServiceOn(d.serviceOn !== false);
        setOrderOpen(d.orderOpen !== false);
        setServiceSchedule(d.serviceSchedule && typeof d.serviceSchedule === "object" ? d.serviceSchedule : null);
        if (typeof d.resultsStorageBytes === "number") setResultsStorageBytes(d.resultsStorageBytes);
      }
      setReady(true);
    } finally {
      inflightRef.current = false;
    }
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Dashboard/detail order auto-update tanpa refresh manual: polling 5 detik
  // (bootstrap yang sama juga memperbarui orderOpen/jadwal layanan, jadi tombol
  // order berubah sendiri saat melewati batas jam layanan, maks ~30 detik)
  // selama ada order aktif (menunggu/diproses), 30 detik bila semua selesai,
  // hanya saat tab terlihat. Refresh hanya mengganti data store, jadi form,
  // scroll, dan draft admin tidak terganggu.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    let stopped = false;
    const tick = async () => {
      if (document.visibilityState === "visible") await refresh();
      if (stopped) return;
      const hasActive = ordersRef.current.some(
        (o) => o.status === "menunggu" || o.status === "diproses" || (o.revisions || []).some((r) => r.status === "menunggu" || r.status === "diproses"),
      );
      t = setTimeout(tick, userRef.current && hasActive ? 5000 : 30000);
    };
    t = setTimeout(tick, 5000);
    return () => {
      stopped = true;
      clearTimeout(t);
    };
  }, [refresh]);

  // Kembali ke tab / fokus jendela: segarkan seketika (throttle 2 detik)
  // supaya status Selesai + tombol unduh langsung tampil.
  useEffect(() => {
    const onWake = () => {
      if (!userRef.current || document.visibilityState !== "visible") return;
      if (Date.now() - lastRefreshRef.current < 2000) return;
      refresh();
    };
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);
    return () => {
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("focus", onWake);
    };
  }, [refresh]);

  const queuePosition = useCallback((o: Order) => o.queuePosition ?? null, []);
  const activeCount = useCallback(
    (username: string) =>
      orders
        .filter((o) => o.username === username)
        .reduce((n, o) => n + (o.status === "menunggu" || o.status === "diproses" ? 1 : 0) + (o.revisions || []).filter((r) => r.status === "menunggu" || r.status === "diproses").length, 0),
    [orders],
  );

  const value: Store = {
    ready,
    user,
    orders,
    banned,
    buyCreditFormUrl,
    paymentReady,
    promoChristmas,
    serviceOn,
    orderOpen,
    serviceSchedule,
    resultsStorageBytes,
    async requestRevision(id, body) {
      const r = await api(`/api/orders/${id}/revisions`, jsonInit(body));
      if (r.ok) await refresh();
      return r;
    },
    async cancelRevision(id, revisionId) {
      const r = await api(`/api/orders/${id}/revisions/${revisionId}/cancel`, { method: "POST" });
      if (r.ok) await refresh();
      return r;
    },
    async adminRevision(id, revisionId, action, body) {
      const r = await api(`/api/admin/orders/${id}/revisions/${revisionId}/${action}`, body === undefined ? { method: "POST" } : jsonInit(body));
      if (r.ok) await refresh();
      return r;
    },
    async fetchRevisionPackage(id, revisionId) {
      return api(`/api/admin/orders/${id}/revisions/${revisionId}/package`);
    },
    async adminSetService(on) {
      const r = await api("/api/admin/service", jsonInit({ on }));
      if (r.ok) {
        setServiceOn(!!r.serviceOn);
        if (typeof r.orderOpen === "boolean") setOrderOpen(r.orderOpen);
        if (r.serviceSchedule && typeof r.serviceSchedule === "object") setServiceSchedule(r.serviceSchedule);
      }
      return r;
    },
    refresh,
    queuePosition,
    activeCount,
    async logout() {
      await api("/api/auth/logout", { method: "POST" });
      setUser(null);
      setOrders([]);
    },
    async logoutAll() {
      await api("/api/auth/logout-all", { method: "POST" });
      setUser(null);
      setOrders([]);
    },
    async createOrder(i) {
      const key = JSON.stringify([
        i.topic, i.template, i.templateDesc, i.brandName, i.brandHandle, i.ratio,
        i.voType, i.ttsVoice || "", i.scriptSource, i.ownScript, i.notes,
        i.voFile ? `${i.voFile.name}:${i.voFile.size}:${i.voFile.lastModified}` : "",
      ]);
      if (!pendingOrderRef.current || pendingOrderRef.current.key !== key) {
        pendingOrderRef.current = { key, id: newRequestId() };
      }
      const fd = new FormData();
      fd.append("requestId", pendingOrderRef.current.id);
      fd.append("topic", i.topic);
      fd.append("template", i.template);
      fd.append("templateDesc", i.templateDesc);
      fd.append("brandName", i.brandName);
      fd.append("brandHandle", i.brandHandle);
      fd.append("ratio", i.ratio);
      fd.append("voType", i.voType);
      fd.append("ttsVoice", i.ttsVoice || "Zephyr");
      fd.append("scriptSource", i.voType === "tts" ? i.scriptSource : "ai");
      if (i.voType === "tts" && i.scriptSource === "own") fd.append("ownScript", i.ownScript);
      fd.append("notes", i.notes);
      if (i.voType === "upload" && i.voFile) fd.append("voFile", i.voFile, i.voFile.name);
      const r = await api("/api/orders", { method: "POST", body: fd });
      if (r.ok) {
        pendingOrderRef.current = null;
        await refresh();
      }
      return r;
    },
    async claim(id) {
      const r = await api(`/api/admin/orders/${id}/claim`, { method: "POST" });
      if (r.ok) await refresh();
      return r;
    },
    async fail(id) {
      const r = await api(`/api/admin/orders/${id}/fail`, { method: "POST" });
      if (r.ok) await refresh();
      return r;
    },
    async fallbackLink(id, link) {
      const r = await api(`/api/admin/orders/${id}/fallback`, jsonInit({ link }));
      if (r.ok) await refresh();
      return r;
    },
    async fetchPackage(id) {
      return api(`/api/admin/orders/${id}/package`);
    },
    async fetchAiConfig() {
      return api("/api/admin/ai/config");
    },
    async testAi() {
      return api("/api/admin/ai/test", { method: "POST" });
    },
    async adminAiProviders() {
      return api("/api/admin/ai/providers");
    },
    async adminTestAiProvider(id) {
      return api(`/api/admin/ai/providers/${id}/test`, { method: "POST" });
    },
    async aiGenerate(id) {
      const r = await api(`/api/admin/orders/${id}/ai/generate`, { method: "POST" });
      if (r.ok) await refresh();
      return r;
    },
    async aiResearch(id) {
      const r = await api(`/api/admin/orders/${id}/ai/research`, { method: "POST" });
      if (r.ok) await refresh();
      return r;
    },
    async aiSave(id, narrator) {
      const r = await api(`/api/admin/orders/${id}/ai/save`, jsonInit({ narrator }));
      if (r.ok) await refresh();
      return r;
    },
    async aiTts(id) {
      const r = await api(`/api/admin/orders/${id}/ai/tts`, { method: "POST" });
      if (r.ok) await refresh();
      return r;
    },
    async adminUsers(q) {
      return api(`/api/admin/users?q=${encodeURIComponent(q)}`);
    },
    async adminAddCredit(username, amount, reason) {
      const r = await api(`/api/admin/users/${encodeURIComponent(username)}/credit`, jsonInit({ amount, reason }));
      if (r.ok) await refresh();
      return r;
    },
    async adminSetBan(username, bannedFlag, reason) {
      const r = await api(`/api/admin/users/${encodeURIComponent(username)}/ban`, jsonInit({ banned: bannedFlag, reason }));
      if (r.ok) await refresh();
      return r;
    },
    async adminAudit() {
      return api("/api/admin/audit");
    },
    async myPayments() {
      return api("/api/payments/me");
    },
    async createPayment(quantity, promo) {
      const key = promo ? "promo:christmas-2026" : `qty:${quantity}`;
      if (!pendingPaymentRef.current || pendingPaymentRef.current.key !== key) {
        pendingPaymentRef.current = { key, id: newRequestId() };
      }
      const requestId = pendingPaymentRef.current.id;
      const r = await api(
        "/api/payments",
        jsonInit(promo ? { promo: "christmas-2026", requestId } : { quantity, requestId }),
      );
      if (r.ok) pendingPaymentRef.current = null;
      return r;
    },
    async uploadProof(id, file) {
      const fd = new FormData();
      fd.append("proof", file, file.name);
      return api(`/api/payments/${id}/proof`, { method: "POST", body: fd });
    },
    async adminPayments(status) {
      return api(`/api/admin/payments${status ? `?status=${encodeURIComponent(status)}` : ""}`);
    },
    async adminSavePaymentSettings(v) {
      const r = await api("/api/admin/payment-settings", jsonInit(v));
      if (r.ok) setPaymentReady(!!r.paymentReady);
      return r;
    },
    async adminApprovePayment(id) {
      const r = await api(`/api/admin/payments/${id}/approve`, { method: "POST" });
      if (r.ok) await refresh();
      return r;
    },
    async adminRejectPayment(id, reason) {
      return api(`/api/admin/payments/${id}/reject`, jsonInit({ reason }));
    },
    async adminTelegram() {
      return api("/api/admin/telegram");
    },
    async adminSaveTelegram(v) {
      return api("/api/admin/telegram", jsonInit(v));
    },
    async adminTelegramTest() {
      return api("/api/admin/telegram/test", { method: "POST" });
    },
    async adminTelegramDetect() {
      return api("/api/admin/telegram/detect", { method: "POST" });
    },
    async myCampaign() {
      return api("/api/campaign/me");
    },
    async submitCampaign(platform, url) {
      return api("/api/campaign/submissions", jsonInit({ platform, url }));
    },
    async adminCampaign(status) {
      return api(`/api/admin/campaign${status ? `?status=${encodeURIComponent(status)}` : ""}`);
    },
    async adminApproveCampaign(id) {
      const r = await api(`/api/admin/campaign/${id}/approve`, { method: "POST" });
      if (r.ok) await refresh();
      return r;
    },
    async adminRejectCampaign(id, reason) {
      return api(`/api/admin/campaign/${id}/reject`, jsonInit({ reason }));
    },
    async adminBonusCampaign(id, amount, reason, bonusKey) {
      const r = await api(`/api/admin/campaign/${id}/bonus`, jsonInit({ amount, reason, bonusKey }));
      if (r.ok) await refresh();
      return r;
    },
    async aiVoice(id, voice) {
      const r = await api(`/api/admin/orders/${id}/ai/voice`, jsonInit({ voice }));
      if (r.ok) await refresh();
      return r;
    },
  };

  if (!ready) {
    return (
      <div className="boot" role="status">
        <p className="muted">Memuat…</p>
      </div>
    );
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function fmtTime(ts: number) {
  return (
    new Date(ts).toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}
