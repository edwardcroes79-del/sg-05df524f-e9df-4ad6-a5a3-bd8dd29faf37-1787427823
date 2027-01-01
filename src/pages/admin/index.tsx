import { useCallback, useEffect, useRef, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Shield, Building2, Users, CreditCard, Power, Edit2, Save, Ban, CheckCircle, Clock, XCircle, Eye, LogOut, Trash2, Globe, ShieldCheck, ShieldAlert, Key, Mail, PlusCircle, Archive, Bell, Database, HardDrive, History, Download, PlayCircle, UploadCloud, AlertTriangle, Square, Copy } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { buildMfaRedirect, getMfaRouteRequirement } from "@/lib/authSecurity";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useI18n } from "@/contexts/I18nProvider";
import { STANDARD_PLAN_ENTITLEMENTS, type StandardPlanEntitlementKey } from "@/lib/planEntitlements";
import { ABOUT_PAGE_SLUG, ABOUT_PAGE_TITLE, withAboutPageFallback } from "@/lib/aboutPage";

function asMetadataObject(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

type SuperAdminNotification = {
  id: string;
  sourceType: string;
  sourceId: string;
  type: string;
  businessName: string;
  description: string;
  createdAt: string;
  status: "pending" | "approved" | "rejected" | "cancelled" | "resolved";
  destination: "payments" | "addons" | "merchants" | "setup_requests";
  relatedRecord: any;
  label?: string;
};

type UnconfirmedAuthUser = {
  id?: string | null;
  auth_user_id?: string | null;
  user_id?: string | null;
  email: string;
  created_at: string;
  confirmation_sent_at: string | null;
  last_sign_in_at: string | null;
  audience: "business" | "customer" | "general";
  display_name: string | null;
};

type OverdueReminderSummary = {
  totalOverdueBusinesses: number;
  totalOverdueInvoices: number;
  remindersDismissedToday: number;
  businessesWithRemindersEnabled: number;
  globalEnabled: boolean;
  today: string;
};

type OverdueReminderInvoice = {
  invoiceId: string;
  businessId: string;
  businessName: string;
  businessAdmin: string;
  invoiceNumber: string;
  dueDate: string;
  outstandingAmount: number;
  currency: string;
  status: string;
  reminderEnabled: boolean;
  dismissedToday: boolean;
  lastDismissedOn: string | null;
};

type ManualReminderBusiness = {
  businessId: string;
  businessName: string;
  businessAdmin: string;
  recipientUserId: string | null;
  contractStatus: string;
  subscriptionPlan: string;
  invoiceStatus: string;
  outstandingBalance: number;
  currency: string;
  eligible: boolean;
  reason: string;
  latestInvoiceId: string | null;
  latestInvoiceNumber: string | null;
  latestDueDate: string | null;
};

type ManualReminderHistory = {
  id: string;
  reminderType: "Manual";
  businessName: string;
  recipientAdministrator: string;
  message: string;
  sentAt: string;
  displayedAt: string | null;
  dismissedAt: string | null;
  deliveryStatus: "Archived" | "Dismissed" | "Displayed" | "Sent";
  sentBy: string;
  invoiceNumber: string | null;
  outstandingAmount: number | null;
  currency: string | null;
  amountDue: number | null;
  billingPeriod: string | null;
  paymentDueDate: string | null;
  referenceNote: string | null;
  archivedAt: string | null;
  archivedBy: string | null;
};

type BusinessPresenceRow = {
  user_id: string;
  business_id: string;
  last_seen_at: string | null;
  is_online: boolean | null;
};

type BusinessPresenceSummary = {
  activeUserCount: number;
  isOnline: boolean;
  lastSeenAt: string | null;
};

type SetupRequestRecord = {
  id: string;
  businessId: string;
  businessName: string;
  status: "pending" | "accepted" | "ready_for_review" | "changes_requested" | "declined" | "completed";
  requestedAt: string;
  reviewedAt: string | null;
  requestedBy: string;
  requestedByEmail: string | null;
  reviewedBy: string | null;
  readyForReviewAt: string | null;
  reviewRound: number;
  changeRequestFeedback: string | null;
  changesRequestedAt: string | null;
  changesRequestedBy: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  activatedProgramId: string | null;
  createdAt: string;
  updatedAt: string;
  activeSession: { sessionId: string; expiresAt: string } | null;
};

type AnnouncementAdminRecord = {
  id: string;
  title: string;
  message: string;
  is_published: boolean;
  published_at: string | null;
  unpublished_at: string | null;
  created_at: string;
  updated_at: string;
};

function getSetupRequestBadgeVariant(status: SetupRequestRecord["status"]) {
  if (status === "accepted" || status === "completed") return "default";
  if (status === "declined") return "destructive";
  if (status === "ready_for_review" || status === "changes_requested") return "outline";
  return "secondary";
}

function formatSetupRequestStatus(status: SetupRequestRecord["status"]) {
  if (status === "ready_for_review") return "Ready for Review";
  if (status === "changes_requested") return "Changes Requested";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

const defaultManualReminderMessage = `Dear Business Administrator,

Our records indicate that your subscription payment is still outstanding. Please contact Royalty Stamp administration to arrange settlement of your overdue payment.

Thank you for your cooperation.

Royalty Stamp Administration`;

function notificationKey(sourceType: string, sourceId: string) {
  return `${sourceType}:${sourceId}`;
}

function formatDateForInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

function addCalendarMonths(dateValue: string, months: number) {
  const [year, month, day] = dateValue.split("-").map(Number);
  const targetMonthIndex = month - 1 + months;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonthIndex = ((targetMonthIndex % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(targetYear, normalizedMonthIndex + 1, 0).getDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);
  return formatDateForInput(new Date(Date.UTC(targetYear, normalizedMonthIndex, clampedDay)));
}

const CONTRACT_TERM_OPTIONS = [1, 6, 12] as const;
type ContractTermMonths = typeof CONTRACT_TERM_OPTIONS[number];

function getContractRenewalDate(contractEndDate: string, termMonths: number) {
  if (termMonths === 1) {
    const [year, month, day] = contractEndDate.split("-").map(Number);
    return formatDateForInput(new Date(Date.UTC(year, month - 1, day - 7)));
  }
  return addCalendarMonths(contractEndDate, -1);
}

function getEffectiveContractStatus(contractStatus?: string | null, contractEndDate?: string | null, renewalDate?: string | null) {
  if (!contractEndDate) return null;

  const today = formatDateForInput(new Date());
  if (contractEndDate < today) return "expired";
  if (renewalDate && renewalDate <= today) return "expiring";
  return contractStatus || "active";
}

function getContractStatusBadgeVariant(status?: string | null) {
  if (status === "expired") return "destructive";
  if (status === "expiring") return "secondary";
  return "default";
}

function formatContractDisplayDate(dateValue?: string | null, locale = "en-US", fallback = "unknown date") {
  if (!dateValue) return fallback;
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getContractReminderTitle(reminderType: string) {
  if (reminderType === "expiration") return "Contract Expired";

  const days = reminderType.replace("_days", "").replace("_day", "");
  return `Contract Expiring in ${days} Day${days === "1" ? "" : "s"}`;
}

function getContractReminderDaysText(reminderType: string, t: ReturnType<typeof useI18n>["t"]) {
  if (reminderType === "expiration") return t("admin.contract.zeroDaysRemaining");
  if (reminderType === "1_day") return t("admin.contract.oneDayRemaining");
  return t("admin.contract.daysRemaining", { days: reminderType.replace("_days", "") });
}

function isQuickStampAddon(addon: any) {
  return addon?.id === "quick_stamp_qr" || addon?.slug === "quick-stamp-qr" || addon?.addon_type === "quick_stamp_qr";
}

function getAddonDisplayMetric(addon: any, quantity = 1, t: ReturnType<typeof useI18n>["t"]) {
  if (isQuickStampAddon(addon)) return t("admin.addons.quickStampMetric");
  return t("admin.addons.customerCapacityMetric", { count: (Number(addon?.capacity_amount || 0) * Number(quantity || 1)).toLocaleString() });
}

function getBackupUploadFileInfo(file: File) {
  return {
    name: file.name || "unknown",
    type: file.type || "empty",
    size: file.size,
    extension: file.name?.includes(".") ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase() : "none",
  };
}

function isRoyaltyStampBackupUploadName(name: string) {
  const normalized = decodeURIComponent(name || "").trim().toLowerCase();
  return normalized.includes(".tar.gz");
}

const backupValidationUploadLimitBytes = 250 * 1024 * 1024;
const backupValidationUploadLimitMb = backupValidationUploadLimitBytes / 1024 / 1024;
const restoreDryRunUploadLimitBytes = 1024 * 1024 * 1024;
const restoreDryRunUploadLimitMb = restoreDryRunUploadLimitBytes / 1024 / 1024;

function formatBackupUploadSize(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function getRestorePointStatusBadgeVariant(status: string) {
  if (status === "recoverable" || status === "available" || status === "VALIDATED") return "default";
  if (status === "blocked" || status === "unsupported" || status === "unavailable" || status === "INVALID" || status === "INCOMPLETE" || status === "BLOCKED") return "destructive";
  return "secondary";
}

function getReviewStatusBadgeVariant(status?: string | null) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "verified") return "default";
  if (normalized === "blocked" || normalized === "missing" || normalized === "failed") return "destructive";
  return "secondary";
}

function getReviewStatusLabel(status?: string | null) {
  const normalized = String(status || "unverified").replace(/_/g, " ");
  if (normalized === "repository evidence only") return "Repository evidence only";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function getDateTimeLocalValue(value?: string | null) {
  if (!value) return "";
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) return "";
  const offsetMs = parsed.getTimezoneOffset() * 60 * 1000;
  return new Date(parsed.getTime() - offsetMs).toISOString().slice(0, 16);
}

const activeBackupStatuses = new Set(["queued", "running"]);

function hasActiveBackupJobs(backups: any[]) {
  return backups.some((backup) => activeBackupStatuses.has(String(backup?.status || "").toLowerCase()));
}

function getBackupStatusBadgeVariant(status: string) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "completed") return "default";
  if (normalized === "failed" || normalized === "abandoned") return "destructive";
  return "secondary";
}

function getBackupUploadContentType(file: File) {
  const normalizedType = (file.type || "").toLowerCase();
  const allowedTypes = new Set(["application/gzip", "application/x-gzip", "application/octet-stream", "application/x-tar", ""]);
  return allowedTypes.has(normalizedType) ? (normalizedType || "application/octet-stream") : "application/octet-stream";
}

async function uploadBackupValidationChunks(file: File, initiateResult: any, accessToken: string) {
  const chunkSizeBytes = Number(initiateResult.chunkSizeBytes || 0);
  const expectedChunks = Number(initiateResult.expectedChunks || 0);
  const uploadToken = String(initiateResult.uploadToken || "");

  if (!chunkSizeBytes || !expectedChunks || !uploadToken) {
    throw new Error("Secure backup upload was not initialized correctly.");
  }

  for (let chunkIndex = 0; chunkIndex < expectedChunks; chunkIndex += 1) {
    const start = chunkIndex * chunkSizeBytes;
    const end = Math.min(start + chunkSizeBytes, file.size);
    const chunk = file.slice(start, end);

    const response = await fetch("/api/admin/backups/upload-validation-chunk", {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "X-Backup-Upload-Token": uploadToken,
        "X-Backup-Chunk-Index": String(chunkIndex),
        "Content-Type": "application/octet-stream",
        "Accept": "application/json",
      },
      body: chunk,
    });

    const responseText = await response.text();
    const contentType = response.headers.get("content-type") || "";
    const result = contentType.includes("application/json") ? JSON.parse(responseText || "{}") : null;

    if (!response.ok || !result?.success) {
      const fallback = `Backup upload chunk ${chunkIndex + 1} of ${expectedChunks} failed.`;
      const nonJsonMessage = responseText.trim() ? `${fallback} Server response: ${responseText.trim()}` : fallback;
      throw new Error(result?.error || nonJsonMessage);
    }
  }
}

function summarizeBackupValidationFailure(report: any, fallback = "Backup validation failed.") {
  const errors = Array.isArray(report?.errors) ? report.errors.filter(Boolean) : [];
  if (errors.length > 0) return errors.slice(0, 3).join(" ");

  const failedChecks = Array.isArray(report?.checks)
    ? report.checks.filter((check: any) => check?.status === "failed")
    : [];

  if (failedChecks.length > 0) {
    return failedChecks
      .slice(0, 3)
      .map((check: any) => `${check.name}: ${check.details}`)
      .join(" ");
  }

  return fallback;
}

function getUnconfirmedAuthUserId(user: UnconfirmedAuthUser | null) {
  return user?.auth_user_id || user?.id || user?.user_id || "";
}

const PRESENCE_ONLINE_WINDOW_MS = 5 * 60 * 1000;
const PRESENCE_STALE_REFRESH_INTERVAL_MS = 30 * 1000;
const ADMIN_CUSTOMERS_PAGE_SIZE = 25;

function parsePresenceTimestamp(value: string | null | undefined) {
  if (!value) return 0;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildBusinessPresenceSummary(rows: BusinessPresenceRow[], nowMs = Date.now()) {
  return rows.reduce<Record<string, BusinessPresenceSummary>>((accumulator, row) => {
    if (!row.business_id) return accumulator;

    const existing = accumulator[row.business_id] || {
      activeUserCount: 0,
      isOnline: false,
      lastSeenAt: null,
    };

    const lastSeenMs = parsePresenceTimestamp(row.last_seen_at);
    const existingLastSeenMs = parsePresenceTimestamp(existing.lastSeenAt);

    if (lastSeenMs > existingLastSeenMs) {
      existing.lastSeenAt = row.last_seen_at;
    }

    if (row.is_online !== false && lastSeenMs > 0 && nowMs - lastSeenMs <= PRESENCE_ONLINE_WINDOW_MS) {
      existing.activeUserCount += 1;
      existing.isOnline = true;
    }

    accumulator[row.business_id] = existing;
    return accumulator;
  }, {});
}

function formatPresenceLastSeen(value: string | null, locale: string) {
  if (!value) return "Never";
  return new Date(value).toLocaleString(locale);
}

export default function AdminDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const { t, language } = useI18n();
  const locale = language === "es" ? "es-ES" : "en-US";
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [businessPresenceRows, setBusinessPresenceRows] = useState<BusinessPresenceRow[]>([]);
  const [businessPresenceById, setBusinessPresenceById] = useState<Record<string, BusinessPresenceSummary>>({});
  const [plans, setPlans] = useState<any[]>([]);
  const [addons, setAddons] = useState<any[]>([]);
  const [businessAddonSubscriptions, setBusinessAddonSubscriptions] = useState<any[]>([]);
  const [contractReminders, setContractReminders] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [customersPage, setCustomersPage] = useState(1);
  const [customersTotalCount, setCustomersTotalCount] = useState(0);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [unconfirmedUsers, setUnconfirmedUsers] = useState<UnconfirmedAuthUser[]>([]);
  const [resendingConfirmationId, setResendingConfirmationId] = useState<string | null>(null);
  const [unconfirmedUserToDelete, setUnconfirmedUserToDelete] = useState<UnconfirmedAuthUser | null>(null);
  const [deleteUnconfirmedEmailConfirmation, setDeleteUnconfirmedEmailConfirmation] = useState("");
  const [deletingUnconfirmedUserId, setDeletingUnconfirmedUserId] = useState<string | null>(null);
  const [globalStats, setGlobalStats] = useState({
    totalBusinesses: 0,
    activeSubscribers: 0,
    totalCustomers: 0,
    totalStamps: 0,
    activeTrials: 0,
    expiredTrials: 0,
  });
  const [notificationReads, setNotificationReads] = useState<Record<string, string>>({});
  const [notificationClears, setNotificationClears] = useState<Record<string, string>>({});
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
  const [pendingNotificationClear, setPendingNotificationClear] = useState<{ mode: "all" | "read" | "single"; notification?: SuperAdminNotification } | null>(null);
  const [clearingNotifications, setClearingNotifications] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState("merchants");
  const [currentStep, setCurrentStep] = useState(0);
  const [qrValue, setQrValue] = useState("https://royaltystamp.app/join");
  const [includeLogo, setIncludeLogo] = useState(true);
  const [colorStyle, setColorStyle] = useState("classic");
  const [selectedTemplateId, setSelectedTemplateId] = useState("classic_card");
  const [badgeStyle, setBadgeStyle] = useState("gold");
  const [showPreview, setShowPreview] = useState(true);
  const [animationStyle, setAnimationStyle] = useState("fade");
  const [widgetSize, setWidgetSize] = useState("medium");
  const [tableDensity, setTableDensity] = useState("comfortable");
  const [notificationSound, setNotificationSound] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [reportFormat, setReportFormat] = useState("pdf");
  const [archiveFilter, setArchiveFilter] = useState("all");
  const [syncInProgress, setSyncInProgress] = useState(false);
  const [adminLocale, setAdminLocale] = useState("en");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [showLegend, setShowLegend] = useState(true);
  const adminTabsScrollRef = useRef<HTMLDivElement | null>(null);

  // Backups states
  const [backups, setBackups] = useState<any[]>([]);
  const [runningBackup, setRunningBackup] = useState(false);
  const [backupPolling, setBackupPolling] = useState(false);
  const [lastBackupPollAt, setLastBackupPollAt] = useState<string | null>(null);
  const backupPollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const backupPollInFlightRef = useRef(false);
  const backupPollingGraceUntilRef = useRef(0);
  const [deletingBackupId, setDeletingBackupId] = useState<string | null>(null);
  const [downloadingBackupId, setDownloadingBackupId] = useState<string | null>(null);
  const [cancellingBackupId, setCancellingBackupId] = useState<string | null>(null);
  const [viewingBackup, setViewingBackup] = useState<any | null>(null);
  const [validatingBackup, setValidatingBackup] = useState(false);
  const [backupValidationReport, setBackupValidationReport] = useState<any | null>(null);
  const [restoreConfirmation, setRestoreConfirmation] = useState("");
  const [restoringBackup, setRestoringBackup] = useState<"dry_run" | "restore" | null>(null);
  const [restoreReport, setRestoreReport] = useState<any | null>(null);
  const [restoreDestinationLabel, setRestoreDestinationLabel] = useState("");
  const [restoreDestinationProjectRef, setRestoreDestinationProjectRef] = useState("");
  const [restoreDestinationConfirmed, setRestoreDestinationConfirmed] = useState(false);
  const restoreWritesUnavailable = true;
  const [restorePointInventory, setRestorePointInventory] = useState<any | null>(null);
  const [restorePointSelectedAt, setRestorePointSelectedAt] = useState("");
  const [checkingRestorePoint, setCheckingRestorePoint] = useState(false);
  const [storedPackageValidationReports, setStoredPackageValidationReports] = useState<Record<string, any>>({});
  const [validatingStoredBackupId, setValidatingStoredBackupId] = useState<string | null>(null);
  const [schemaRecoveryReview, setSchemaRecoveryReview] = useState<any | null>(null);
  const [schemaRecoveryReviewError, setSchemaRecoveryReviewError] = useState<string | null>(null);
  const [loadingSchemaRecoveryReview, setLoadingSchemaRecoveryReview] = useState(false);
  const [exportingRecoveryReadinessReport, setExportingRecoveryReadinessReport] = useState(false);
  const [dryRunUploadInfo, setDryRunUploadInfo] = useState<{ name: string; sizeBytes: number } | null>(null);
  const backupReportsRequestedRef = useRef(false);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      toast({
        title: t("admin.logout.title"),
        description: t("admin.logout.description"),
      });
      router.push("/");
    } catch (err: any) {
      toast({
        title: t("admin.logout.errorTitle"),
        description: err.message,
        variant: "destructive",
      });
    }
  };

  // Edit states
  const availablePlanEntitlements = STANDARD_PLAN_ENTITLEMENTS;

  const booleanPlanEntitlements = availablePlanEntitlements.filter((feature) => feature.valueType === "boolean");
  const numberPlanEntitlements = availablePlanEntitlements.filter((feature) => feature.valueType === "number");

  type PlanEntitlementKey = StandardPlanEntitlementKey;

  const defaultPlanEntitlements = availablePlanEntitlements.reduce((acc, entitlement) => {
    acc[entitlement.key] = entitlement.defaultValue as boolean | number;
    return acc;
  }, {} as Record<PlanEntitlementKey, boolean | number>);

  const emptyExistingPlanEntitlements = availablePlanEntitlements.reduce((acc, entitlement) => {
    acc[entitlement.key] = entitlement.valueType === "boolean" ? false : 0;
    return acc;
  }, {} as Record<PlanEntitlementKey, boolean | number>);

  const emptyPlanFormData = {
    id: "",
    name: "",
    description: "",
    price_awg: 0,
    annual_price_awg: "",
    status: "active",
    display_order: 100,
    badge: "",
    max_loyalty_programs: 1,
    max_customers: 300,
    max_staff: 1,
    is_trial: false,
    trial_days: 7,
    includes_premium_templates: false,
    visibility: "public",
    features: [] as string[],
    entitlements: { ...defaultPlanEntitlements },
  };

  type PlanFormData = typeof emptyPlanFormData;

  const buildPlanEntitlementState = (plan: any): Record<PlanEntitlementKey, boolean | number> => {
    const entitlementRows = Array.isArray(plan?.entitlements) ? plan.entitlements : [];
    const entitlementMap = entitlementRows.reduce((acc: Record<string, boolean | number>, entitlement: any) => {
      if (entitlement.value_type === "boolean") {
        acc[entitlement.key] = Boolean(entitlement.boolean_value);
      }

      if (entitlement.value_type === "number") {
        acc[entitlement.key] = Number(entitlement.number_value || 0);
      }

      return acc;
    }, {});

    return {
      ...emptyExistingPlanEntitlements,
      premium_templates: Boolean(entitlementMap.premium_templates ?? plan?.includes_premium_templates),
      reward_expiration: Boolean(entitlementMap.reward_expiration ?? true),
      custom_card_branding: Boolean(entitlementMap.custom_card_branding ?? plan?.includes_premium_templates),
      advanced_analytics: Boolean(entitlementMap.advanced_analytics),
      quick_stamp_qr: Boolean(entitlementMap.quick_stamp_qr),
      location_management: Boolean(entitlementMap.location_management ?? entitlementMap.max_locations),
      multi_location_management: Boolean(entitlementMap.multi_location_management ?? entitlementMap.max_locations),
      staff_location_assignment: Boolean(entitlementMap.staff_location_assignment ?? entitlementMap.max_locations),
      location_manager: Boolean(entitlementMap.location_manager ?? entitlementMap.max_locations),
      location_analytics: Boolean(entitlementMap.location_analytics ?? entitlementMap.advanced_analytics),
      cross_location_analytics: Boolean(entitlementMap.cross_location_analytics ?? entitlementMap.advanced_analytics),
      location_leaderboard: Boolean(entitlementMap.location_leaderboard ?? entitlementMap.advanced_analytics),
      corporate_branding: Boolean(entitlementMap.corporate_branding ?? entitlementMap.custom_card_branding),
      location_specific_quick_qr: Boolean(entitlementMap.location_specific_quick_qr ?? entitlementMap.quick_stamp_qr),
      vip_member_identification: Boolean(entitlementMap.vip_member_identification),
      excel_member_export: Boolean(entitlementMap.excel_member_export),
      excel_member_import: Boolean(entitlementMap.excel_member_import),
      bulk_member_import: Boolean(entitlementMap.bulk_member_import),
      bulk_member_management: Boolean(entitlementMap.bulk_member_management),
      bulk_member_removal: Boolean(entitlementMap.bulk_member_removal),
      search_stamp_staff_access: Boolean(entitlementMap.search_stamp_staff_access),
      max_locations: Number(entitlementMap.max_locations || 0),
    };
  };

  const getSelectedPlanFeatureLabels = (plan: any) => {
    const entitlementState = buildPlanEntitlementState(plan);

    return availablePlanEntitlements
      .filter((feature) => {
        const value = entitlementState[feature.key];
        return feature.valueType === "boolean" ? Boolean(value) : Number(value || 0) > 0;
      })
      .map((feature) => feature.valueType === "number" ? `${feature.label}: ${Number(entitlementState[feature.key] || 0)}` : feature.label);
  };

  const buildPlanEntitlementPayload = (
    entitlementState: Record<PlanEntitlementKey, boolean | number> = planFormData.entitlements,
    formData: Pick<PlanFormData, "max_loyalty_programs" | "max_customers" | "max_staff"> = planFormData
  ) => [
    ...booleanPlanEntitlements.map((feature) => ({
      key: feature.key,
      value_type: "boolean",
      boolean_value: Boolean(entitlementState[feature.key]),
    })),
    ...numberPlanEntitlements.map((feature) => ({
      key: feature.key,
      value_type: "number",
      number_value: Number(entitlementState[feature.key] || 0),
    })),
    {
      key: "max_loyalty_programs",
      value_type: "number",
      number_value: Number(formData.max_loyalty_programs),
    },
    {
      key: "max_customers",
      value_type: "number",
      number_value: Number(formData.max_customers),
    },
    {
      key: "max_staff",
      value_type: "number",
      number_value: Number(formData.max_staff),
    },
  ];

  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [duplicatingPlan, setDuplicatingPlan] = useState<any | null>(null);
  const [planToDelete, setPlanToDelete] = useState<any | null>(null);
  const [deletingPlanId, setDeletingPlanId] = useState<string | null>(null);
  const [savingPlan, setSavingPlan] = useState(false);
  const [planFormData, setPlanFormData] = useState(emptyPlanFormData);

  const emptyAddonFormData = {
    id: "",
    name: "",
    slug: "",
    description: "",
    addon_type: "customer_capacity",
    capacity_amount: 100,
    monthly_price_awg: 0,
    status: "active",
    display_order: 100,
    provider: "",
    provider_product_id: "",
    provider_price_id: "",
  };

  const [editingAddon, setEditingAddon] = useState<any | null>(null);
  const [isCreatingAddon, setIsCreatingAddon] = useState(false);
  const [savingAddon, setSavingAddon] = useState(false);
  const [addonFormData, setAddonFormData] = useState(emptyAddonFormData);

  const [businessAddonFormData, setBusinessAddonFormData] = useState({
    business_id: "",
    addon_id: "",
    quantity: 1,
    current_period_end: "",
  });
  const [assigningBusinessAddon, setAssigningBusinessAddon] = useState(false);
  const [cancellingBusinessAddonId, setCancellingBusinessAddonId] = useState<string | null>(null);
  const [reviewingAddonRequestId, setReviewingAddonRequestId] = useState<string | null>(null);
  const [assigningContractId, setAssigningContractId] = useState<string | null>(null);
  const [renewingContractId, setRenewingContractId] = useState<string | null>(null);
  const [contractDrafts, setContractDrafts] = useState<Record<string, { term: string; startDate: string }>>({});

  // Payment review states
  const [reviewingPayment, setReviewingPayment] = useState<any | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [processing, setProcessing] = useState(false);
  const [restorationRenewalDate, setRestorationRenewalDate] = useState("");
  const [holdTarget, setHoldTarget] = useState<any | null>(null);
  const [holdReason, setHoldReason] = useState("");
  const [holdNote, setHoldNote] = useState("");
  const [placingHold, setPlacingHold] = useState(false);
  const [overdueReminderSummary, setOverdueReminderSummary] = useState<OverdueReminderSummary | null>(null);
  const [overdueReminderInvoices, setOverdueReminderInvoices] = useState<OverdueReminderInvoice[]>([]);
  const [loadingOverdueReminders, setLoadingOverdueReminders] = useState(false);
  const [updatingOverdueReminder, setUpdatingOverdueReminder] = useState<string | null>(null);
  const [previewOverdueInvoice, setPreviewOverdueInvoice] = useState<OverdueReminderInvoice | null>(null);
  const [manualReminderBusinesses, setManualReminderBusinesses] = useState<ManualReminderBusiness[]>([]);
  const [manualReminderHistory, setManualReminderHistory] = useState<ManualReminderHistory[]>([]);
  const [manualReminderSearch, setManualReminderSearch] = useState("");
  const [selectedManualReminderBusinessId, setSelectedManualReminderBusinessId] = useState("");
  const [manualReminderMessage, setManualReminderMessage] = useState(defaultManualReminderMessage);
  const [sendingManualReminder, setSendingManualReminder] = useState(false);
  const [previewManualReminderOpen, setPreviewManualReminderOpen] = useState(false);
  const [manualReminderToArchive, setManualReminderToArchive] = useState<ManualReminderHistory | null>(null);
  const [archivingManualReminderId, setArchivingManualReminderId] = useState<string | null>(null);
  const [manualReminderAmountDue, setManualReminderAmountDue] = useState("");
  const [manualReminderBillingPeriod, setManualReminderBillingPeriod] = useState("");
  const [manualReminderDueDate, setManualReminderDueDate] = useState("");
  const [manualReminderReferenceNote, setManualReminderReferenceNote] = useState("");
  const [setupRequests, setSetupRequests] = useState<SetupRequestRecord[]>([]);
  const [loadingSetupRequests, setLoadingSetupRequests] = useState(false);
  const [reviewingSetupRequestId, setReviewingSetupRequestId] = useState<string | null>(null);
  const [selectedSetupRequest, setSelectedSetupRequest] = useState<SetupRequestRecord | null>(null);
  const [openingSetupRequestId, setOpeningSetupRequestId] = useState<string | null>(null);
  const [revokingSetupSessionId, setRevokingSetupSessionId] = useState<string | null>(null);
  const [announcements, setAnnouncements] = useState<AnnouncementAdminRecord[]>([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);
  const [updatingAnnouncementId, setUpdatingAnnouncementId] = useState<string | null>(null);
  const [deletingAnnouncementId, setDeletingAnnouncementId] = useState<string | null>(null);
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    message: "",
  });

  // Customer deletion states
  const [customerToDelete, setCustomerToDelete] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Business deletion states
  const [businessToDelete, setBusinessToDelete] = useState<any | null>(null);
  const [deletingBusiness, setDeletingBusiness] = useState(false);
  const [approving, setApproving] = useState<string | null>(null);
  const [assigningPlanId, setAssigningPlanId] = useState<string | null>(null);
  const [retryingEmail, setRetryingEmail] = useState<string | null>(null);
  const [retryingAdminEmail, setRetryingAdminEmail] = useState<string | null>(null);

  // Website settings states
  const [footerSettings, setFooterSettings] = useState({
    aboutText: "",
    copyrightText: "",
  });
  const [savingSettings, setSavingSettings] = useState(false);

  // Website Pages state
  const [pages, setPages] = useState<any[]>([]);
  const [editingPage, setEditingPage] = useState<any | null>(null);
  const [savingPage, setSavingPage] = useState(false);

  // Bank Details state
  const [bankDetails, setBankDetails] = useState({
    bankName: "",
    accountHolder: "",
    accountNumber: "",
    iban: "",
    swiftBic: "",
    bankAddress: "",
    paymentReference: "",
    additionalInstructions: "",
  });
  const [savingBankDetails, setSavingBankDetails] = useState(false);

  // 2FA States
  const [mfaFactors, setMfaFactors] = useState<any[]>([]);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [isEnrollingMfa, setIsEnrollingMfa] = useState(false);
  const [mfaQrCode, setMfaQrCode] = useState("");
  const [mfaSecret, setMfaSecret] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState("");
  const [mfaVerifyCode, setMfaVerifyCode] = useState("");
  const [mfaLoading, setMfaLoading] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, []);

  useEffect(() => {
    const container = adminTabsScrollRef.current;
    if (!container) return;

    const activeTab = container.querySelector('[role="tab"][data-state="active"]') as HTMLElement | null;
    if (!activeTab) return;

    activeTab.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [activeAdminTab]);

  const stopBackupPolling = useCallback(() => {
    if (backupPollingIntervalRef.current) {
      clearInterval(backupPollingIntervalRef.current);
      backupPollingIntervalRef.current = null;
    }
    backupPollingGraceUntilRef.current = 0;
    setBackupPolling(false);
  }, []);

  const fetchBackupStatuses = useCallback(async () => {
    if (backupPollInFlightRef.current) return null;

    try {
      backupPollInFlightRef.current = true;
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Super Admin session is required to poll backup status.");

      const response = await fetch("/api/admin/backups", {
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
        },
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Failed to refresh backup status.");

      const nextBackups = result.backups || [];
      const hasActiveBackups = hasActiveBackupJobs(nextBackups);
      setBackups(nextBackups);
      setRunningBackup(hasActiveBackups);
      setLastBackupPollAt(new Date().toISOString());

      if (!hasActiveBackups && Date.now() > backupPollingGraceUntilRef.current) {
        stopBackupPolling();
      }

      return hasActiveBackups;
    } catch (err) {
      console.error("Backup status polling failed:", err);
      return null;
    } finally {
      backupPollInFlightRef.current = false;
    }
  }, [stopBackupPolling]);

  const startBackupPolling = useCallback((graceMs = 0) => {
    if (graceMs > 0) {
      backupPollingGraceUntilRef.current = Math.max(backupPollingGraceUntilRef.current, Date.now() + graceMs);
    }

    if (backupPollingIntervalRef.current) return;

    setBackupPolling(true);
    void fetchBackupStatuses();
    backupPollingIntervalRef.current = setInterval(() => {
      void fetchBackupStatuses();
    }, 4000);
  }, [fetchBackupStatuses]);

  useEffect(() => {
    if (isAdmin !== true) return;

    if (hasActiveBackupJobs(backups)) {
      startBackupPolling();
      return;
    }

    if (Date.now() > backupPollingGraceUntilRef.current) {
      stopBackupPolling();
    }
  }, [backups, isAdmin, startBackupPolling, stopBackupPolling]);

  useEffect(() => {
    return () => {
      stopBackupPolling();
    };
  }, [stopBackupPolling]);

  useEffect(() => {
    if (isAdmin !== true || activeAdminTab !== "backups" || backupReportsRequestedRef.current) return;
    backupReportsRequestedRef.current = true;
    setLoadingSchemaRecoveryReview(true);
    void loadBackupReports().finally(() => setLoadingSchemaRecoveryReview(false));
  }, [isAdmin, activeAdminTab]);

  const checkAdmin = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth/login");
        return;
      }

      const mfaRequirement = await getMfaRouteRequirement();
      if (mfaRequirement.required) {
        router.replace(buildMfaRedirect(router.asPath));
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("is_super_admin, role")
        .eq("id", user.id)
        .single();

      if (error || (!profile?.is_super_admin && profile?.role !== 'super_admin')) {
        setIsAdmin(false);
        router.push("/dashboard");
        return;
      }

      setIsAdmin(true);
      await Promise.all([fetchAdminData(), fetchMfaFactors()]);
    } catch (err) {
      console.error(err);
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomersPage = useCallback(async (page: number) => {
    try {
      setCustomersLoading(true);

      const safePage = Math.max(1, page);
      const from = (safePage - 1) * ADMIN_CUSTOMERS_PAGE_SIZE;
      const to = from + ADMIN_CUSTOMERS_PAGE_SIZE - 1;

      const { data, count, error } = await supabase
        .from("customers")
        .select("id, user_id, name, email, phone, avatar, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) {
        throw error;
      }

      const totalCount = count || 0;
      const totalPages = Math.max(1, Math.ceil(totalCount / ADMIN_CUSTOMERS_PAGE_SIZE));
      const normalizedPage = Math.min(safePage, totalPages);

      setCustomersTotalCount(totalCount);
      setGlobalStats((current) => ({
        ...current,
        totalCustomers: totalCount,
      }));

      if (normalizedPage !== safePage) {
        setCustomersPage(normalizedPage);
        return;
      }

      setCustomers(data || []);
    } catch (customerError) {
      console.error("Error fetching paginated customers:", customerError);
      setCustomers([]);
      setCustomersTotalCount(0);
      setGlobalStats((current) => ({
        ...current,
        totalCustomers: 0,
      }));
    } finally {
      setCustomersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin !== true) return;
    void fetchCustomersPage(customersPage);
  }, [customersPage, fetchCustomersPage, isAdmin]);

  useEffect(() => {
    if (isAdmin !== true) return;

    const channel = supabase
      .channel("superadmin_customer_counter")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "customers" },
        () => {
          void fetchCustomersPage(customersPage);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [customersPage, fetchCustomersPage, isAdmin]);

  const fetchMfaFactors = async () => {
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (!error && data && data.totp) {
      setMfaFactors(data.totp.filter((f: any) => f.status === 'verified'));
      const unverified = data.totp.find((f: any) => f.status === 'unverified');
      setPendingFactorId(unverified ? unverified.id : null);
    }
  };

  const handleCancelPendingSetup = async (factorIdToCancel?: string) => {
    const targetId = factorIdToCancel || pendingFactorId;
    if (!targetId) return;
    setMfaLoading(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId: targetId });
      if (error) throw error;
      toast({ title: t("admin.security.setupCanceled"), description: t("admin.security.setupCanceledDescription") });
      setPendingFactorId(null);
      setIsEnrollingMfa(false);
      await fetchMfaFactors();
    } catch (err: any) {
      toast({ title: t("admin.security.cancelFailed"), description: err.message, variant: "destructive" });
    } finally {
      setMfaLoading(false);
    }
  };

  const handleEnableMfa = async () => {
    setMfaLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.enroll({ 
        factorType: 'totp',
        friendlyName: 'Super Admin (Royalty Stamp)'
      });
      if (error) throw error;
      
      setMfaQrCode(data.totp.qr_code);
      setMfaSecret(data.totp.secret);
      setMfaFactorId(data.id);
      setPendingFactorId(data.id);
      setIsEnrollingMfa(true);
    } catch (err: any) {
      toast({ title: t("admin.security.setupFailed"), description: err.message, variant: "destructive" });
    } finally {
      setMfaLoading(false);
    }
  };

  const handleVerifyMfaSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setMfaLoading(true);
    try {
      const challenge = await supabase.auth.mfa.challenge({ factorId: mfaFactorId });
      if (challenge.error) throw challenge.error;
      const verify = await supabase.auth.mfa.verify({ factorId: mfaFactorId, challengeId: challenge.data.id, code: mfaVerifyCode });
      if (verify.error) throw verify.error;
      toast({ title: t("admin.security.enabledTitle"), description: t("admin.security.enabledDescription") });
      setIsEnrollingMfa(false);
      setMfaVerifyCode("");
      await fetchMfaFactors();
    } catch (err: any) {
      toast({ title: t("admin.security.verificationFailed"), description: err.message || t("admin.security.invalidCode"), variant: "destructive" });
    } finally {
      setMfaLoading(false);
    }
  };

  const handleDisableMfa = async (factorId: string) => {
    if (!window.confirm(t("admin.security.disableConfirm"))) return;
    setMfaLoading(true);
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) throw error;
      toast({ title: t("admin.security.disabledTitle"), description: t("admin.security.disabledDescription") });
      await fetchMfaFactors();
    } catch (err: any) {
      toast({ title: t("admin.security.disableFailed"), description: err.message, variant: "destructive" });
    } finally {
      setMfaLoading(false);
    }
  };

  const fetchAdminApiList = async (path: string, accessToken: string, key: string, fallbackError: string) => {
    const response = await fetch(path, {
      headers: {
        "Authorization": `Bearer ${accessToken}`,
      },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.error || fallbackError);
    }
    return (result[key] || []) as any[];
  };

  const loadBackupList = async (accessToken: string) => {
    try {
      let backupsData: any[] = [];
      const backupsResponse = await fetch("/api/admin/backups", {
        headers: {
          "Authorization": `Bearer ${accessToken}`,
        },
      });
      if (backupsResponse.ok) {
        const backupsResult = await backupsResponse.json();
        backupsData = backupsResult.backups || [];
      }
      setBackups(backupsData);
      const activeBackups = hasActiveBackupJobs(backupsData);
      setRunningBackup(activeBackups);
      if (activeBackups) {
        startBackupPolling();
      }
    } catch (err) {
      console.error("Error loading backups:", err);
    }
  };

  const fetchOverdueReminders = async (accessTokenOverride?: string) => {
    try {
      setLoadingOverdueReminders(true);
      const accessToken = accessTokenOverride || (await supabase.auth.getSession()).data.session?.access_token;
      if (!accessToken) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/overdue-reminders", {
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Accept": "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to load overdue reminders.");
      }

      setOverdueReminderSummary(result.summary || null);
      setOverdueReminderInvoices(result.invoices || []);
      setManualReminderBusinesses(result.manualBusinesses || []);
      setManualReminderHistory(result.manualHistory || []);
    } catch (err) {
      console.error("Error loading overdue reminders:", err);
      setOverdueReminderSummary(null);
      setOverdueReminderInvoices([]);
      setManualReminderBusinesses([]);
      setManualReminderHistory([]);
    } finally {
      setLoadingOverdueReminders(false);
    }
  };

  const fetchSetupRequests = useCallback(async (accessTokenOverride?: string) => {
    try {
      setLoadingSetupRequests(true);
      const accessToken = accessTokenOverride || (await supabase.auth.getSession()).data.session?.access_token;
      if (!accessToken) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/setup-requests", {
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Accept": "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to load setup requests.");
      }

      setSetupRequests(result.requests || []);
    } catch (err) {
      console.error("Error loading setup requests:", err);
      setSetupRequests([]);
    } finally {
      setLoadingSetupRequests(false);
    }
  }, [t]);

  const fetchAnnouncements = useCallback(async (accessTokenOverride?: string) => {
    try {
      setAnnouncementsLoading(true);
      const accessToken = accessTokenOverride || (await supabase.auth.getSession()).data.session?.access_token;
      if (!accessToken) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/announcements", {
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Accept": "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to load announcements.");
      }

      setAnnouncements(Array.isArray(result.announcements) ? result.announcements : []);
    } catch (err) {
      console.error("Error loading announcements:", err);
      setAnnouncements([]);
    } finally {
      setAnnouncementsLoading(false);
    }
  }, [t]);

  const fetchBusinessPresence = useCallback(async () => {
    try {
      const { data, error } = await (supabase as any)
        .from("business_user_presence")
        .select("user_id, business_id, last_seen_at, is_online");

      if (error) {
        throw error;
      }

      const rows = Array.isArray(data) ? data as BusinessPresenceRow[] : [];
      setBusinessPresenceRows(rows);
      setBusinessPresenceById(buildBusinessPresenceSummary(rows));
    } catch (presenceError) {
      console.error("Error loading business presence:", presenceError);
      setBusinessPresenceRows([]);
      setBusinessPresenceById({});
    }
  }, []);

  useEffect(() => {
    if (isAdmin !== true) return;

    const channel = supabase
      .channel("superadmin_business_presence")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "business_user_presence" },
        () => {
          void fetchBusinessPresence();
        }
      )
      .subscribe();

    const staleRefreshInterval = window.setInterval(() => {
      setBusinessPresenceById(buildBusinessPresenceSummary(businessPresenceRows));
    }, PRESENCE_STALE_REFRESH_INTERVAL_MS);

    void fetchBusinessPresence();

    return () => {
      window.clearInterval(staleRefreshInterval);
      supabase.removeChannel(channel);
    };
  }, [businessPresenceRows, fetchBusinessPresence, isAdmin]);

  useEffect(() => {
    if (isAdmin !== true) return;

    const channel = supabase
      .channel("superadmin_setup_request_notifications")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "setup_assistance_requests" },
        () => {
          void fetchSetupRequests();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchSetupRequests, isAdmin]);

  const handleReviewSetupRequest = async (requestId: string, status: "accepted" | "declined") => {
    try {
      setReviewingSetupRequestId(requestId);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/setup-requests", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify({ requestId, status }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Setup request review failed.");
      }

      setSetupRequests(result.requests || []);
      if (selectedSetupRequest?.id === requestId) {
        const refreshed = (result.requests || []).find((request: SetupRequestRecord) => request.id === requestId) || null;
        setSelectedSetupRequest(refreshed);
      }

      toast({
        title: status === "accepted" ? "Setup request accepted" : "Setup request declined",
        description: "The request status has been updated successfully.",
      });
    } catch (err: any) {
      toast({
        title: "Setup request update failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setReviewingSetupRequestId(null);
    }
  };

  const handleCreateAnnouncement = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!announcementForm.title.trim() || !announcementForm.message.trim()) {
      toast({
        title: "Announcement details required",
        description: "Enter both a title and a message before creating an announcement.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSavingAnnouncement(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify({
          title: announcementForm.title,
          message: announcementForm.message,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Announcement creation failed.");
      }

      setAnnouncementForm({ title: "", message: "" });
      toast({
        title: "Announcement created",
        description: "The announcement was saved. Publish it when you are ready for Business Admins to see it.",
      });
      await fetchAnnouncements(session.access_token);
    } catch (err: any) {
      toast({
        title: "Announcement creation failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSavingAnnouncement(false);
    }
  };

  const handleToggleAnnouncementPublished = async (announcement: AnnouncementAdminRecord, nextPublished: boolean) => {
    try {
      setUpdatingAnnouncementId(announcement.id);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify({
          action: nextPublished ? "publish" : "unpublish",
          announcementId: announcement.id,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Announcement publish state update failed.");
      }

      toast({
        title: nextPublished ? "Announcement published" : "Announcement unpublished",
        description: nextPublished
          ? "Business Admins will now see this announcement until they acknowledge it."
          : "This announcement is no longer shown to Business Admins.",
      });
      await fetchAnnouncements(session.access_token);
    } catch (err: any) {
      toast({
        title: "Announcement update failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setUpdatingAnnouncementId(null);
    }
  };

  const handleDeleteAnnouncement = async (announcement: AnnouncementAdminRecord) => {
    if (!window.confirm(`Delete announcement "${announcement.title}"? This cannot be undone.`)) {
      return;
    }

    try {
      setDeletingAnnouncementId(announcement.id);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify({
          action: "delete",
          announcementId: announcement.id,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Announcement deletion failed.");
      }

      toast({
        title: "Announcement deleted",
        description: "The announcement and its popup availability were removed.",
      });
      await fetchAnnouncements(session.access_token);
    } catch (err: any) {
      toast({
        title: "Announcement deletion failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setDeletingAnnouncementId(null);
    }
  };

  const handleOpenBusinessSetup = async (requestId: string) => {
    try {
      setOpeningSetupRequestId(requestId);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/setup-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify({ requestId }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success || !result.session?.sessionId) {
        throw new Error(result.error || "Business setup could not be opened.");
      }

      router.push(`/admin/setup/${result.session.sessionId}`);
    } catch (err: any) {
      toast({ title: "Business setup unavailable", description: err.message, variant: "destructive" });
      setOpeningSetupRequestId(null);
    }
  };

  const handleRevokeSetupSession = async (sessionId: string) => {
    try {
      setRevokingSetupSessionId(sessionId);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/setup-session", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify({ sessionId }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Setup session could not be revoked.");
      }

      toast({ title: "Setup session revoked", description: "The remote setup session can no longer perform setup actions." });
      await fetchSetupRequests(session.access_token);
    } catch (err: any) {
      toast({ title: "Revoke failed", description: err.message, variant: "destructive" });
    } finally {
      setRevokingSetupSessionId(null);
    }
  };

  const handleUpdateOverdueReminderSetting = async (payload: { action: "global"; enabled: boolean } | { action: "business"; businessId: string; enabled: boolean }) => {
    const updateKey = payload.action === "global" ? "global" : payload.businessId;

    try {
      setUpdatingOverdueReminder(updateKey);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/overdue-reminders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Overdue reminder setting update failed.");
      }

      setOverdueReminderSummary(result.summary || null);
      setOverdueReminderInvoices(result.invoices || []);
      setManualReminderBusinesses(result.manualBusinesses || []);
      setManualReminderHistory(result.manualHistory || []);
      toast({
        title: "Overdue reminders updated",
        description: payload.action === "global" ? "Global reminder availability has been saved." : "The business reminder setting has been saved.",
      });
    } catch (err: any) {
      toast({
        title: "Reminder update failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setUpdatingOverdueReminder(null);
    }
  };

  const loadBackupReports = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    await Promise.all([
      loadBackupList(session.access_token),
      (async () => {
        try {
          const restorePointsResponse = await fetch("/api/admin/backups/restore-points", {
            headers: {
              "Authorization": `Bearer ${session.access_token}`,
            },
          });

          if (restorePointsResponse.ok) {
            const restorePointsResult = await restorePointsResponse.json();
            setRestorePointInventory(restorePointsResult.inventory || null);
          }
        } catch (err) {
          console.error("Error loading restore points:", err);
        }
      })(),
      (async () => {
        try {
          const schemaRecoveryReviewResponse = await fetch("/api/admin/backups/schema-recovery-review", {
            headers: {
              "Authorization": `Bearer ${session.access_token}`,
              "Accept": "application/json",
            },
          });

          const schemaRecoveryReviewResult = await schemaRecoveryReviewResponse.json().catch(() => ({}));
          if (schemaRecoveryReviewResponse.ok && schemaRecoveryReviewResult.success) {
            setSchemaRecoveryReview(schemaRecoveryReviewResult.report || null);
            setSchemaRecoveryReviewError(null);
          } else {
            setSchemaRecoveryReview(null);
            setSchemaRecoveryReviewError(schemaRecoveryReviewResult.error || "Schema recovery review is unavailable.");
          }
        } catch (err) {
          console.error("Error loading schema recovery review:", err);
          setSchemaRecoveryReviewError("Schema recovery review is unavailable.");
        }
      })(),
    ]);
  };

  const fetchAdminData = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;

      if (accessToken) {
        void loadBackupList(accessToken);
        void fetchOverdueReminders(accessToken);
        void fetchSetupRequests(accessToken);
        void fetchAnnouncements(accessToken);
      }

      const apiListOrEmpty = (path: string, key: string, fallbackError: string) =>
        accessToken ? fetchAdminApiList(path, accessToken, key, fallbackError) : Promise.resolve([] as any[]);

      const [
        plansResult,
        addonsResult,
        businessAddonsResult,
        businessesResult,
        paymentsResult,
        notificationReadsResult,
        contractRemindersResult,
        unconfirmedResult,
        countsResult,
        footerResult,
        pagesResult,
        bankResult,
      ] = await Promise.allSettled([
        apiListOrEmpty("/api/admin/plans", "plans", t("admin.api.failedLoadPlans")),
        apiListOrEmpty("/api/admin/addons", "addons", t("admin.api.failedLoadAddons")),
        apiListOrEmpty("/api/admin/business-addons", "businessAddons", t("admin.api.failedLoadBusinessAddons")),
        supabase
          .from("businesses")
          .select(`
            id,
            business_name,
            slug,
            status,
            subscription_plan,
            created_at,
            owner_id,
            trial_start,
            trial_end,
            contract_term_months,
            contract_start_date,
            contract_end_date,
            contract_status,
            renewal_date,
            approval_email_status,
            approval_email_error,
            admin_notify_status,
            admin_notify_error,
            email_logs (
              id, email_type, status, attempt_count, error_message, sent_at
            )
          `)
          .order("created_at", { ascending: false }),
        supabase
          .from("subscription_payments")
          .select(`
            *,
            businesses!inner(business_name, slug)
          `)
          .order("created_at", { ascending: false }),
        (supabase as any)
          .from("super_admin_notification_reads")
          .select("source_type, source_id, read_at, cleared_at"),
        (supabase as any)
          .from("contract_reminders")
          .select(`
            id,
            business_id,
            contract_end_date,
            reminder_type,
            recipient_type,
            status,
            sent_at,
            created_at,
            businesses (
              id,
              business_name,
              subscription_plan,
              contract_term_months,
              contract_end_date
            )
          `)
          .eq("recipient_type", "super_admin")
          .order("created_at", { ascending: false })
          .limit(50),
        (async () => {
          if (!accessToken) return null;
          const unconfirmedResponse = await fetch("/api/admin/unconfirmed-users", {
            headers: {
              "Authorization": `Bearer ${accessToken}`,
            },
          });
          if (!unconfirmedResponse.ok) return [] as UnconfirmedAuthUser[];
          const unconfirmedJson = await unconfirmedResponse.json();
          return (unconfirmedJson.users || []) as UnconfirmedAuthUser[];
        })(),
        Promise.all([
          supabase.from("businesses").select("*", { count: "exact", head: true }),
          supabase.from("customers").select("*", { count: "exact", head: true }),
          supabase.from("stamp_transactions").select("*", { count: "exact", head: true }),
        ]),
        supabase
          .from("website_settings")
          .select("value")
          .eq("key", "footer")
          .maybeSingle(),
        supabase
          .from("website_pages")
          .select("*")
          .order("title"),
        supabase
          .from("website_settings")
          .select("value")
          .eq("key", "bank_details")
          .maybeSingle(),
      ]);

      const settledValue = <T,>(result: PromiseSettledResult<T>, label: string): T | undefined => {
        if (result.status === "fulfilled") return result.value;
        console.error(`Error fetching admin ${label}:`, result.reason);
        return undefined;
      };

      const plansData = settledValue(plansResult, "plans");
      if (plansData) setPlans(plansData);

      const addonsData = settledValue(addonsResult, "add-ons");
      if (addonsData) setAddons(addonsData);

      const businessAddonsData = settledValue(businessAddonsResult, "business add-ons");
      if (businessAddonsData) setBusinessAddonSubscriptions(businessAddonsData);

      const bizData = settledValue(businessesResult, "businesses")?.data || [];
      setBusinesses(bizData);

      setPayments(settledValue(paymentsResult, "payments")?.data || []);

      const notificationReadsData = settledValue(notificationReadsResult, "notification reads")?.data;
      const readsMap = (notificationReadsData || []).reduce((acc: Record<string, string>, row: any) => {
        acc[notificationKey(row.source_type, row.source_id)] = row.read_at;
        return acc;
      }, {});
      const clearsMap = (notificationReadsData || []).reduce((acc: Record<string, string>, row: any) => {
        if (row.cleared_at) {
          acc[notificationKey(row.source_type, row.source_id)] = row.cleared_at;
        }
        return acc;
      }, {});
      setNotificationReads(readsMap);
      setNotificationClears(clearsMap);

      setContractReminders(settledValue(contractRemindersResult, "contract reminders")?.data || []);

      const unconfirmedData = settledValue(unconfirmedResult, "unconfirmed users");
      if (unconfirmedData !== null) {
        setUnconfirmedUsers(unconfirmedData || []);
      }

      const counts = settledValue(countsResult, "platform stats");
      const totalBiz = counts?.[0]?.count;
      const totalCust = counts?.[1]?.count;
      const totalStamps = counts?.[2]?.count;

      const trialPlanIds = (plansData || []).filter((p: any) => p.is_trial).map((p: any) => p.id);
      const now = new Date();
      let activeTrials = 0;
      let expiredTrials = 0;

      bizData.forEach((biz: any) => {
        if (biz.subscription_plan && trialPlanIds.includes(biz.subscription_plan)) {
          if (biz.trial_end && new Date(biz.trial_end) < now) {
            expiredTrials++;
          } else {
            activeTrials++;
          }
        }
      });

      setGlobalStats({
        totalBusinesses: totalBiz || 0,
        activeSubscribers: bizData.filter((b: any) => b.subscription_plan && b.status === "active").length || 0,
        totalCustomers: totalCust || 0,
        totalStamps: totalStamps || 0,
        activeTrials,
        expiredTrials,
      });

      const footerData = settledValue(footerResult, "footer settings")?.data;
      if (footerData && footerData.value) {
        const val = footerData.value as any;
        setFooterSettings({
          aboutText: val.aboutText || "",
          copyrightText: val.copyrightText || "",
        });
      }

      const pagesData = settledValue(pagesResult, "website pages")?.data;
      if (pagesData) {
        setPages(withAboutPageFallback(pagesData));
      } else {
        setPages(withAboutPageFallback([]));
      }

      const bankData = settledValue(bankResult, "bank details")?.data;
      if (bankData && bankData.value) {
        const val = bankData.value as any;
        setBankDetails({
          bankName: val.bankName || "",
          accountHolder: val.accountHolder || "",
          accountNumber: val.accountNumber || "",
          iban: val.iban || "",
          swiftBic: val.swiftBic || "",
          bankAddress: val.bankAddress || "",
          paymentReference: val.paymentReference || "",
          additionalInstructions: val.additionalInstructions || "",
        });
      }

      await fetchCustomersPage(customersPage);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    }
  }, [customersPage, fetchAnnouncements, fetchCustomersPage, fetchSetupRequests, t]);

  const pendingBusinessRegistrations = businesses.filter((business) => business.status === "pending");

  const contractReminderNotifications = contractReminders
    .filter((reminder) => {
      const business = Array.isArray(reminder.businesses) ? reminder.businesses[0] : reminder.businesses;
      return business?.contract_end_date === reminder.contract_end_date;
    })
    .map((reminder) => {
      const business = Array.isArray(reminder.businesses) ? reminder.businesses[0] : reminder.businesses;
      const plan = plans.find((item) => item.id === business?.subscription_plan);
      const planName = plan?.name || business?.subscription_plan || t("admin.common.noPlanAssigned");
      const termText = business?.contract_term_months ? t("admin.contract.monthTerm", { months: business.contract_term_months }) : t("admin.contract.termUnassigned");
      const expirationDate = formatContractDisplayDate(reminder.contract_end_date, locale, t("admin.contract.unknownDate"));
      const isExpired = reminder.reminder_type === "expiration";

      return {
        id: notificationKey("contract_reminder", String(reminder.id)),
        sourceType: "contract_reminder",
        sourceId: String(reminder.id),
        type: reminder.reminder_type === "expiration"
          ? t("admin.contract.expired")
          : t("admin.contract.expiringIn", {
              days: reminder.reminder_type.replace("_days", "").replace("_day", ""),
              plural: reminder.reminder_type === "1_day" ? "" : "s",
            }),
        businessName: business?.business_name || t("admin.common.unknownBusiness"),
        description: isExpired
          ? t("admin.contract.expiredDescription", { planName, termText, expirationDate })
          : t("admin.contract.expiringDescription", {
              planName,
              termText,
              expirationDate,
              daysText: getContractReminderDaysText(reminder.reminder_type, t),
            }),
        createdAt: reminder.sent_at || reminder.created_at,
        status: "pending" as const,
        destination: "merchants" as const,
        relatedRecord: reminder,
      };
    });

  const setupRequestNotifications: SuperAdminNotification[] = setupRequests.flatMap<SuperAdminNotification>((request) => {
    if (request.status === "pending") {
      return [{
        id: notificationKey("setup_request", `${request.id}:pending:${request.requestedAt}`),
        sourceType: "setup_request",
        sourceId: `${request.id}:pending:${request.requestedAt}`,
        type: "New setup request",
        businessName: request.businessName,
        description: `${request.requestedByEmail || request.requestedBy} submitted a setup assistance request.`,
        createdAt: request.requestedAt,
        status: "pending" as const,
        destination: "setup_requests" as const,
        relatedRecord: request,
        label: "View Request",
      }];
    }

    if (request.status === "changes_requested" && request.changesRequestedAt) {
      return [{
        id: notificationKey("setup_request", `${request.id}:changes_requested:${request.changesRequestedAt}`),
        sourceType: "setup_request",
        sourceId: `${request.id}:changes_requested:${request.changesRequestedAt}`,
        type: "Setup changes requested",
        businessName: request.businessName,
        description: request.changeRequestFeedback ? `asked for changes: "${request.changeRequestFeedback}"` : "asked for changes to the proposed setup.",
        createdAt: request.changesRequestedAt,
        status: "pending" as const,
        destination: "setup_requests" as const,
        relatedRecord: request,
        label: "Changes requested",
      }];
    }
    if (request.status === "completed" && request.approvedAt) {
      return [{
        id: notificationKey("setup_request", `${request.id}:completed:${request.approvedAt}`),
        sourceType: "setup_request",
        sourceId: `${request.id}:completed:${request.approvedAt}`,
        type: "Setup approved",
        businessName: request.businessName,
        description: `approved and activated the setup${request.approvedBy ? ` (${request.approvedBy})` : ""}.`,
        createdAt: request.approvedAt,
        status: "approved" as const,
        destination: "setup_requests" as const,
        relatedRecord: request,
        label: "Approved",
      }];
    }
    return [];
  });

  const superAdminNotifications: SuperAdminNotification[] = [
    ...contractReminderNotifications,
    ...setupRequestNotifications,
    ...businessAddonSubscriptions
      .filter((subscription) => subscription.status === "inactive" && subscription.payment_status === "pending")
      .map((subscription) => {
        const addon = Array.isArray(subscription.subscription_addons) ? subscription.subscription_addons[0] : subscription.subscription_addons;
        const business = Array.isArray(subscription.businesses) ? subscription.businesses[0] : subscription.businesses;
        const addedCapacity = Number(addon?.capacity_amount || 0) * Number(subscription.quantity || 1);

        return {
          id: notificationKey("business_addon_subscription", subscription.id),
          sourceType: "business_addon_subscription",
          sourceId: String(subscription.id),
          type: t("admin.notifications.addonRequest"),
          businessName: business?.business_name || t("admin.common.unknownBusiness"),
          description: isQuickStampAddon(addon)
            ? t("admin.notifications.quickStampRequested")
            : t("admin.notifications.customersRequested", { count: addedCapacity.toLocaleString() }),
          createdAt: subscription.created_at,
          status: "pending" as const,
          destination: "addons" as const,
          relatedRecord: subscription,
        };
      }),
    ...payments
      .filter((payment) => payment.metadata?.kind === "subscription_plan_change" || payment.metadata?.kind === "account_restoration")
      .map((payment) => {
        const isRestoration = payment.metadata?.kind === "account_restoration";
        const changeType = isRestoration
          ? "Account restoration request"
          : payment.metadata?.change_type === "downgrade" ? t("admin.notifications.downgradeRequest") : t("admin.notifications.upgradeRequest");
        const resolvedStatus = payment.status === "approved" ? "approved" : payment.status === "rejected" ? "rejected" : "pending";

        return {
          id: notificationKey("subscription_payment", payment.id),
          sourceType: "subscription_payment",
          sourceId: String(payment.id),
          type: changeType,
          businessName: payment.businesses?.business_name || payment.metadata?.business_name || t("admin.common.unknownBusiness"),
          description: isRestoration
            ? `submitted payment proof (AWG ${Number(payment.amount || 0).toFixed(2)}) to restore an account on hold.`
            : t("admin.notifications.planChangeRequested", {
                currentPlan: payment.metadata?.current_plan_name || t("admin.common.currentPlan"),
                requestedPlan: payment.metadata?.requested_plan_name || payment.plan_id,
              }),
          createdAt: payment.created_at,
          status: resolvedStatus as SuperAdminNotification["status"],
          destination: "payments" as const,
          relatedRecord: payment,
        };
      }),
    ...pendingBusinessRegistrations.map((business) => ({
      id: notificationKey("business_registration", business.id),
      sourceType: "business_registration",
      sourceId: String(business.id),
      type: t("admin.notifications.businessRegistration"),
      businessName: business.business_name || t("admin.common.unknownBusiness"),
      description: t("admin.notifications.awaitingApproval"),
      createdAt: business.created_at,
      status: "pending" as const,
      destination: "merchants" as const,
      relatedRecord: business,
    })),
  ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  const visibleSuperAdminNotifications = superAdminNotifications.filter((notification) => !notificationClears[notification.id]);

  const isNotificationUnread = (notification: SuperAdminNotification) =>
    (notification.status === "pending" || notification.sourceType === "setup_request") && !notificationReads[notification.id];

  const unreadNotificationCount = visibleSuperAdminNotifications.filter(isNotificationUnread).length;
  const unreadNewSetupRequestCount = visibleSuperAdminNotifications.filter((notification) =>
    notification.sourceType === "setup_request" &&
    notification.sourceId.includes(":pending:") &&
    isNotificationUnread(notification)
  ).length;
  const hasVisibleNotifications = visibleSuperAdminNotifications.length > 0;
  const hasClearableReadNotifications = visibleSuperAdminNotifications.some((notification) => !isNotificationUnread(notification));

  const markNotificationsRead = async (notificationsToRead: SuperAdminNotification[]) => {
    if (notificationsToRead.length === 0) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const now = new Date().toISOString();
    const rows = notificationsToRead.map((notification) => ({
      admin_user_id: user.id,
      source_type: notification.sourceType,
      source_id: notification.sourceId,
      read_at: now,
    }));

    const { error } = await (supabase as any)
      .from("super_admin_notification_reads")
      .upsert(rows, { onConflict: "admin_user_id,source_type,source_id" });

    if (!error) {
      setNotificationReads((current) => {
        const next = { ...current };
        notificationsToRead.forEach((notification) => {
          next[notification.id] = now;
        });
        return next;
      });
    }
  };

  const clearNotifications = async (notificationsToClear: SuperAdminNotification[]) => {
    if (notificationsToClear.length === 0) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const now = new Date().toISOString();
    const rows = notificationsToClear.map((notification) => ({
      admin_user_id: user.id,
      source_type: notification.sourceType,
      source_id: notification.sourceId,
      read_at: notificationReads[notification.id] || now,
      cleared_at: now,
    }));

    const { error } = await (supabase as any)
      .from("super_admin_notification_reads")
      .upsert(rows, { onConflict: "admin_user_id,source_type,source_id" });

    if (!error) {
      setNotificationReads((current) => {
        const next = { ...current };
        notificationsToClear.forEach((notification) => {
          next[notification.id] = current[notification.id] || now;
        });
        return next;
      });
      setNotificationClears((current) => {
        const next = { ...current };
        notificationsToClear.forEach((notification) => {
          next[notification.id] = now;
        });
        return next;
      });
    } else {
      throw error;
    }
  };

  const handleConfirmClearNotifications = async () => {
    if (!pendingNotificationClear) return;

    const notificationsToClear =
      pendingNotificationClear.mode === "single" && pendingNotificationClear.notification
        ? [pendingNotificationClear.notification]
        : pendingNotificationClear.mode === "read"
          ? visibleSuperAdminNotifications.filter((notification) => !isNotificationUnread(notification))
          : visibleSuperAdminNotifications;

    if (notificationsToClear.length === 0) {
      setPendingNotificationClear(null);
      return;
    }

    try {
      setClearingNotifications(true);
      await clearNotifications(notificationsToClear);

      toast({
        title: pendingNotificationClear.mode === "all"
          ? "Notifications cleared"
          : pendingNotificationClear.mode === "read"
            ? "Read notifications cleared"
            : "Notification cleared",
        description: "The selected notifications were removed from your list.",
      });

      setPendingNotificationClear(null);
    } catch (err: any) {
      toast({
        title: "Clear failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setClearingNotifications(false);
    }
  };

  const handleToggleNotificationPanel = async () => {
    const nextOpen = !notificationPanelOpen;
    setNotificationPanelOpen(nextOpen);

    if (nextOpen) {
      await markNotificationsRead(visibleSuperAdminNotifications.filter(isNotificationUnread));
    }
  };

  const handleReviewNotification = async (notification: SuperAdminNotification) => {
    await markNotificationsRead([notification]);
    setNotificationPanelOpen(false);
    setActiveAdminTab(notification.destination);

    if (notification.destination === "payments") {
      setReviewingPayment(notification.relatedRecord);
      setAdminNotes("");
    }

    if (notification.destination === "addons") {
      setReviewingAddonRequestId(null);
    }

    if (notification.destination === "setup_requests") {
      setSelectedSetupRequest(notification.relatedRecord);
    }
  };

  const handleToggleBusinessStatus = async (bizId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "active" ? "suspended" : "active";
    if (currentStatus === "on_hold" && !window.confirm("Lift this account hold without a payment approval? The hold will be recorded as lifted by Superadmin.")) return;
    try {
      const { error } = await supabase
        .from("businesses")
        .update({ status: nextStatus })
        .eq("id", bizId);

      if (error) throw error;

      toast({
        title: t("admin.merchants.businessStatusUpdated", { status: nextStatus === "suspended" ? t("admin.merchants.suspend") : t("admin.merchants.activate") }),
        description: t("admin.merchants.statusSaved"),
      });

      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.merchants.statusUpdateFailed"),
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const handlePlaceAccountOnHold = async () => {
    if (!holdTarget) return;
    const reason = holdReason.trim();
    if (reason.length < 3) {
      toast({ title: "Reason required", description: "Enter a reason for placing this account on hold.", variant: "destructive" });
      return;
    }

    try {
      setPlacingHold(true);
      const { error } = await (supabase as any).rpc("place_account_on_hold", {
        p_business_id: holdTarget.id,
        p_reason: reason,
        p_internal_note: holdNote.trim() || null,
      });
      if (error) throw error;

      toast({ title: "Account placed on hold", description: `${holdTarget.business_name} is now On Hold. Business data is preserved.` });
      setHoldTarget(null);
      setHoldReason("");
      setHoldNote("");
      await fetchAdminData();
    } catch (err: any) {
      toast({ title: "Hold failed", description: err.message, variant: "destructive" });
    } finally {
      setPlacingHold(false);
    }
  };

  const handleApproveBusiness = async (bizId: string) => {
    try {
      setApproving(bizId);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/approve-business", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ businessId: bizId, origin: window.location.origin }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t("admin.merchants.approvalFailed"));
      }

      toast({
        title: t("admin.merchants.businessApproved"),
        description: result.emailSent 
          ? t("admin.merchants.approvalEmailSent")
          : t("admin.merchants.approvalEmailFailed"),
        variant: result.emailSent ? "default" : "destructive",
      });

      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.merchants.approvalFailed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setApproving(null);
    }
  };

  const handleRetryEmail = async (bizId: string) => {
    try {
      setRetryingEmail(bizId);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/approve-business", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ businessId: bizId, retryEmail: true, origin: window.location.origin }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t("admin.merchants.notificationFailed"));
      }

      toast({
        title: result.emailSent ? t("admin.merchants.emailResent") : t("admin.merchants.emailFailed"),
        description: result.emailSent 
          ? t("admin.merchants.emailResentDescription")
          : t("admin.merchants.emailFailedDescription", { error: result.error || t("admin.common.unknown") }),
        variant: result.emailSent ? "default" : "destructive",
      });

      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.merchants.retryFailed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setRetryingEmail(null);
    }
  };

  const handleRetryAdminNotification = async (bizId: string) => {
    try {
      setRetryingAdminEmail(bizId);
      
      const response = await fetch("/api/admin/notify-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId: bizId, retryEmail: true, origin: window.location.origin }),
      });

      const result = await response.json();

      if (!result.success && !result.emailSent) {
        throw new Error(result.error || t("admin.merchants.notificationFailed"));
      }

      toast({
        title: result.emailSent ? t("admin.merchants.notificationResent") : t("admin.merchants.notificationFailed"),
        description: result.emailSent
          ? t("admin.merchants.notificationResentDescription")
          : t("admin.merchants.emailFailedDescription", { error: result.error || t("admin.common.unknown") }),
        variant: result.emailSent ? "default" : "destructive",
      });

      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.merchants.retryFailed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setRetryingAdminEmail(null);
    }
  };

  const handleChangePlan = async (bizId: string, planId: string) => {
    try {
      const selectedPlan = plans.find(p => p.id === planId);
      const updateData: any = { subscription_plan: planId };
      
      if (selectedPlan?.is_trial) {
        const now = new Date();
        const end = new Date();
        end.setDate(now.getDate() + (selectedPlan.trial_days || 7));
        updateData.trial_start = now.toISOString();
        updateData.trial_end = end.toISOString();
      }

      const { error } = await supabase
        .from("businesses")
        .update(updateData)
        .eq("id", bizId);

      if (error) throw error;

      toast({
        title: t("admin.merchants.subscriptionUpdated"),
        description: t("admin.merchants.subscriptionUpdatedDescription", { planId: planId.toUpperCase() }),
      });

      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.merchants.planUpdateFailed"),
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const handlePlanAssignment = async (bizId: string, planId: string) => {
    try {
      setAssigningPlanId(bizId);
      await handleChangePlan(bizId, planId);
    } finally {
      setAssigningPlanId(null);
    }
  };

  const handleAssignContract = async (bizId: string) => {
    const draft = contractDrafts[bizId];

    if (!draft?.term || !draft?.startDate) {
      toast({
        title: t("admin.contract.detailsRequired"),
        description: t("admin.contract.detailsRequiredDescription"),
        variant: "destructive",
      });
      return;
    }

    const termMonths = Number(draft.term);
    if (!(CONTRACT_TERM_OPTIONS as readonly number[]).includes(termMonths)) {
      toast({
        title: t("admin.contract.invalidTerm"),
        description: t("admin.contract.invalidTermDescription"),
        variant: "destructive",
      });
      return;
    }

    const contractEndDate = addCalendarMonths(draft.startDate, termMonths);
    const renewalDate = getContractRenewalDate(contractEndDate, termMonths);
    const contractStatus = getEffectiveContractStatus("active", contractEndDate, renewalDate) || "active";

    try {
      setAssigningContractId(bizId);

      const { error } = await (supabase as any)
        .from("businesses")
        .update({
          contract_term_months: termMonths,
          contract_start_date: draft.startDate,
          contract_end_date: contractEndDate,
          renewal_date: renewalDate,
          contract_status: contractStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", bizId);

      if (error) throw error;

      toast({
        title: t("admin.contract.assigned"),
        description: t("admin.contract.assignedDescription", {
          termMonths,
          endDate: new Date(`${contractEndDate}T00:00:00`).toLocaleDateString(locale),
        }),
      });

      setContractDrafts((current) => {
        const next = { ...current };
        delete next[bizId];
        return next;
      });
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.contract.assignmentFailed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setAssigningContractId(null);
    }
  };

  const handleRenewContract = async (biz: any, termMonths: ContractTermMonths) => {
    if (!biz?.id) return;

    const today = formatDateForInput(new Date());
    const previousEndDate = biz.contract_end_date || null;
    const renewFromExistingEnd = Boolean(previousEndDate && previousEndDate >= today);
    const baseDate = renewFromExistingEnd ? previousEndDate : today;
    const newEndDate = addCalendarMonths(baseDate, termMonths);
    const nextRenewalDate = getContractRenewalDate(newEndDate, termMonths);
    const newStartDate = renewFromExistingEnd ? (biz.contract_start_date || today) : today;

    try {
      setRenewingContractId(`${biz.id}:${termMonths}`);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(t("admin.common.notAuthenticated"));

      const { error: businessError } = await (supabase as any)
        .from("businesses")
        .update({
          contract_term_months: termMonths,
          contract_start_date: newStartDate,
          contract_end_date: newEndDate,
          renewal_date: nextRenewalDate,
          contract_status: "active",
          updated_at: new Date().toISOString(),
        })
        .eq("id", biz.id);

      if (businessError) throw businessError;

      const { error: auditError } = await (supabase as any)
        .from("audit_logs")
        .insert({
          admin_user_id: user.id,
          action: "contract_renewed",
          target_type: "business",
          target_id: biz.id,
          metadata: {
            business_name: biz.business_name,
            previous_end_date: previousEndDate,
            renewal_date: today,
            renewal_term_months: termMonths,
            renewal_base_date: baseDate,
            renewal_mode: renewFromExistingEnd ? "early_extension" : "post_expiration_restart",
            new_start_date: newStartDate,
            new_end_date: newEndDate,
            next_renewal_date: nextRenewalDate,
            preserved_business_status: biz.status,
            preserved_subscription_plan: biz.subscription_plan,
          },
        });

      if (auditError) throw auditError;

      toast({
        title: t("admin.contract.renewed"),
        description: t("admin.contract.renewedDescription", {
          businessName: biz.business_name,
          termMonths,
          endDate: new Date(`${newEndDate}T00:00:00`).toLocaleDateString(locale),
        }),
      });

      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.contract.renewalFailed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setRenewingContractId(null);
    }
  };

  const handleEditPlanClick = (plan: any) => {
    const entitlementState = buildPlanEntitlementState(plan);

    setEditingPlan(plan);
    setIsCreatingPlan(false);
    setDuplicatingPlan(null);
    setPlanFormData({
      id: plan.id,
      name: plan.name,
      description: plan.description || "",
      price_awg: Number(plan.price_awg || 0),
      annual_price_awg: plan.annual_price_awg === null || plan.annual_price_awg === undefined ? "" : String(plan.annual_price_awg),
      status: plan.status || (plan.is_active ? "active" : "inactive"),
      display_order: Number(plan.display_order || 100),
      badge: plan.badge || "",
      max_loyalty_programs: plan.max_loyalty_programs,
      max_customers: plan.max_customers,
      max_staff: plan.max_staff ?? 1,
      is_trial: plan.is_trial || false,
      trial_days: plan.trial_days || 7,
      includes_premium_templates: plan.includes_premium_templates || Boolean(entitlementState.premium_templates),
      visibility: plan.visibility === "private" ? "private" : "public",
      features: Array.isArray(plan.features) ? plan.features : [],
      entitlements: entitlementState,
    });
  };

  const handleCreatePlanClick = () => {
    setEditingPlan(null);
    setIsCreatingPlan(true);
    setDuplicatingPlan(null);
    setPlanFormData(emptyPlanFormData);
  };

  const handleDuplicatePlanClick = (plan: any) => {
    const entitlementState = buildPlanEntitlementState(plan);

    setEditingPlan(null);
    setIsCreatingPlan(false);
    setDuplicatingPlan(plan);
    setPlanFormData({
      id: "",
      name: "",
      description: plan.description || "",
      price_awg: Number(plan.price_awg || 0),
      annual_price_awg: plan.annual_price_awg === null || plan.annual_price_awg === undefined ? "" : String(plan.annual_price_awg),
      status: "inactive",
      display_order: Number(plan.display_order || 100) + 1,
      badge: plan.badge || "",
      max_loyalty_programs: Number(plan.max_loyalty_programs || 1),
      max_customers: Number(plan.max_customers || 300),
      max_staff: Number(plan.max_staff ?? 1),
      is_trial: Boolean(plan.is_trial),
      trial_days: Number(plan.trial_days || 7),
      includes_premium_templates: Boolean(entitlementState.premium_templates ?? plan.includes_premium_templates),
      visibility: plan.visibility === "private" ? "private" : "public",
      features: Array.isArray(plan.features) ? plan.features : [],
      entitlements: entitlementState,
    });
  };

  const savePlanThroughApi = async (method: "POST" | "PATCH") => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error(t("admin.common.notAuthenticated"));

    const entitlements = buildPlanEntitlementPayload();

    const response = await fetch("/api/admin/plans", {
      method,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        id: method === "PATCH" ? planFormData.id : planFormData.id || undefined,
        name: planFormData.name,
        description: planFormData.description,
        price_awg: Number(planFormData.price_awg),
        annual_price_awg: planFormData.annual_price_awg === "" ? null : Number(planFormData.annual_price_awg),
        status: planFormData.status,
        display_order: Number(planFormData.display_order),
        badge: planFormData.badge,
        max_loyalty_programs: Number(planFormData.max_loyalty_programs),
        max_customers: Number(planFormData.max_customers),
        max_staff: Number(planFormData.max_staff),
        is_trial: planFormData.is_trial,
        trial_days: Number(planFormData.trial_days),
        includes_premium_templates: Boolean(planFormData.entitlements.premium_templates),
        visibility: planFormData.visibility,
        features: planFormData.features,
        entitlements,
        source_plan_id: duplicatingPlan?.id || undefined,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || t("admin.api.failedSavePlan"));
    }

    setPlans(result.plans || []);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingPlan && !isCreatingPlan && !duplicatingPlan) return;

    if (planFormData.max_staff < 0) {
      toast({ title: "Invalid Limit", description: "Staff limit cannot be negative.", variant: "destructive" });
      return;
    }

    const normalizedPlanName = planFormData.name.trim().toLowerCase();

    if (!normalizedPlanName) {
      toast({ title: "Plan name required", description: "Enter a plan name before saving.", variant: "destructive" });
      return;
    }

    const planNameConflict = plans.some((plan) =>
      String(plan.name || "").trim().toLowerCase() === normalizedPlanName && plan.id !== planFormData.id
    );

    if (planNameConflict) {
      toast({ title: "Unique plan name required", description: "Enter a new plan name that is not already used by another plan.", variant: "destructive" });
      return;
    }

    try {
      setSavingPlan(true);
      await savePlanThroughApi(editingPlan ? "PATCH" : "POST");

      toast({
        title: duplicatingPlan ? "Plan Duplicated" : isCreatingPlan ? "Plan Created" : "Plan Updated",
        description: `${planFormData.name} has been saved with database-driven limits and features.`,
      });

      setEditingPlan(null);
      setIsCreatingPlan(false);
      setDuplicatingPlan(null);
      setPlanFormData(emptyPlanFormData);
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Error saving plan",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSavingPlan(false);
    }
  };

  const handleUpdatePlanStatus = async (plan: any, nextStatus: "active" | "inactive" | "archived") => {
    try {
      setSavingPlan(true);

      const entitlementState = buildPlanEntitlementState(plan);
      const statusPlanData = {
        max_loyalty_programs: Number(plan.max_loyalty_programs || 1),
        max_customers: Number(plan.max_customers || 300),
        max_staff: Number(plan.max_staff ?? 1),
      };

      setPlanFormData({
        id: plan.id,
        name: plan.name,
        description: plan.description || "",
        price_awg: Number(plan.price_awg || 0),
        annual_price_awg: plan.annual_price_awg === null || plan.annual_price_awg === undefined ? "" : String(plan.annual_price_awg),
        status: nextStatus,
        display_order: Number(plan.display_order || 100),
        badge: plan.badge || "",
        max_loyalty_programs: Number(plan.max_loyalty_programs),
        max_customers: Number(plan.max_customers),
        max_staff: Number(plan.max_staff),
        is_trial: Boolean(plan.is_trial),
        trial_days: Number(plan.trial_days || 7),
        includes_premium_templates: Boolean(entitlementState.premium_templates ?? plan.includes_premium_templates),
        visibility: plan.visibility === "private" ? "private" : "public",
        features: Array.isArray(plan.features) ? plan.features : [],
        entitlements: entitlementState,
      });

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/plans", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          id: plan.id,
          name: plan.name,
          description: plan.description || "",
          price_awg: Number(plan.price_awg || 0),
          annual_price_awg: plan.annual_price_awg,
          status: nextStatus,
          display_order: Number(plan.display_order || 100),
          badge: plan.badge || "",
          max_loyalty_programs: Number(plan.max_loyalty_programs || 1),
          max_customers: Number(plan.max_customers || 300),
          max_staff: Number(plan.max_staff || 1),
          is_trial: Boolean(plan.is_trial),
          trial_days: Number(plan.trial_days || 7),
          includes_premium_templates: Boolean(entitlementState.premium_templates ?? plan.includes_premium_templates),
          visibility: plan.visibility === "private" ? "private" : "public",
          features: Array.isArray(plan.features) ? plan.features : [],
          entitlements: buildPlanEntitlementPayload(entitlementState, statusPlanData),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || t("admin.api.failedUpdatePlanStatus"));
      }

      setPlans(result.plans || []);
      toast({
        title: nextStatus === "archived" ? "Plan Archived" : nextStatus === "active" ? "Plan Activated" : "Plan Deactivated",
        description: `${plan.name} is now ${nextStatus}. Existing assigned businesses are not moved.`,
      });
    } catch (err: any) {
      toast({
        title: "Plan status update failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSavingPlan(false);
    }
  };

  const handleDeletePlan = async () => {
    if (!planToDelete?.id) return;

    try {
      setDeletingPlanId(planToDelete.id);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/plans", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ id: planToDelete.id }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Plan deletion failed.");
      }

      setPlans(result.plans || []);
      toast({
        title: "Plan deleted",
        description: `${planToDelete.name} was permanently deleted because it had no protected usage records.`,
      });
      setPlanToDelete(null);
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Plan deletion blocked",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setDeletingPlanId(null);
    }
  };

  const handleEditAddonClick = (addon: any) => {
    setEditingAddon(addon);
    setIsCreatingAddon(false);
    setAddonFormData({
      id: addon.id,
      name: addon.name,
      slug: addon.slug || "",
      description: addon.description || "",
      addon_type: addon.addon_type || "customer_capacity",
      capacity_amount: Number(addon.capacity_amount || 100),
      monthly_price_awg: Number(addon.monthly_price_awg || 0),
      status: addon.status || "active",
      display_order: Number(addon.display_order || 100),
      provider: addon.provider || "",
      provider_product_id: addon.provider_product_id || "",
      provider_price_id: addon.provider_price_id || "",
    });
  };

  const handleCreateAddonClick = () => {
    setEditingAddon(null);
    setIsCreatingAddon(true);
    setAddonFormData(emptyAddonFormData);
  };

  const saveAddonThroughApi = async (method: "POST" | "PATCH") => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error(t("admin.common.notAuthenticated"));

    const response = await fetch("/api/admin/addons", {
      method,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        id: method === "PATCH" ? addonFormData.id : addonFormData.id || undefined,
        name: addonFormData.name,
        slug: addonFormData.slug || undefined,
        description: addonFormData.description,
        addon_type: addonFormData.addon_type,
        capacity_amount: Number(addonFormData.capacity_amount),
        monthly_price_awg: Number(addonFormData.monthly_price_awg),
        status: addonFormData.status,
        display_order: Number(addonFormData.display_order),
        provider: addonFormData.provider,
        provider_product_id: addonFormData.provider_product_id,
        provider_price_id: addonFormData.provider_price_id,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || t("admin.api.failedSaveAddon"));
    }

    setAddons(result.addons || []);
  };

  const handleSaveAddon = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingAddon && !isCreatingAddon) return;

    if (!addonFormData.name.trim()) {
      toast({ title: "Add-on name required", description: "Enter an add-on name before saving.", variant: "destructive" });
      return;
    }

    if (Number(addonFormData.capacity_amount) < 1) {
      toast({ title: "Invalid capacity", description: "Customer capacity must be at least 1.", variant: "destructive" });
      return;
    }

    try {
      setSavingAddon(true);
      await saveAddonThroughApi(isCreatingAddon ? "POST" : "PATCH");

      toast({
        title: isCreatingAddon ? "Add-on Created" : "Add-on Updated",
        description: `${addonFormData.name} has been saved. Effective customer limits were not changed in this phase.`,
      });

      setEditingAddon(null);
      setIsCreatingAddon(false);
      setAddonFormData(emptyAddonFormData);
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Error saving add-on",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSavingAddon(false);
    }
  };

  const handleUpdateAddonStatus = async (addon: any, nextStatus: "active" | "inactive" | "archived") => {
    try {
      setSavingAddon(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/addons", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          id: addon.id,
          name: addon.name,
          slug: addon.slug,
          description: addon.description || "",
          addon_type: addon.addon_type || "customer_capacity",
          capacity_amount: Number(addon.capacity_amount || 100),
          monthly_price_awg: Number(addon.monthly_price_awg || 0),
          status: nextStatus,
          display_order: Number(addon.display_order || 100),
          provider: addon.provider || "",
          provider_product_id: addon.provider_product_id || "",
          provider_price_id: addon.provider_price_id || "",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || t("admin.api.failedUpdateAddonStatus"));
      }

      setAddons(result.addons || []);
      toast({
        title: nextStatus === "archived" ? "Add-on Archived" : nextStatus === "active" ? "Add-on Activated" : "Add-on Deactivated",
        description: `${addon.name} is now ${nextStatus}. Existing future subscriptions will remain non-destructive.`,
      });
    } catch (err: any) {
      toast({
        title: "Add-on status update failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSavingAddon(false);
    }
  };

  const handleAssignBusinessAddon = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!businessAddonFormData.business_id || !businessAddonFormData.addon_id) {
      toast({
        title: "Missing selection",
        description: "Select both a business and an active assignable add-on.",
        variant: "destructive",
      });
      return;
    }

    const selectedAddon = addons.find((addon) => addon.id === businessAddonFormData.addon_id);
    const assignmentQuantity = isQuickStampAddon(selectedAddon) ? 1 : Number(businessAddonFormData.quantity);

    try {
      setAssigningBusinessAddon(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/business-addons", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          business_id: businessAddonFormData.business_id,
          addon_id: businessAddonFormData.addon_id,
          quantity: assignmentQuantity,
          current_period_end: businessAddonFormData.current_period_end || null,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || t("admin.api.failedAssignAddon"));
      }

      setBusinessAddonSubscriptions(result.businessAddons || []);
      setBusinessAddonFormData({ business_id: "", addon_id: "", quantity: 1, current_period_end: "" });
      toast({
        title: "Add-on Assigned",
        description: isQuickStampAddon(selectedAddon)
          ? "Quick Stamp QR feature access is now active for this business."
          : "The business customer capacity entitlement now includes this active add-on.",
      });
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Add-on assignment failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setAssigningBusinessAddon(false);
    }
  };

  const handleCancelBusinessAddon = async (subscription: any) => {
    try {
      setCancellingBusinessAddonId(subscription.id);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/business-addons", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          id: subscription.id,
          action: "cancel_at_period_end",
          current_period_end: subscription.current_period_end || null,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || t("admin.api.failedCancelAddon"));
      }

      setBusinessAddonSubscriptions(result.businessAddons || []);
      toast({
        title: "Add-on Cancellation Scheduled",
        description: "Existing customer data remains intact. Capacity is reduced after the current period ends.",
      });
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Cancellation failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setCancellingBusinessAddonId(null);
    }
  };

  const handleApproveAddonRequest = async (subscription: any) => {
    try {
      setReviewingAddonRequestId(subscription.id);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(t("admin.common.notAuthenticated"));

      const now = new Date().toISOString();
      const metadata = asMetadataObject(subscription.metadata);
      const approvedSubscriptionTotal = Number(metadata.requested_new_monthly_total || 0);

      const { error } = await supabase
        .from("business_addon_subscriptions")
        .update({
          status: "active",
          payment_status: "approved",
          starts_at: now,
          current_period_start: now,
          metadata: {
            ...metadata,
            pending_approval: false,
            approved_by: user.id,
            approved_at: now,
            active_as_subscription_component: true,
            approved_subscription_total_awg: approvedSubscriptionTotal,
          },
          updated_at: now,
        })
        .eq("id", subscription.id)
        .eq("business_id", subscription.business_id)
        .eq("status", "inactive")
        .eq("payment_status", "pending");

      if (error) throw error;

      toast({
        title: "Add-on Approved",
        description: "The customer capacity add-on is now active and included in the business subscription total.",
      });
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Add-on approval failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setReviewingAddonRequestId(null);
    }
  };

  const handleRejectAddonRequest = async (subscription: any) => {
    try {
      setReviewingAddonRequestId(subscription.id);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(t("admin.common.notAuthenticated"));

      const now = new Date().toISOString();
      const metadata = asMetadataObject(subscription.metadata);

      const { error } = await supabase
        .from("business_addon_subscriptions")
        .update({
          status: "cancelled",
          payment_status: "failed",
          ends_at: now,
          metadata: {
            ...metadata,
            pending_approval: false,
            rejected_by: user.id,
            rejected_at: now,
            rejection_status: "rejected",
          },
          updated_at: now,
        })
        .eq("id", subscription.id)
        .eq("business_id", subscription.business_id)
        .eq("status", "inactive")
        .eq("payment_status", "pending");

      if (error) throw error;

      toast({
        title: "Add-on Rejected",
        description: "The request was preserved in history and no capacity was added.",
      });
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Add-on rejection failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setReviewingAddonRequestId(null);
    }
  };

  const handleApprovePayment = async (payment: any) => {
    const isAddonApprovalPayment =
      (payment.metadata?.kind === "subscription_change" && payment.metadata?.change_type === "addon_purchase") ||
      payment.metadata?.kind === "addon_purchase";
    const isPlanChangeRequest = payment.metadata?.kind === "subscription_plan_change";

    if (payment.provider === "bank_transfer" && !payment.payment_proof_url && !isAddonApprovalPayment && !isPlanChangeRequest) {
      toast({
        title: t("admin.payments.proofRequired"),
        description: t("admin.payments.proofRequiredDescription"),
        variant: "destructive",
      });
      return;
    }

    try {
      setProcessing(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(t("admin.common.notAuthenticated"));

      const reviewedAt = new Date().toISOString();
      const paymentMetadata = asMetadataObject(payment.metadata);

      if (payment.metadata?.kind === "account_restoration") {
        const { error: restoreError } = await (supabase as any).rpc("approve_account_restoration", {
          p_payment_id: payment.id,
          p_admin_notes: adminNotes,
          p_new_renewal_date: restorationRenewalDate || null,
        });
        if (restoreError) throw restoreError;

        toast({
          title: "Account restored",
          description: `${payment.businesses?.business_name || "The business"} is Active again${restorationRenewalDate ? ` with renewal date ${restorationRenewalDate}` : ""}.`,
        });
        setReviewingPayment(null);
        setAdminNotes("");
        setRestorationRenewalDate("");
        await fetchAdminData();
        return;
      }

      if (isPlanChangeRequest) {
        const { error: reviewError } = await (supabase as any).rpc("review_subscription_plan_change", {
          p_payment_id: payment.id,
          p_action: "approved",
          p_admin_notes: adminNotes,
        });

        if (reviewError) throw reviewError;

        toast({
          title: payment.metadata?.change_type === "downgrade" ? t("admin.payments.downgradeApproved") : t("admin.payments.planChangeApproved"),
          description: t("admin.payments.planChangeApprovedDescription", {
            businessName: payment.businesses.business_name,
            planName: payment.metadata?.requested_plan_name || payment.plan_id,
          }),
        });

        setReviewingPayment(null);
        setAdminNotes("");
        await fetchAdminData();
        return;
      }

      // Update payment/request status
      const { error: paymentError } = await supabase
        .from("subscription_payments")
        .update({
          status: "approved",
          admin_notes: adminNotes,
          reviewed_by: user.id,
          reviewed_at: reviewedAt,
          metadata: {
            ...paymentMetadata,
            notification_status: "approved",
            approved_by: user.id,
            approved_at: reviewedAt,
            business_notified_status: "approved",
          },
        })
        .eq("id", payment.id);

      if (paymentError) throw paymentError;

      // Update business subscription plan
      if (payment.metadata?.kind === "subscription_change" && payment.metadata?.change_type === "addon_purchase") {
        const subscriptionIds = Array.isArray(payment.metadata?.requested_addon_subscription_ids)
          ? payment.metadata.requested_addon_subscription_ids
          : [];

        if (subscriptionIds.length === 0) {
          throw new Error("Missing requested add-on subscription references on this payment.");
        }

        const { data: existingSubscriptions, error: subscriptionReadError } = await supabase
          .from("business_addon_subscriptions")
          .select("id, metadata")
          .in("id", subscriptionIds)
          .eq("business_id", payment.business_id);

        if (subscriptionReadError) throw subscriptionReadError;
        if (!existingSubscriptions || existingSubscriptions.length !== subscriptionIds.length) {
          throw new Error("One or more pending add-on subscription records were not found for this business.");
        }

        const now = new Date().toISOString();
        for (const subscription of existingSubscriptions) {
          const { error: addonError } = await supabase
            .from("business_addon_subscriptions")
            .update({
              status: "active",
              payment_status: "approved",
              starts_at: now,
              current_period_start: now,
              metadata: {
                ...asMetadataObject(subscription.metadata),
                pending_payment: false,
                approved_payment_id: payment.id,
                approved_by: user.id,
                approved_at: now,
                active_as_subscription_component: true,
                approved_subscription_total_awg: payment.metadata?.new_monthly_total || payment.amount,
              },
              updated_at: now,
            })
            .eq("id", subscription.id)
            .eq("business_id", payment.business_id);

          if (addonError) throw addonError;
        }

        toast({
          title: t("admin.payments.subscriptionChangeApproved"),
          description: t("admin.payments.subscriptionChangeApprovedDescription", { businessName: payment.businesses.business_name }),
        });
      } else if (isPlanChangeRequest) {
        const requestedPlanId = String(payment.metadata?.requested_plan_id || payment.plan_id || "");
        if (!requestedPlanId) {
          throw new Error("Missing requested plan on this subscription change request.");
        }

        const { error: businessError } = await supabase
          .from("businesses")
          .update({
            subscription_plan: requestedPlanId,
            subscription_status: "active",
            status: "active",
          })
          .eq("id", payment.business_id);

        if (businessError) throw businessError;

        toast({
          title: payment.metadata?.change_type === "downgrade" ? t("admin.payments.downgradeApproved") : t("admin.payments.planChangeApproved"),
          description: t("admin.payments.planChangeApprovedDescription", {
            businessName: payment.businesses.business_name,
            planName: payment.metadata?.requested_plan_name || requestedPlanId,
          }),
        });
      } else {
        const { error: businessError } = await supabase
          .from("businesses")
          .update({
            subscription_plan: payment.plan_id,
            status: "active",
          })
          .eq("id", payment.business_id);

        if (businessError) throw businessError;

        toast({
          title: t("admin.payments.paymentApproved"),
          description: t("admin.payments.paymentApprovedDescription", {
            businessName: payment.businesses.business_name,
            planId: payment.plan_id.toUpperCase(),
          }),
        });
      }

      setReviewingPayment(null);
      setAdminNotes("");
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.payments.approvalFailed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleRejectPayment = async (payment: any) => {
    if (!adminNotes.trim()) {
      toast({
        title: t("admin.payments.notesRequired"),
        description: t("admin.payments.notesRequiredDescription"),
        variant: "destructive",
      });
      return;
    }

    try {
      setProcessing(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(t("admin.common.notAuthenticated"));

      const rejectedAt = new Date().toISOString();
      const paymentMetadata = asMetadataObject(payment.metadata);

      if (payment.metadata?.kind === "subscription_plan_change") {
        const { error: reviewError } = await (supabase as any).rpc("review_subscription_plan_change", {
          p_payment_id: payment.id,
          p_action: "rejected",
          p_admin_notes: adminNotes,
        });

        if (reviewError) throw reviewError;

        toast({
          title: t("admin.payments.requestRejected"),
          description: t("admin.payments.requestRejectedDescription"),
        });

        setReviewingPayment(null);
        setAdminNotes("");
        await fetchAdminData();
        return;
      }

      const { error } = await supabase
        .from("subscription_payments")
        .update({
          status: "rejected",
          admin_notes: adminNotes,
          reviewed_by: user.id,
          reviewed_at: rejectedAt,
          metadata: {
            ...paymentMetadata,
            notification_status: "rejected",
            rejected_by: user.id,
            rejected_at: rejectedAt,
            business_notified_status: "rejected",
          },
        })
        .eq("id", payment.id);

      if (error) throw error;

      if (payment.metadata?.kind === "subscription_change" && payment.metadata?.change_type === "addon_purchase") {
        const subscriptionIds = Array.isArray(payment.metadata?.requested_addon_subscription_ids)
          ? payment.metadata.requested_addon_subscription_ids
          : [];

        if (subscriptionIds.length > 0) {
          const { data: existingSubscriptions, error: subscriptionReadError } = await supabase
            .from("business_addon_subscriptions")
            .select("id, metadata")
            .in("id", subscriptionIds)
            .eq("business_id", payment.business_id);

          if (subscriptionReadError) throw subscriptionReadError;

          for (const subscription of existingSubscriptions || []) {
            const { error: addonError } = await supabase
              .from("business_addon_subscriptions")
              .update({
                status: "cancelled",
                payment_status: "failed",
                ends_at: new Date().toISOString(),
                metadata: {
                  ...asMetadataObject(subscription.metadata),
                  pending_payment: false,
                  rejected_payment_id: payment.id,
                  rejected_by: user.id,
                  rejected_at: new Date().toISOString(),
                  rejection_status: "rejected",
                },
                updated_at: new Date().toISOString(),
              })
              .eq("id", subscription.id)
              .eq("business_id", payment.business_id);

            if (addonError) throw addonError;
          }
        }
      } else if (payment.metadata?.kind === "addon_purchase" && payment.metadata?.business_addon_subscription_id) {
        const { data: existingSubscription, error: subscriptionReadError } = await supabase
          .from("business_addon_subscriptions")
          .select("metadata")
          .eq("id", payment.metadata.business_addon_subscription_id)
          .eq("business_id", payment.business_id)
          .maybeSingle();

        if (subscriptionReadError) throw subscriptionReadError;

        if (existingSubscription) {
          const { error: addonError } = await supabase
            .from("business_addon_subscriptions")
            .update({
              status: "cancelled",
              payment_status: "failed",
              ends_at: new Date().toISOString(),
              metadata: {
                ...asMetadataObject(existingSubscription.metadata),
                pending_payment: false,
                rejected_payment_id: payment.id,
                rejected_by: user.id,
                rejected_at: new Date().toISOString(),
                rejection_status: "rejected",
              },
              updated_at: new Date().toISOString(),
            })
            .eq("id", payment.metadata.business_addon_subscription_id)
            .eq("business_id", payment.business_id);

          if (addonError) throw addonError;
        }
      }

      toast({
        title: t("admin.payments.paymentRejected"),
        description: t("admin.payments.paymentRejectedDescription"),
      });

      setReviewingPayment(null);
      setAdminNotes("");
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.payments.rejectionFailed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleOpenAdminPaymentProof = async (payment: any) => {
    if (!payment.payment_proof_url) return;

    try {
      if (payment.payment_proof_url.startsWith("http")) {
        window.open(payment.payment_proof_url, "_blank", "noopener,noreferrer");
        return;
      }

      const { data, error } = await supabase.storage
        .from("payment-proofs")
        .createSignedUrl(payment.payment_proof_url, 120);

      if (error) throw error;
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err: any) {
      toast({
        title: t("admin.payments.couldNotOpenProof"),
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const handleDeleteCustomer = async () => {
    if (!customerToDelete) return;

    try {
      setDeleting(true);

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/delete-customer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ customerId: customerToDelete.id }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || t("admin.customers.deleteTitle"));
      }

      toast({
        title: t("admin.customers.deleted"),
        description: result.message || t("admin.customers.deletedDescription", { name: customerToDelete.name }),
      });

      const nextTotalCount = Math.max(0, customersTotalCount - 1);
      const nextLastPage = Math.max(1, Math.ceil(nextTotalCount / ADMIN_CUSTOMERS_PAGE_SIZE));
      const nextPage = Math.min(customersPage, nextLastPage);

      setCustomerToDelete(null);
      setCustomersTotalCount(nextTotalCount);
      if (nextPage !== customersPage) {
        setCustomersPage(nextPage);
      } else {
        await fetchCustomersPage(nextPage);
      }
    } catch (err: any) {
      toast({
        title: t("admin.delete.failed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleResendConfirmationEmail = async (user: UnconfirmedAuthUser) => {
    try {
      setResendingConfirmationId(user.id);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/resend-confirmation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ userId: user.id, origin: window.location.origin }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Confirmation email resend failed.");
      }

      toast({
        title: result.alreadyConfirmed ? "Account already confirmed" : "Confirmation email submitted",
        description: result.message || "The message was submitted successfully. This does not guarantee inbox delivery.",
      });

      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Confirmation resend failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setResendingConfirmationId(null);
    }
  };

  const handleDeleteUnconfirmedAuthUser = async () => {
    if (!unconfirmedUserToDelete) return;

    const typedEmail = deleteUnconfirmedEmailConfirmation.trim().toLowerCase();
    const expectedEmail = unconfirmedUserToDelete.email.trim().toLowerCase();

    if (typedEmail !== expectedEmail) {
      toast({
        title: "Email confirmation required",
        description: "Type the exact email address before deleting this account.",
        variant: "destructive",
      });
      return;
    }

    try {
      const targetUserId = getUnconfirmedAuthUserId(unconfirmedUserToDelete);

      if (!targetUserId) {
        throw new Error("The selected account is missing its Supabase Auth user ID. Refresh the list and try again.");
      }

      setDeletingUnconfirmedUserId(targetUserId);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/delete-unconfirmed-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          userId: targetUserId,
          emailConfirmation: deleteUnconfirmedEmailConfirmation,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Unconfirmed account deletion failed.");
      }

      toast({
        title: "Unconfirmed account deleted",
        description: result.message || `${unconfirmedUserToDelete.email} was permanently removed.`,
      });

      setUnconfirmedUsers((current) => current.filter((user) => getUnconfirmedAuthUserId(user) !== targetUserId));
      setUnconfirmedUserToDelete(null);
      setDeleteUnconfirmedEmailConfirmation("");
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: "Deletion blocked",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setDeletingUnconfirmedUserId(null);
    }
  };

  const handleDeleteBusiness = async () => {
    if (!businessToDelete) return;

    try {
      setDeletingBusiness(true);

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/delete-business", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ businessId: businessToDelete.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t("admin.businessDelete.title"));
      }

      toast({
        title: t("admin.businessDelete.deleted"),
        description: t("admin.businessDelete.deletedDescription", { businessName: businessToDelete.business_name }),
      });

      setBusinessToDelete(null);
      await fetchAdminData();
    } catch (err: any) {
      toast({
        title: t("admin.delete.failed"),
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setDeletingBusiness(false);
    }
  };

  const handleSaveFooterSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);

      const { error } = await supabase
        .from("website_settings")
        .upsert({
          key: "footer",
          value: {
            aboutText: footerSettings.aboutText,
            copyrightText: footerSettings.copyrightText,
          },
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      toast({
        title: "Settings Saved",
        description: "Public Website footer content has been updated successfully.",
      });
    } catch (err: any) {
      toast({
        title: "Error saving settings",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveBankDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!bankDetails.bankName || !bankDetails.accountHolder || !bankDetails.accountNumber) {
      toast({
        title: "Missing Fields",
        description: "Bank Name, Account Holder, and Account Number are required.",
        variant: "destructive"
      });
      return;
    }

    try {
      setSavingBankDetails(true);

      const { error } = await supabase
        .from("website_settings")
        .upsert({
          key: "bank_details",
          value: bankDetails,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      toast({
        title: "Bank details saved successfully.",
        description: "The payment instructions have been updated and are ready for client upgrades.",
      });
    } catch (err: any) {
      toast({
        title: "Error saving bank details",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSavingBankDetails(false);
    }
  };

  const handleRunBackup = async () => {
    let latestActiveStatus: boolean | null = null;

    try {
      setRunningBackup(true);
      startBackupPolling(15000);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/backups/run", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
      });
      const responseText = await response.text();
      const contentType = response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        throw new Error(`Backup endpoint /api/admin/backups/run returned ${response.status} ${response.statusText || ""} with ${contentType || "unknown content type"} instead of JSON.`);
      }

      const result = JSON.parse(responseText);
      if (!response.ok) throw new Error(result.error || "Backup failed");

      toast({ title: "Backup completed", description: "The backup package was created successfully." });
      latestActiveStatus = await fetchBackupStatuses();
    } catch (err: any) {
      toast({ title: "Backup failed", description: err.message, variant: "destructive" });
      latestActiveStatus = await fetchBackupStatuses();
    } finally {
      if (latestActiveStatus === false) {
        setRunningBackup(false);
      }
    }
  };

  const handleDeleteBackup = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this backup record and its associated backup files? This cannot be undone.")) return;
    try {
      setDeletingBackupId(id);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch(`/api/admin/backups/${id}/delete`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${session.access_token}` },
      });
      if (!response.ok) {
         const result = await response.json().catch(() => ({}));
         throw new Error(result.error || "Delete failed");
      }

      toast({ title: "Backup deleted", description: "The backup package was removed." });
      await (backupReportsRequestedRef.current ? loadBackupReports() : loadBackupList(session.access_token));
    } catch (err: any) {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    } finally {
      setDeletingBackupId(null);
    }
  };

  const handleCancelBackup = async (id: string) => {
    if (!window.confirm("Stop this running backup and clean up any incomplete backup files?")) return;

    try {
      setCancellingBackupId(id);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch(`/api/admin/backups/${id}/cancel`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${session.access_token}` },
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Cancel failed");

      toast({ title: "Backup cancelled", description: "The backup job was stopped and incomplete files were cleaned up." });
      await fetchBackupStatuses();
    } catch (err: any) {
      toast({ title: "Cancel failed", description: err.message, variant: "destructive" });
    } finally {
      setCancellingBackupId(null);
    }
  };

  const handleDownloadBackup = async (id: string) => {
    try {
      setDownloadingBackupId(id);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch(`/api/admin/backups/${id}/download`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/gzip",
        },
      });

      if (!response.ok) {
        const contentType = response.headers.get("content-type") || "";
        const errorBody = contentType.includes("application/json")
          ? await response.json().catch(() => ({}))
          : { error: await response.text().catch(() => "Download failed") };
        throw new Error(errorBody.error || "Download failed");
      }

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("gzip") && !contentType.includes("octet-stream")) {
        throw new Error(`Backup download returned ${contentType || "unknown content type"} instead of a .tar.gz archive.`);
      }

      const disposition = response.headers.get("content-disposition") || "";
      const fileNameMatch = disposition.match(/filename="([^"]+)"/);
      const fileName = fileNameMatch?.[1] || `royalty-stamp-backup-${id}.tar.gz`;
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      toast({ title: "Backup downloaded", description: `${fileName} is ready to upload and validate.` });
    } catch (err: any) {
      toast({ title: "Download failed", description: err.message, variant: "destructive" });
    } finally {
      setDownloadingBackupId(null);
    }
  };

  const handleCheckRestorePointTime = async (selectedAt: string) => {
    setRestorePointSelectedAt(selectedAt);

    if (!selectedAt) {
      await loadBackupReports();
      return;
    }

    try {
      setCheckingRestorePoint(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch(`/api/admin/backups/restore-points?selectedAt=${encodeURIComponent(selectedAt)}`, {
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.error || "Restore-point inventory failed.");

      setRestorePointInventory(result.inventory || null);
    } catch (err: any) {
      toast({ title: "Restore-point check failed", description: err.message, variant: "destructive" });
    } finally {
      setCheckingRestorePoint(false);
    }
  };

  const handleValidateStoredRestorePoint = async (backupId: string) => {
    try {
      setValidatingStoredBackupId(backupId);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch(`/api/admin/backups/${encodeURIComponent(backupId)}/validate-stored`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));
      if (!result.report) throw new Error(result.error || "Stored backup verification failed.");

      setStoredPackageValidationReports((current) => ({
        ...current,
        [backupId]: result.report,
      }));

      toast({
        title: result.report.status === "VALIDATED" ? "Stored package validated" : `Stored package ${String(result.report.status || "not verified").toLowerCase().replace("_", " ")}`,
        description: result.report.status === "VALIDATED"
          ? "Actual archive bytes were retrieved and passed implemented package checks. This is not full-project recovery proof."
          : (result.report.errors || []).slice(0, 2).join(" ") || "Review the structured validation result for blockers and warnings.",
        variant: result.report.status === "VALIDATED" ? "default" : "destructive",
      });
    } catch (err: any) {
      toast({ title: "Stored backup verification failed", description: err.message, variant: "destructive" });
    } finally {
      setValidatingStoredBackupId(null);
    }
  };

  const handleRefreshSchemaRecoveryReview = async () => {
    try {
      setLoadingSchemaRecoveryReview(true);
      setSchemaRecoveryReviewError(null);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/backups/schema-recovery-review", {
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.error || "Schema recovery review failed.");

      setSchemaRecoveryReview(result.report || null);
    } catch (err: any) {
      setSchemaRecoveryReviewError(err.message || "Schema recovery review failed.");
      toast({ title: "Schema recovery review failed", description: err.message, variant: "destructive" });
    } finally {
      setLoadingSchemaRecoveryReview(false);
    }
  };

  const handleExportRecoveryReadinessReport = async () => {
    try {
      setExportingRecoveryReadinessReport(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/backups/recovery-readiness-report", {
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
      });

      const contentType = response.headers.get("content-type") || "";
      if (!response.ok) {
        const errorBody = contentType.includes("application/json")
          ? await response.json().catch(() => ({}))
          : { error: await response.text().catch(() => "Recovery readiness report export failed.") };
        throw new Error(errorBody.error || "Recovery readiness report export failed.");
      }

      if (!contentType.includes("application/json")) {
        throw new Error(`Recovery readiness report returned ${contentType || "unknown content type"} instead of JSON.`);
      }

      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") || "";
      const fileNameMatch = disposition.match(/filename="([^"]+)"/);
      const fileName = fileNameMatch?.[1] || `royalty-stamp-recovery-readiness-report-${new Date().toISOString().slice(0, 10)}.json`;
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);

      toast({
        title: "Recovery readiness report exported",
        description: "The JSON report is evidence only. It is not a backup, restore point, or proof of recoverability.",
      });
    } catch (err: any) {
      toast({ title: "Recovery readiness export failed", description: err.message, variant: "destructive" });
    } finally {
      setExportingRecoveryReadinessReport(false);
    }
  };

  const handleValidateBackupUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const fileInfo = getBackupUploadFileInfo(file);
    if (!isRoyaltyStampBackupUploadName(file.name)) {
      toast({
        title: "Invalid file type",
        description: `Upload a Royalty Stamp .tar.gz backup package. Received name="${fileInfo.name}", type="${fileInfo.type}", size=${fileInfo.size} bytes, extension="${fileInfo.extension}".`,
        variant: "destructive",
      });
      return;
    }

    if (file.size > backupValidationUploadLimitBytes) {
      toast({
        title: "Backup package too large",
        description: `Large backup validation supports packages up to ${backupValidationUploadLimitMb} MB. This file is ${formatBackupUploadSize(file.size)}.`,
        variant: "destructive",
      });
      return;
    }

    try {
      setValidatingBackup(true);
      setBackupValidationReport(null);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const uploadContentType = getBackupUploadContentType(file);
      const initiateResponse = await fetch("/api/admin/backups/initiate-validation-upload", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          fileName: file.name,
          fileSizeBytes: file.size,
          contentType: uploadContentType,
        }),
      });
      const initiateResult = await initiateResponse.json().catch(() => ({}));
      if (!initiateResponse.ok || !initiateResult.success) {
        throw new Error(initiateResult.error || "Could not initialize secure backup upload.");
      }

      if (initiateResult.uploadMode !== "chunked-storage") {
        throw new Error("Backup validation upload mode is not supported by this client.");
      }

      await uploadBackupValidationChunks(file, initiateResult, session.access_token);

      const response = await fetch("/api/admin/backups/validate-storage-upload", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          uploadToken: initiateResult.uploadToken,
          fileSizeBytes: file.size,
        }),
      });
      const responseText = await response.text();
      const contentType = response.headers.get("content-type") || "";
      const parsedResult = contentType.includes("application/json")
        ? JSON.parse(responseText || "{}")
        : null;

      if (!parsedResult) {
        const plainText = responseText.trim();
        const oversizedMessage = response.status === 413
          ? `Backup package is too large for validation. Maximum supported upload size is ${backupValidationUploadLimitMb} MB.`
          : `Backup validation endpoint returned ${response.status} ${response.statusText || ""} with ${contentType || "unknown content type"} instead of JSON.`;
        throw new Error(plainText ? `${oversizedMessage} Server response: ${plainText}` : oversizedMessage);
      }

      const result = parsedResult;
      if (!response.ok && !result.report) throw new Error(result.error || "Backup validation failed");

      setBackupValidationReport(result.report);
      const validationFailureSummary = summarizeBackupValidationFailure(result.report, result.error || "The uploaded backup failed validation.");
      toast({
        title: result.report?.valid ? "Validated — Ready for Preflight" : "Backup rejected",
        description: result.report?.valid ? "The uploaded backup is compatible, intact, and ready for a restore dry run. Restore writes remain disabled until a verified destination connection is configured." : validationFailureSummary,
        variant: result.report?.valid ? "default" : "destructive",
      });
    } catch (err: any) {
      toast({ title: "Validation failed", description: err.message, variant: "destructive" });
    } finally {
      setValidatingBackup(false);
    }
  };

  const handleRestoreBackupUpload = async (event: React.ChangeEvent<HTMLInputElement>, mode: "dry_run" | "restore") => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.name.endsWith(".tar.gz")) {
      setDryRunUploadInfo(null);
      toast({ title: "Invalid file type", description: "Upload a Royalty Stamp .tar.gz backup package.", variant: "destructive" });
      return;
    }

    if (file.size > restoreDryRunUploadLimitBytes) {
      setDryRunUploadInfo(null);
      toast({
        title: "Backup package too large",
        description: `Dry-run preflight supports packages up to ${restoreDryRunUploadLimitMb} MB. This file is ${formatBackupUploadSize(file.size)}.`,
        variant: "destructive",
      });
      return;
    }

    if (mode === "restore") {
      toast({
        title: "Restore writes disabled",
        description: "This server has no separately authorized destination Supabase connection to verify. Run dry-run preflight only until Softgen/admin configures and authorizes a destination connection.",
        variant: "destructive",
      });
      return;
    }

    if (mode === "dry_run") {
      setDryRunUploadInfo({ name: file.name, sizeBytes: file.size });
    }

    const confirmationPhrase = "RESTORE ROYALTY STAMP BACKUP";

    try {
      setRestoringBackup(mode);
      setRestoreReport(null);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/backups/restore-upload", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session.access_token}`,
          "Content-Type": "application/gzip",
          "X-Backup-Filename": encodeURIComponent(file.name),
          "X-Restore-Mode": mode,
          "X-Restore-Confirmation": encodeURIComponent(confirmationPhrase),
          "X-Restore-Destination-Label": encodeURIComponent(restoreDestinationLabel),
          "X-Restore-Destination-Project-Ref": encodeURIComponent(restoreDestinationProjectRef),
          "X-Restore-Writes-Confirmed": encodeURIComponent(restoreDestinationConfirmed ? "CONFIRM_DESTINATION_RESTORE_WRITES" : ""),
        },
        body: file,
      });

      const result = await response.json();
      if (!response.ok && !result.report) throw new Error(result.error || "Backup restore failed");

      setRestoreReport(result.report);
      toast({
        title: result.report?.valid ? "Dry run completed" : "Restore blocked",
        description: result.report?.valid
          ? "The backup preflight completed without recovery writes. Review blockers and warnings; this is not a restore."
          : "The backup was rejected before any recovery write operation.",
        variant: result.report?.valid ? "default" : "destructive",
      });
    } catch (err: any) {
      toast({ title: "Dry run failed", description: err.message, variant: "destructive" });
    } finally {
      setRestoringBackup(null);
    }
  };

  const selectedManualReminderBusiness = manualReminderBusinesses.find((business) => business.businessId === selectedManualReminderBusinessId) || null;
  const customersTotalPages = Math.max(1, Math.ceil(customersTotalCount / ADMIN_CUSTOMERS_PAGE_SIZE));
  const customersPageStart = customersTotalCount === 0 ? 0 : (customersPage - 1) * ADMIN_CUSTOMERS_PAGE_SIZE + 1;
  const customersPageEnd = Math.min(customersPage * ADMIN_CUSTOMERS_PAGE_SIZE, customersTotalCount);
  const customerPageNumbers = Array.from({ length: customersTotalPages }, (_, index) => index + 1).filter((pageNumber) => {
    return Math.abs(pageNumber - customersPage) <= 2 || pageNumber === 1 || pageNumber === customersTotalPages;
  });
  const visibleCustomerPageNumbers = customerPageNumbers.filter((pageNumber, index, array) => {
    return index === 0 || pageNumber !== array[index - 1];
  });

  const filteredManualReminderBusinesses = manualReminderBusinesses.filter((business) => {
    const search = manualReminderSearch.trim().toLowerCase();
    if (!search) return true;

    return [
      business.businessName,
      business.businessAdmin,
      business.contractStatus,
      business.subscriptionPlan,
      business.invoiceStatus,
      business.latestInvoiceNumber || "",
    ].some((value) => String(value || "").toLowerCase().includes(search));
  });

  const handleSendManualReminder = async () => {
    if (!selectedManualReminderBusiness) {
      toast({
        title: "Select a business",
        description: "Choose a business before sending a manual reminder.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedManualReminderBusiness.eligible) {
      toast({
        title: "Reminder blocked",
        description: selectedManualReminderBusiness.reason,
        variant: "destructive",
      });
      return;
    }

    try {
      setSendingManualReminder(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error(t("admin.common.notAuthenticated"));

      const response = await fetch("/api/admin/overdue-reminders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "Accept": "application/json",
        },
        body: JSON.stringify({
          action: "send_manual",
          businessId: selectedManualReminderBusiness.businessId,
          message: manualReminderMessage,
          manualPaymentDetails: {
            amountDue: manualReminderAmountDue.trim() ? Number(manualReminderAmountDue) : null,
            billingPeriod: manualReminderBillingPeriod,
            paymentDueDate: manualReminderDueDate,
            referenceNote: manualReminderReferenceNote,
          },
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Manual payment reminder could not be sent.");
      }

      setOverdueReminderSummary(result.summary || null);
      setOverdueReminderInvoices(result.invoices || []);
      setManualReminderBusinesses(result.manualBusinesses || []);
      setManualReminderHistory(result.manualHistory || []);
      setPreviewManualReminderOpen(false);
      toast({
        title: "Manual reminder sent",
        description: `${selectedManualReminderBusiness.businessName} will see the reminder the next time an administrator opens Royalty Stamp.`,
      });
    } catch (err: any) {
      toast({
        title: "Manual reminder failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setSendingManualReminder(false);
    }
  };

  const handleArchiveManualReminder = async () => {
    if (!manualReminderToArchive) return;

    try {
      setArchivingManualReminderId(manualReminderToArchive.id);
      const { error } = await (supabase as any).rpc("archive_manual_payment_reminder", {
        p_reminder_id: manualReminderToArchive.id,
      });
      if (error) throw error;

      toast({
        title: "Reminder removed",
        description: `${manualReminderToArchive.businessName} will no longer see this manual reminder in the dashboard.`,
      });
      setManualReminderToArchive(null);
      await fetchOverdueReminders();
    } catch (err: any) {
      toast({
        title: "Reminder deletion failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setArchivingManualReminderId(null);
    }
  };

  if (loading || isAdmin === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Head>
        <title>{t("admin.seoTitle")}</title>
      </Head>

      <div className="min-h-screen bg-background p-4 md:p-12">
        <div className="mx-auto flex min-h-[calc(100dvh-2rem)] w-full max-w-[1600px] flex-col space-y-8 overflow-x-hidden md:min-h-[calc(100vh-6rem)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
            <div>
              <div className="flex items-center gap-2 text-primary font-semibold text-sm mb-1 uppercase tracking-wider">
                <Shield className="h-4 w-4" /> {t("admin.portal")}
              </div>
              <h1 className="text-4xl font-heading font-bold text-foreground">{t("admin.title")}</h1>
              <p className="text-muted-foreground mt-1">{t("admin.description")}</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="relative"
                  onClick={handleToggleNotificationPanel}
                  aria-label={t("admin.notifications.open")}
                >
                  <Bell className="h-5 w-5" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-bold text-destructive-foreground">
                      {unreadNotificationCount}
                    </span>
                  )}
                </Button>

                {notificationPanelOpen && (
                  <div className="absolute right-0 top-12 z-50 w-[min(24rem,calc(100vw-2rem))] rounded-xl border bg-card p-3 shadow-2xl">
                    <div className="flex items-start justify-between gap-3 border-b pb-2">
                      <div>
                        <p className="font-heading font-semibold text-foreground">{t("admin.notifications.title")}</p>
                        <p className="text-xs text-muted-foreground">{t("admin.notifications.unreadPending", { count: unreadNotificationCount, plural: unreadNotificationCount === 1 ? "" : "s" })}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {hasClearableReadNotifications && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => setPendingNotificationClear({ mode: "read" })}
                          >
                            Clear Read
                          </Button>
                        )}
                        {hasVisibleNotifications && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => setPendingNotificationClear({ mode: "all" })}
                          >
                            Clear All
                          </Button>
                        )}
                        <Badge variant="secondary">{t("admin.notifications.count", { count: visibleSuperAdminNotifications.length })}</Badge>
                      </div>
                    </div>
                    <div className="mt-3 max-h-96 space-y-2 overflow-y-auto pr-1">
                      {visibleSuperAdminNotifications.length === 0 ? (
                        <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                          {t("admin.notifications.empty")}
                        </div>
                      ) : (
                        visibleSuperAdminNotifications.slice(0, 12).map((notification) => {
                          const isUnread = isNotificationUnread(notification);
                          const statusIcon = notification.status === "pending" ? Clock : notification.status === "approved" ? CheckCircle : XCircle;
                          const StatusIcon = statusIcon;

                          return (
                            <div
                              key={notification.id}
                              className={`rounded-lg border p-3 ${isUnread ? "border-primary/40 bg-primary/5" : "bg-background"}`}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`mt-0.5 rounded-full p-1.5 ${notification.status === "pending" ? "bg-amber-100 text-amber-700" : notification.status === "approved" ? "bg-emerald-100 text-emerald-700" : "bg-destructive/10 text-destructive"}`}>
                                  <StatusIcon className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-semibold text-foreground">{notification.type}</p>
                                    {isUnread && <span className="h-2 w-2 rounded-full bg-destructive" aria-label={t("admin.notifications.unread")} />}
                                  </div>
                                  <p className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">{notification.businessName}</span> {notification.description}
                                  </p>
                                  <p className="mt-1 text-xs text-muted-foreground">{new Date(notification.createdAt).toLocaleString(locale)}</p>
                                </div>
                              </div>
                              <div className="mt-3 flex items-center justify-between gap-2">
                                <Badge variant={notification.status === "pending" ? "secondary" : notification.status === "approved" ? "default" : "destructive"} className="text-[10px] uppercase">
                                  {notification.label || (notification.sourceType === "contract_reminder" ? t("admin.notifications.actionRequired") : notification.status === "pending" ? t("admin.notifications.pendingReview") : notification.status)}
                                </Badge>
                                <div className="flex items-center gap-2">
                                  <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    className="h-8 w-8"
                                    onClick={() => setPendingNotificationClear({ mode: "single", notification })}
                                    aria-label="Clear notification"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={notification.status === "pending" ? "default" : "outline"}
                                    onClick={() => handleReviewNotification(notification)}
                                  >
                                    {notification.sourceType === "setup_request" ? "View Request" : t("admin.notifications.review")}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
              <Link href="/dashboard">
                <Button variant="outline">{t("admin.backToMerchant")}</Button>
              </Link>
              <Button variant="destructive" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" /> {t("common.signOut")}
              </Button>
              <LanguageSelector compact />
            </div>
          </div>

          {/* Global Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{t("admin.stats.totalMerchants")}</CardTitle>
                <Building2 className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{globalStats.totalBusinesses}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{t("admin.stats.activeSubscriptions")}</CardTitle>
                <CheckCircle className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{globalStats.activeSubscribers}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{t("admin.stats.totalCustomers")}</CardTitle>
                <Users className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{globalStats.totalCustomers}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{t("admin.stats.totalStampsIssued")}</CardTitle>
                <CreditCard className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{globalStats.totalStamps}</div>
              </CardContent>
            </Card>
            <Card className={unreadNewSetupRequestCount > 0 ? "border-primary/30 bg-primary/5" : ""}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">New Setup Requests</CardTitle>
                <Bell className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{unreadNewSetupRequestCount}</div>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeAdminTab} onValueChange={setActiveAdminTab} className="flex min-h-0 flex-1 flex-col space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <div
                ref={adminTabsScrollRef}
                className="min-w-0 flex-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                <TabsList className="inline-flex min-w-max flex-nowrap bg-muted p-1 rounded-lg h-auto shrink-0">
                  <TabsTrigger value="merchants">{t("admin.tabs.merchants")}</TabsTrigger>
                  <TabsTrigger value="payments">{t("admin.tabs.payments")}</TabsTrigger>
                  <TabsTrigger value="setup_requests">Setup Requests</TabsTrigger>
                  <TabsTrigger value="plans">{t("admin.tabs.plans")}</TabsTrigger>
                  <TabsTrigger value="addons">{t("admin.tabs.addons")}</TabsTrigger>
                  <TabsTrigger value="customers">{t("admin.tabs.customers")}</TabsTrigger>
                  <TabsTrigger value="payment_settings">{t("admin.tabs.paymentSettings")}</TabsTrigger>
                  <TabsTrigger value="website">{t("admin.tabs.website")}</TabsTrigger>
                  <TabsTrigger value="announcements">Announcements</TabsTrigger>
                  <TabsTrigger value="security">{t("admin.tabs.security")}</TabsTrigger>
                  <TabsTrigger value="backups">{t("admin.tabs.backups")}</TabsTrigger>
                </TabsList>
              </div>
              <Link href="/admin/invoices">
                <Button variant="outline" size="sm" className="gap-2 shrink-0">
                  <CreditCard className="h-4 w-4" />
                  Invoices
                </Button>
              </Link>
            </div>

            <TabsContent value="merchants" className="min-h-0">
              <div className="overflow-x-auto overscroll-contain">
                <Card className="min-w-[1100px] md:min-w-0">
                  <CardHeader>
                    <CardTitle>{t("admin.merchants.title")}</CardTitle>
                    <CardDescription>
                      {t("admin.merchants.description")}
                      <div className="flex gap-4 mt-3 font-medium text-sm">
                        <span className="text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100 flex items-center gap-2">
                          <Clock className="h-4 w-4" /> {t("admin.merchants.activeTrials")} {globalStats.activeTrials}
                        </span>
                        <span className="text-destructive bg-destructive/10 px-2.5 py-1 rounded-md border border-destructive/20 flex items-center gap-2">
                          <Ban className="h-4 w-4" /> {t("admin.merchants.expiredTrials")} {globalStats.expiredTrials}
                        </span>
                      </div>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("admin.merchants.businessName")}</TableHead>
                          <TableHead>{t("admin.merchants.created")}</TableHead>
                          <TableHead>{t("admin.merchants.status")}</TableHead>
                          <TableHead>{t("admin.merchants.plan")}</TableHead>
                          <TableHead>{t("admin.merchants.contractTerm")}</TableHead>
                          <TableHead>{t("admin.merchants.contractDates")}</TableHead>
                          <TableHead>{t("admin.merchants.contractStatus")}</TableHead>
                          <TableHead>{t("admin.merchants.planPrice")}</TableHead>
                          <TableHead>{t("admin.merchants.activeAddons")}</TableHead>
                          <TableHead>{t("admin.merchants.addonTotal")}</TableHead>
                          <TableHead>{t("admin.merchants.totalSubscription")}</TableHead>
                          <TableHead className="text-right">{t("admin.merchants.actions")}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {businesses.map((biz) => {
  const bizPlan = plans.find((p) => p.id === biz.subscription_plan);
  const planPrice = Number(bizPlan?.price_awg || 0);
  const emailLogs = Array.isArray(biz.email_logs) ? biz.email_logs : [];
  const approvalEmailLog = emailLogs.find((log: any) => log.email_type === "client_approval");
  const approvalEmailStatus = approvalEmailLog?.status || biz.approval_email_status || (biz.status === "pending" ? "pending" : "pending");
  const approvalEmailError = approvalEmailLog?.error_message || biz.approval_email_error;
  const contractDraft = contractDrafts[biz.id] || { term: "", startDate: "" };
  const effectiveContractStatus = getEffectiveContractStatus(biz.contract_status, biz.contract_end_date, biz.renewal_date);
  const businessPresence = businessPresenceById[biz.id];
  const isBusinessOnline = Boolean(businessPresence?.isOnline);
  const businessLastSeen = formatPresenceLastSeen(businessPresence?.lastSeenAt || null, locale);

  const activeAddonSubs = businessAddonSubscriptions.filter(
    (sub) => sub.business_id === biz.id && sub.status === "active" && sub.payment_status === "approved"
  );

  const addonTotal = activeAddonSubs.reduce((total, sub) => {
    const addon = Array.isArray(sub.subscription_addons) ? sub.subscription_addons[0] : sub.subscription_addons;
    return total + (Number(addon?.monthly_price_awg || 0) * Number(sub.quantity || 1));
  }, 0);

  const totalSubscription = planPrice + addonTotal;

  return (
  <TableRow key={biz.id}>
    <TableCell className="font-semibold">
      <div className="flex items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${isBusinessOnline ? "bg-emerald-500" : "bg-destructive"}`} aria-hidden="true" />
        <span>{biz.business_name}</span>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
        <span className={`font-semibold ${isBusinessOnline ? "text-emerald-600" : "text-destructive"}`}>
          {isBusinessOnline ? "Online" : "Offline"}
        </span>
        {isBusinessOnline ? (
          <span className="text-muted-foreground">
            {businessPresence?.activeUserCount === 1 ? "1 active user" : `${businessPresence?.activeUserCount || 0} active users`}
          </span>
        ) : (
          <span className="text-muted-foreground">
            Last seen {businessLastSeen}
          </span>
        )}
      </div>
    </TableCell>
    <TableCell>{new Date(biz.created_at).toLocaleDateString()}</TableCell>
    <TableCell>
      <Badge 
        variant={biz.status === "active" ? "default" : biz.status === "pending" ? "secondary" : "destructive"}
      >
        {biz.status === "on_hold" ? "ON HOLD" : biz.status.toUpperCase()}
      </Badge>
      <div className="mt-2 flex flex-col gap-1">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {t("admin.merchants.approvalEmail")}
        </span>
        <Badge
          variant={approvalEmailStatus === "sent" ? "default" : approvalEmailStatus === "failed" ? "destructive" : "secondary"}
          className="w-fit text-[10px] uppercase"
          title={approvalEmailError || undefined}
        >
          {approvalEmailStatus || "pending"}
        </Badge>
      </div>
    </TableCell>
    <TableCell>
      <div className="space-y-2">
        <select
          className="h-9 w-full min-w-[150px] rounded-md border border-input bg-background px-3 py-1 text-xs font-medium text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
          value={biz.subscription_plan || ""}
          onChange={(event) => handlePlanAssignment(biz.id, event.target.value)}
          disabled={assigningPlanId === biz.id}
          aria-label={`Assign subscription plan for ${biz.business_name}`}
        >
          <option value="" disabled>
            {t("admin.merchants.selectPlan")}
          </option>
          {plans
            .filter((plan) => (plan.status || (plan.is_active ? "active" : "inactive")) === "active" || plan.id === biz.subscription_plan)
            .map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}
              </option>
            ))}
        </select>
        {assigningPlanId === biz.id && (
          <div className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            {t("admin.merchants.updatingPlan")}
          </div>
        )}
        <div className="uppercase font-mono font-bold text-xs">{biz.subscription_plan || t("admin.common.none")}</div>
        {biz.trial_end && plans.find(p => p.id === biz.subscription_plan)?.is_trial && (
          <div className="text-[10px] mt-1.5 flex flex-col gap-0.5">
            <span className="text-muted-foreground">Start: {new Date(biz.trial_start).toLocaleDateString()}</span>
            {new Date() > new Date(biz.trial_end) ? (
              <span className="text-destructive font-semibold">Expired: {new Date(biz.trial_end).toLocaleDateString()}</span>
            ) : (
              <span className="text-indigo-600 font-semibold">Ends: {new Date(biz.trial_end).toLocaleDateString()}</span>
            )}
          </div>
        )}
      </div>
    </TableCell>
    <TableCell className="align-top">
      <div className="space-y-2 min-w-[150px]">
        <select
          className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs font-medium text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
          value={contractDraft.term}
          onChange={(event) => setContractDrafts((current) => ({
            ...current,
            [biz.id]: { ...contractDraft, term: event.target.value },
          }))}
          disabled={assigningContractId === biz.id}
          aria-label={`Assign contract term for ${biz.business_name}`}
        >
          <option value="">Assign term</option>
          <option value="1">1 month</option>
          <option value="6">{t("admin.contract.months6")}</option>
          <option value="12">{t("admin.contract.months12")}</option>
        </select>
        <Input
          type="date"
          className="h-9 text-xs"
          value={contractDraft.startDate}
          onChange={(event) => setContractDrafts((current) => ({
            ...current,
            [biz.id]: { ...contractDraft, startDate: event.target.value },
          }))}
          disabled={assigningContractId === biz.id}
          aria-label={`Contract start date for ${biz.business_name}`}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 w-full gap-1 text-xs"
          onClick={() => handleAssignContract(biz.id)}
          disabled={assigningContractId === biz.id || !contractDraft.term || !contractDraft.startDate}
        >
          {assigningContractId === biz.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
          {t("admin.contract.saveContract")}
        </Button>
        {biz.contract_end_date && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {CONTRACT_TERM_OPTIONS.map((term) => {
              const isBusy = renewingContractId?.startsWith(`${biz.id}:`) ?? false;
              return (
                <Button
                  key={term}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8 min-w-[92px] flex-none justify-center gap-1.5 px-2 text-[11px] whitespace-nowrap"
                  onClick={() => handleRenewContract(biz, term)}
                  disabled={isBusy}
                  title={term === 1 ? "Renew 1 month — only after the new payment proof is approved" : undefined}
                >
                  {renewingContractId === `${biz.id}:${term}` ? <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" /> : <Clock className="h-3.5 w-3.5 shrink-0" />}
                  <span>{term === 1 ? "Renew 1M" : term === 6 ? t("admin.contract.renew6") : t("admin.contract.renew12")}</span>
                </Button>
              );
            })}
          </div>
        )}
        <div className="text-[11px] text-muted-foreground">
          {t("admin.contract.current")} {biz.contract_term_months ? (biz.contract_term_months === 1 ? "1 month" : t("dashboard.contract.months", { months: biz.contract_term_months })) : t("admin.common.unassigned")}
        </div>
        {biz.contract_term_months === 1 && (
          <div className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] leading-snug text-amber-900">
            Paid upfront · no auto-renew. Next period needs new bank-transfer proof approved by Superadmin.
          </div>
        )}
      </div>
    </TableCell>
    <TableCell className="align-top">
      {biz.contract_start_date && biz.contract_end_date ? (
        <div className="space-y-1 text-xs">
          <div><span className="text-muted-foreground">{t("admin.contract.start")}</span> {new Date(`${biz.contract_start_date}T00:00:00`).toLocaleDateString(locale)}</div>
          <div><span className="text-muted-foreground">{t("admin.contract.end")}</span> {new Date(`${biz.contract_end_date}T00:00:00`).toLocaleDateString(locale)}</div>
          <div><span className="text-muted-foreground">{t("admin.contract.renewal")}</span> {biz.renewal_date ? new Date(`${biz.renewal_date}T00:00:00`).toLocaleDateString(locale) : t("admin.common.notSet")}</div>
        </div>
      ) : (
        <span className="text-xs text-muted-foreground italic">{t("admin.contract.noContractAssigned")}</span>
      )}
    </TableCell>
    <TableCell>
      {effectiveContractStatus ? (
        <Badge variant={getContractStatusBadgeVariant(effectiveContractStatus)} className="text-[10px] uppercase">
          {effectiveContractStatus}
        </Badge>
      ) : (
        <Badge variant="outline" className="text-[10px] uppercase">
          {t("admin.common.unassigned")}
        </Badge>
      )}
    </TableCell>
    <TableCell className="font-semibold text-foreground">
      {bizPlan ? `AWG ${planPrice.toFixed(2)}` : "-"}
    </TableCell>
    <TableCell>
      {activeAddonSubs.length > 0 ? (
        <div className="flex flex-col gap-1">
          {activeAddonSubs.map(sub => {
            const addon = Array.isArray(sub.subscription_addons) ? sub.subscription_addons[0] : sub.subscription_addons;
            const addedCapacity = Number(addon?.capacity_amount || 0) * Number(sub.quantity || 1);
            return (
              <span key={sub.id} className="text-xs text-muted-foreground whitespace-nowrap">
                {sub.cancel_at_period_end && (
                  <span title={t("admin.merchants.cancelsAtPeriodEnd")}>
                    <Clock className="inline w-3 h-3 text-amber-500 mr-1" aria-hidden="true" />
                  </span>
                )}
                {isQuickStampAddon(addon)
                  ? t("admin.addons.quickStampMetric")
                  : t("admin.merchants.customerAddon", { count: addedCapacity.toLocaleString() })}
              </span>
            );
          })}
        </div>
      ) : (
        <span className="text-xs text-muted-foreground italic">{t("admin.common.none")}</span>
      )}
    </TableCell>
    <TableCell className="text-foreground">
      {activeAddonSubs.length > 0 ? `AWG ${addonTotal.toFixed(2)}` : "-"}
    </TableCell>
    <TableCell className="font-bold text-primary whitespace-nowrap">
      {t("admin.merchants.totalPerMonth", { amount: totalSubscription.toFixed(2) })}
      {biz.contract_term_months && (
        <div className="mt-1 text-[11px] font-medium text-muted-foreground">
          {biz.contract_term_months === 1 ? "Due upfront per month" : `Term total (${biz.contract_term_months} mo)`}: AWG {(totalSubscription * Number(biz.contract_term_months)).toFixed(2)}
        </div>
      )}
    </TableCell>
    <TableCell className="text-right flex items-center justify-end gap-2">
      {biz.status === "pending" ? (
        <Button
          variant="default"
          size="sm"
          className="gap-1 text-xs"
          onClick={() => handleApproveBusiness(biz.id)}
          disabled={approving === biz.id}
        >
          {approving === biz.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5" />}
          {t("admin.merchants.approve")}
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="gap-1 text-xs"
          onClick={() => {
            handleToggleBusinessStatus(biz.id, biz.status);
          }}
        >
          {biz.status === "active" ? <Ban className="h-3.5 w-3.5 text-amber-500" /> : <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />}
          {biz.status === "active" ? t("admin.merchants.suspend") : biz.status === "on_hold" ? "Lift Hold" : t("admin.merchants.activate")}
        </Button>
      )}
      {biz.status !== "pending" && biz.status !== "on_hold" && (
        <Button
          variant="outline"
          size="sm"
          className="gap-1 text-xs"
          onClick={() => { setHoldTarget(biz); setHoldReason(""); setHoldNote(""); }}
        >
          <AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Place Account On Hold
        </Button>
      )}
      <Button
        variant="destructive"
        size="sm"
        className="gap-1 text-xs"
        onClick={() => setBusinessToDelete(biz)}
      >
        <Trash2 className="h-3.5 w-3.5" /> {t("admin.common.delete")}
      </Button>
    </TableCell>
  </TableRow>
  );
})}
{businesses.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={12} className="text-center py-6 text-muted-foreground">
                          {t("admin.merchants.noMerchants")}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            </div>
          </TabsContent>

          <TabsContent value="payments" className="min-h-0 space-y-6 pb-8">
            {reviewingPayment && (
              <Card className="border-primary/30 bg-primary/5">
                <CardHeader>
                  <CardTitle>Review payment request</CardTitle>
                  <CardDescription>
                    {reviewingPayment.businesses?.business_name || "Selected business"} · {reviewingPayment.provider || "provider"} · AWG {Number(reviewingPayment.amount || 0).toFixed(2)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-lg bg-background p-3">
                      <p className="text-xs text-muted-foreground">Status</p>
                      <p className="font-semibold uppercase">{reviewingPayment.status}</p>
                    </div>
                    <div className="rounded-lg bg-background p-3">
                      <p className="text-xs text-muted-foreground">Plan</p>
                      <p className="font-semibold">{reviewingPayment.metadata?.requested_plan_name || reviewingPayment.plan_id || "-"}</p>
                    </div>
                    <div className="rounded-lg bg-background p-3">
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="font-semibold">{new Date(reviewingPayment.created_at).toLocaleString(locale)}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="admin-notes">Admin notes</Label>
                    <textarea
                      id="admin-notes"
                      className="min-h-24 w-full rounded-md border border-input bg-background p-3 text-sm text-foreground"
                      value={adminNotes}
                      onChange={(event) => setAdminNotes(event.target.value)}
                      placeholder="Add approval or rejection notes"
                    />
                  </div>
                  {reviewingPayment.metadata?.kind === "account_restoration" && (
                    <div className="space-y-2 rounded-lg border bg-background p-3">
                      <p className="text-sm font-semibold text-foreground">Account restoration</p>
                      <p className="text-xs text-muted-foreground">Approving returns the business to Active and closes its hold. Contract dates are not changed. Set a renewal date only if this payment covers a new period.</p>
                      <Label htmlFor="restoration-renewal-date">New renewal date (optional)</Label>
                      <Input id="restoration-renewal-date" type="date" value={restorationRenewalDate} onChange={(event) => setRestorationRenewalDate(event.target.value)} />
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {reviewingPayment.payment_proof_url && (
                      <Button type="button" variant="outline" onClick={() => handleOpenAdminPaymentProof(reviewingPayment)}>
                        <Eye className="mr-2 h-4 w-4" /> Open proof
                      </Button>
                    )}
                    <Button type="button" onClick={() => handleApprovePayment(reviewingPayment)} disabled={processing}>
                      {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                      Approve
                    </Button>
                    <Button type="button" variant="destructive" onClick={() => handleRejectPayment(reviewingPayment)} disabled={processing}>
                      {processing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
                      Reject
                    </Button>
                    <Button type="button" variant="outline" onClick={() => { setReviewingPayment(null); setAdminNotes(""); }}>
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Tabs defaultValue="payment-review" className="space-y-6">
              <TabsList className="bg-muted p-1 rounded-lg flex-wrap h-auto">
                <TabsTrigger value="payment-review">Payment Review</TabsTrigger>
                <TabsTrigger value="overdue-reminders">Overdue Reminders</TabsTrigger>
              </TabsList>

              <TabsContent value="payment-review" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>{t("admin.payments.title")}</CardTitle>
                    <CardDescription>Review real subscription and add-on payment records from Supabase.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto overscroll-contain">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Business</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Provider</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {payments.map((payment) => (
                            <TableRow key={payment.id}>
                              <TableCell className="font-semibold">{payment.businesses?.business_name || payment.metadata?.business_name || "Unknown business"}</TableCell>
                              <TableCell>{payment.metadata?.change_type || payment.metadata?.kind || payment.payment_type || "-"}</TableCell>
                              <TableCell>{payment.provider || "-"}</TableCell>
                              <TableCell>AWG {Number(payment.amount || 0).toFixed(2)}</TableCell>
                              <TableCell>
                                <Badge variant={payment.status === "approved" ? "default" : payment.status === "rejected" ? "destructive" : "secondary"}>
                                  {String(payment.status || "pending").toUpperCase()}
                                </Badge>
                              </TableCell>
                              <TableCell>{new Date(payment.created_at).toLocaleString(locale)}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  {payment.payment_proof_url && (
                                    <Button type="button" variant="outline" size="sm" onClick={() => handleOpenAdminPaymentProof(payment)}>
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                  )}
                                  <Button type="button" size="sm" onClick={() => { setReviewingPayment(payment); setAdminNotes(payment.admin_notes || ""); }}>
                                    Review
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                          {payments.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={7} className="py-6 text-center text-muted-foreground">No payment records available yet.</TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="overdue-reminders" className="space-y-6">
                <div className="grid gap-4 md:grid-cols-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Overdue businesses</CardTitle>
                    </CardHeader>
                    <CardContent><div className="text-3xl font-bold">{overdueReminderSummary?.totalOverdueBusinesses || 0}</div></CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Overdue invoices</CardTitle>
                    </CardHeader>
                    <CardContent><div className="text-3xl font-bold">{overdueReminderSummary?.totalOverdueInvoices || 0}</div></CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Dismissed today</CardTitle>
                    </CardHeader>
                    <CardContent><div className="text-3xl font-bold">{overdueReminderSummary?.remindersDismissedToday || 0}</div></CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Reminders enabled</CardTitle>
                    </CardHeader>
                    <CardContent><div className="text-3xl font-bold">{overdueReminderSummary?.businessesWithRemindersEnabled || 0}</div></CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <CardTitle>Overdue Reminders</CardTitle>
                      <CardDescription>
                        Reminder-only controls for overdue subscription invoices. Today is {overdueReminderSummary?.today || "loading"} in Aruba business-local time.
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button type="button" variant="outline" onClick={() => fetchOverdueReminders()} disabled={loadingOverdueReminders}>
                        {loadingOverdueReminders ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Clock className="mr-2 h-4 w-4" />}
                        Refresh
                      </Button>
                      <Button
                        type="button"
                        variant={overdueReminderSummary?.globalEnabled === false ? "outline" : "default"}
                        onClick={() => handleUpdateOverdueReminderSetting({ action: "global", enabled: overdueReminderSummary?.globalEnabled === false })}
                        disabled={updatingOverdueReminder === "global"}
                      >
                        {updatingOverdueReminder === "global" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bell className="mr-2 h-4 w-4" />}
                        {overdueReminderSummary?.globalEnabled === false ? "Enable globally" : "Disable globally"}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto overscroll-contain">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Business</TableHead>
                            <TableHead>Administrator</TableHead>
                            <TableHead>Invoice</TableHead>
                            <TableHead>Due date</TableHead>
                            <TableHead>Outstanding</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Reminder</TableHead>
                            <TableHead>Last dismissed</TableHead>
                            <TableHead className="text-right">Controls</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {overdueReminderInvoices.map((invoice) => (
                            <TableRow key={invoice.invoiceId}>
                              <TableCell className="font-semibold">{invoice.businessName}</TableCell>
                              <TableCell>{invoice.businessAdmin}</TableCell>
                              <TableCell className="font-mono text-xs">{invoice.invoiceNumber}</TableCell>
                              <TableCell>{invoice.dueDate || "-"}</TableCell>
                              <TableCell>{invoice.currency || "AWG"} {Number(invoice.outstandingAmount || 0).toFixed(2)}</TableCell>
                              <TableCell><Badge variant="destructive">{String(invoice.status || "overdue").toUpperCase()}</Badge></TableCell>
                              <TableCell>
                                <div className="flex flex-col gap-1">
                                  <Badge variant={invoice.reminderEnabled ? "default" : "secondary"}>{invoice.reminderEnabled ? "Enabled" : "Disabled"}</Badge>
                                  {invoice.dismissedToday && <span className="text-xs text-muted-foreground">Dismissed today</span>}
                                </div>
                              </TableCell>
                              <TableCell>{invoice.lastDismissedOn || "-"}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex flex-wrap justify-end gap-2">
                                  <Button type="button" size="sm" variant="outline" onClick={() => setPreviewOverdueInvoice(invoice)}>
                                    Preview popup
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant={invoice.reminderEnabled ? "outline" : "default"}
                                    onClick={() => handleUpdateOverdueReminderSetting({ action: "business", businessId: invoice.businessId, enabled: !invoice.reminderEnabled })}
                                    disabled={updatingOverdueReminder === invoice.businessId || overdueReminderSummary?.globalEnabled === false}
                                  >
                                    {updatingOverdueReminder === invoice.businessId ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    {invoice.reminderEnabled ? "Disable" : "Enable"}
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                          {overdueReminderInvoices.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={9} className="py-6 text-center text-muted-foreground">
                                No genuinely overdue invoices found.
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardHeader>
                    <CardTitle>Send Manual Payment Reminder</CardTitle>
                    <CardDescription>
                      Send a one-time popup reminder to a selected business administrator. This does not change invoices, contracts, payment status, or automatic daily reminders.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label htmlFor="manual-reminder-search">Search businesses</Label>
                          <Input
                            id="manual-reminder-search"
                            value={manualReminderSearch}
                            onChange={(event) => setManualReminderSearch(event.target.value)}
                            placeholder="Search by business, admin, plan, contract, invoice"
                          />
                        </div>
                        <div className="max-h-96 overflow-auto rounded-xl border">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Business</TableHead>
                                <TableHead>Administrator</TableHead>
                                <TableHead>Contract</TableHead>
                                <TableHead>Plan</TableHead>
                                <TableHead>Invoice</TableHead>
                                <TableHead>Outstanding</TableHead>
                                <TableHead>Status</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {filteredManualReminderBusinesses.map((business) => (
                                <TableRow
                                  key={business.businessId}
                                  className={selectedManualReminderBusinessId === business.businessId ? "bg-primary/5" : ""}
                                  onClick={() => setSelectedManualReminderBusinessId(business.businessId)}
                                >
                                  <TableCell>
                                    <button type="button" className="text-left font-semibold text-foreground hover:text-primary" onClick={() => setSelectedManualReminderBusinessId(business.businessId)}>
                                      {business.businessName}
                                    </button>
                                  </TableCell>
                                  <TableCell>{business.businessAdmin}</TableCell>
                                  <TableCell><Badge variant="outline">{business.contractStatus}</Badge></TableCell>
                                  <TableCell>{business.subscriptionPlan}</TableCell>
                                  <TableCell className="font-mono text-xs">{business.latestInvoiceNumber || "-"}</TableCell>
                                  <TableCell>{business.currency || "AWG"} {Number(business.outstandingBalance || 0).toFixed(2)}</TableCell>
                                  <TableCell>
                                    <div className="flex flex-col gap-1">
                                      <Badge variant={business.eligible ? "default" : "secondary"}>{business.invoiceStatus}</Badge>
                                      <span className="max-w-56 text-xs text-muted-foreground">{business.reason}</span>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))}
                              {filteredManualReminderBusinesses.length === 0 && (
                                <TableRow>
                                  <TableCell colSpan={7} className="py-6 text-center text-muted-foreground">No businesses match this search.</TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </div>

                      <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
                        <div>
                          <p className="text-sm font-semibold text-foreground">Selected business</p>
                          {selectedManualReminderBusiness ? (
                            <div className="mt-2 space-y-2 text-sm">
                              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Business</span><span className="font-semibold text-right">{selectedManualReminderBusiness.businessName}</span></div>
                              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Administrator</span><span className="text-right">{selectedManualReminderBusiness.businessAdmin}</span></div>
                              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Contract status</span><Badge variant="outline">{selectedManualReminderBusiness.contractStatus}</Badge></div>
                              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Invoice status</span><span className="font-semibold text-right">{selectedManualReminderBusiness.invoiceStatus}</span></div>
                              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Outstanding</span><span className="font-semibold text-right">{selectedManualReminderBusiness.currency} {Number(selectedManualReminderBusiness.outstandingBalance || 0).toFixed(2)}</span></div>
                              <p className={`rounded-lg border p-3 text-xs ${selectedManualReminderBusiness.eligible ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>
                                {selectedManualReminderBusiness.reason}
                              </p>
                            </div>
                          ) : (
                            <p className="mt-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">Select a business from the list to compose a manual reminder.</p>
                          )}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="manual-reminder-amount">Amount due (AWG, optional)</Label>
                            <Input
                              id="manual-reminder-amount"
                              type="number"
                              min="0"
                              step="0.01"
                              value={manualReminderAmountDue}
                              onChange={(event) => setManualReminderAmountDue(event.target.value)}
                              placeholder="0.00"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="manual-reminder-period">Billing month / period (optional)</Label>
                            <Input
                              id="manual-reminder-period"
                              value={manualReminderBillingPeriod}
                              onChange={(event) => setManualReminderBillingPeriod(event.target.value)}
                              placeholder="November 2026"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="manual-reminder-due-date">Payment due date (optional)</Label>
                            <Input
                              id="manual-reminder-due-date"
                              type="date"
                              value={manualReminderDueDate}
                              onChange={(event) => setManualReminderDueDate(event.target.value)}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="manual-reminder-reference">Reference / note (optional)</Label>
                            <Input
                              id="manual-reminder-reference"
                              value={manualReminderReferenceNote}
                              onChange={(event) => setManualReminderReferenceNote(event.target.value)}
                              placeholder="Monthly manual payment"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="manual-reminder-message">Custom reminder message</Label>
                          <textarea
                            id="manual-reminder-message"
                            className="min-h-56 w-full rounded-md border border-input bg-background p-3 text-sm text-foreground"
                            value={manualReminderMessage}
                            onChange={(event) => setManualReminderMessage(event.target.value)}
                          />
                          <p className="text-xs text-muted-foreground">20–2,000 characters. No payment links or payment processing are added.</p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPreviewManualReminderOpen(true)}
                            disabled={!selectedManualReminderBusiness}
                          >
                            Preview popup
                          </Button>
                          <Button
                            type="button"
                            onClick={handleSendManualReminder}
                            disabled={!selectedManualReminderBusiness?.eligible || sendingManualReminder}
                          >
                            {sendingManualReminder ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bell className="mr-2 h-4 w-4" />}
                            Send reminder
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Reminder History</CardTitle>
                    <CardDescription>Manual reminder delivery history is tracked separately from automatic overdue reminders.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto overscroll-contain">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Business</TableHead>
                            <TableHead>Recipient</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Message</TableHead>
                            <TableHead>Sent</TableHead>
                            <TableHead>Payment details</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Dismissed</TableHead>
                            <TableHead>Archived</TableHead>
                            <TableHead>Sent by</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {manualReminderHistory.map((reminder) => (
                            <TableRow key={reminder.id}>
                              <TableCell className="font-semibold">{reminder.businessName}</TableCell>
                              <TableCell>{reminder.recipientAdministrator}</TableCell>
                              <TableCell><Badge variant="secondary">{reminder.reminderType}</Badge></TableCell>
                              <TableCell className="max-w-sm">
                                <p className="line-clamp-3 whitespace-pre-line text-sm text-muted-foreground">{reminder.message}</p>
                              </TableCell>
                              <TableCell>{new Date(reminder.sentAt).toLocaleString(locale)}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                <div className="space-y-1">
                                  {reminder.amountDue !== null && <div>{reminder.currency || "AWG"} {Number(reminder.amountDue).toFixed(2)}</div>}
                                  {reminder.billingPeriod && <div>{reminder.billingPeriod}</div>}
                                  {reminder.paymentDueDate && <div>Due {reminder.paymentDueDate}</div>}
                                  {reminder.referenceNote && <div>{reminder.referenceNote}</div>}
                                  {reminder.amountDue === null && !reminder.billingPeriod && !reminder.paymentDueDate && !reminder.referenceNote && <span>-</span>}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant={reminder.deliveryStatus === "Archived" ? "secondary" : reminder.deliveryStatus === "Dismissed" ? "default" : reminder.deliveryStatus === "Displayed" ? "secondary" : "outline"}>
                                  {reminder.deliveryStatus}
                                </Badge>
                              </TableCell>
                              <TableCell>{reminder.dismissedAt ? new Date(reminder.dismissedAt).toLocaleString(locale) : "-"}</TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {reminder.archivedAt ? (
                                  <div className="space-y-1">
                                    <div>{new Date(reminder.archivedAt).toLocaleString(locale)}</div>
                                    <div>{reminder.archivedBy || "Superadmin"}</div>
                                  </div>
                                ) : (
                                  "-"
                                )}
                              </TableCell>
                              <TableCell>{reminder.sentBy}</TableCell>
                              <TableCell className="text-right">
                                {reminder.archivedAt ? (
                                  <Badge variant="outline">Archived</Badge>
                                ) : (
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => setManualReminderToArchive(reminder)}
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                          {manualReminderHistory.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={11} className="py-6 text-center text-muted-foreground">No manual reminders have been sent yet.</TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="setup_requests" className="min-h-0 space-y-6 pb-8">
            <Card>
              <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle>Setup Requests</CardTitle>
                  <CardDescription>
                    Review business setup assistance requests. Accepted requests can be configured remotely through a 45-minute setup session; changes stay as drafts until the business approves them.
                  </CardDescription>
                </div>
                <Button type="button" variant="outline" onClick={() => fetchSetupRequests()} disabled={loadingSetupRequests}>
                  {loadingSetupRequests ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Clock className="mr-2 h-4 w-4" />}
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto overscroll-contain">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business</TableHead>
                        <TableHead>Requested by</TableHead>
                        <TableHead>Request date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Reviewed</TableHead>
                        <TableHead className="text-right">Available action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {setupRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell className="font-semibold">{request.businessName}</TableCell>
                          <TableCell>{request.requestedBy}</TableCell>
                          <TableCell>{new Date(request.requestedAt).toLocaleString(locale)}</TableCell>
                          <TableCell>
                            <Badge variant={getSetupRequestBadgeVariant(request.status)}>
                              {formatSetupRequestStatus(request.status)}
                            </Badge>
                            {request.activeSession && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                Session active until {new Date(request.activeSession.expiresAt).toLocaleTimeString(locale)}
                              </p>
                            )}
                            {request.status === "changes_requested" && request.changeRequestFeedback && (
                              <p className="mt-2 max-w-xs rounded-md border bg-muted/30 p-2 text-xs italic text-foreground">
                                “{request.changeRequestFeedback}”
                              </p>
                            )}
                            {request.status === "completed" && request.approvedAt && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                Approved {new Date(request.approvedAt).toLocaleString(locale)}{request.approvedBy ? ` by ${request.approvedBy}` : ""}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            {request.reviewedAt ? (
                              <div className="text-sm">
                                <p>{new Date(request.reviewedAt).toLocaleString(locale)}</p>
                                <p className="text-xs text-muted-foreground">{request.reviewedBy || "Superadmin"}</p>
                              </div>
                            ) : (
                              <span className="text-sm text-muted-foreground">Pending review</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-wrap justify-end gap-2">
                              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedSetupRequest(request)}>
                                View
                              </Button>
                              {(request.status === "accepted" || request.status === "changes_requested") && (
                                <Button
                                  type="button"
                                  size="sm"
                                  onClick={() => handleOpenBusinessSetup(request.id)}
                                  disabled={openingSetupRequestId === request.id}
                                >
                                  {openingSetupRequestId === request.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Edit2 className="mr-2 h-4 w-4" />}
                                  {request.status === "changes_requested" ? "Reopen Business Setup" : "Open Business Setup"}
                                </Button>
                              )}
                              {request.activeSession && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRevokeSetupSession(request.activeSession!.sessionId)}
                                  disabled={revokingSetupSessionId === request.activeSession.sessionId}
                                >
                                  {revokingSetupSessionId === request.activeSession.sessionId ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Ban className="mr-2 h-4 w-4" />}
                                  Revoke session
                                </Button>
                              )}
                              {request.status === "pending" && (
                                <>
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleReviewSetupRequest(request.id, "accepted")}
                                    disabled={reviewingSetupRequestId === request.id}
                                  >
                                    {reviewingSetupRequestId === request.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                                    Accept
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleReviewSetupRequest(request.id, "declined")}
                                    disabled={reviewingSetupRequestId === request.id}
                                  >
                                    {reviewingSetupRequestId === request.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
                                    Decline
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      {setupRequests.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="py-6 text-center text-muted-foreground">
                            No setup assistance requests have been submitted yet.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="plans" className="min-h-0 space-y-6 pb-8">
            <Card>
              <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle>Subscription Plans & Limits</CardTitle>
                  <CardDescription>Manage database-backed plan prices, limits, and feature entitlements.</CardDescription>
                </div>
                <Button type="button" onClick={handleCreatePlanClick}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Create plan
                </Button>
              </CardHeader>
              {(editingPlan || isCreatingPlan || duplicatingPlan) && (
                <CardContent>
                  <form onSubmit={handleSavePlan} className="grid gap-4 rounded-xl border bg-muted/30 p-4 md:grid-cols-2">
                    {duplicatingPlan && (
                      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm md:col-span-2">
                        <p className="font-semibold text-foreground">Duplicating {duplicatingPlan.name}</p>
                        <p className="text-muted-foreground">Configuration and entitlements are copied into this form. Enter a new unique plan name before creating the duplicate.</p>
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label>Plan ID</Label>
                      <Input value={planFormData.id} onChange={(event) => setPlanFormData((current) => ({ ...current, id: event.target.value }))} disabled={Boolean(editingPlan)} placeholder={duplicatingPlan ? "Leave blank to generate from the new plan name" : undefined} />
                    </div>
                    <div className="space-y-2">
                      <Label>Name</Label>
                      <Input value={planFormData.name} onChange={(event) => setPlanFormData((current) => ({ ...current, name: event.target.value }))} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Description</Label>
                      <Input value={planFormData.description} onChange={(event) => setPlanFormData((current) => ({ ...current, description: event.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Monthly price AWG</Label>
                      <Input type="number" value={planFormData.price_awg} onChange={(event) => setPlanFormData((current) => ({ ...current, price_awg: Number(event.target.value) }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Annual price AWG</Label>
                      <Input type="number" value={planFormData.annual_price_awg} onChange={(event) => setPlanFormData((current) => ({ ...current, annual_price_awg: event.target.value }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Max loyalty programs</Label>
                      <Input type="number" value={planFormData.max_loyalty_programs} onChange={(event) => setPlanFormData((current) => ({ ...current, max_loyalty_programs: Number(event.target.value) }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Max customers</Label>
                      <Input type="number" value={planFormData.max_customers} onChange={(event) => setPlanFormData((current) => ({ ...current, max_customers: Number(event.target.value) }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Max staff</Label>
                      <Input type="number" value={planFormData.max_staff} onChange={(event) => setPlanFormData((current) => ({ ...current, max_staff: Number(event.target.value) }))} />
                    </div>
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={planFormData.status} onChange={(event) => setPlanFormData((current) => ({ ...current, status: event.target.value }))}>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>
                    <label className="flex items-start gap-3 rounded-lg border bg-background p-3 text-sm">
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={planFormData.visibility === "public"}
                        onChange={(event) => setPlanFormData((current) => ({ ...current, visibility: event.target.checked ? "public" : "private" }))}
                      />
                      <span>
                        <span className="block font-semibold text-foreground">Show on Homepage</span>
                        <span className="block text-xs text-muted-foreground">When disabled, this plan stays active and assignable in Super Admin but is hidden from public pricing.</span>
                      </span>
                    </label>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Display feature text</Label>
                      <Input value={planFormData.features.join(", ")} onChange={(event) => setPlanFormData((current) => ({ ...current, features: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) }))} placeholder="Optional comma-separated marketing feature list" />
                      <p className="text-xs text-muted-foreground">This text is only for display. Real access is controlled by the database entitlements below.</p>
                    </div>
                    <div className="space-y-4 rounded-xl border bg-background p-4 md:col-span-2">
                      <div>
                        <Label>Database-backed feature entitlements</Label>
                        <p className="text-xs text-muted-foreground">These structured feature codes are saved to Supabase plan_entitlements and are the source of truth for server-side access.</p>
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        {booleanPlanEntitlements.map((feature) => (
                          <label key={feature.key} className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3 text-sm">
                            <input
                              type="checkbox"
                              className="mt-1"
                              checked={Boolean(planFormData.entitlements[feature.key])}
                              onChange={(event) => setPlanFormData((current) => ({
                                ...current,
                                entitlements: { ...current.entitlements, [feature.key]: event.target.checked },
                              }))}
                            />
                            <span>
                              <span className="block font-semibold text-foreground">{feature.label}</span>
                              <span className="block font-mono text-[11px] text-muted-foreground">{feature.key}</span>
                              <span className="mt-1 block text-xs text-muted-foreground">{feature.description}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        {numberPlanEntitlements.map((feature) => (
                          <div key={feature.key} className="space-y-2 rounded-lg border bg-muted/30 p-3">
                            <Label>{feature.label}</Label>
                            <Input
                              type="number"
                              min={0}
                              value={Number(planFormData.entitlements[feature.key] || 0)}
                              onChange={(event) => setPlanFormData((current) => ({
                                ...current,
                                entitlements: { ...current.entitlements, [feature.key]: Number(event.target.value) },
                              }))}
                            />
                            <p className="font-mono text-[11px] text-muted-foreground">{feature.key}</p>
                            <p className="text-xs text-muted-foreground">{feature.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2 md:col-span-2">
                      <Button type="submit" disabled={savingPlan}>{savingPlan ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} {duplicatingPlan ? "Create duplicate" : "Save plan"}</Button>
                      <Button type="button" variant="outline" onClick={() => { setEditingPlan(null); setIsCreatingPlan(false); setDuplicatingPlan(null); setPlanFormData(emptyPlanFormData); }}>Cancel</Button>
                    </div>
                  </form>
                </CardContent>
              )}
              <CardContent>
                <div className="overflow-x-auto overscroll-contain">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Plan</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Limits</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {plans.map((plan) => (
                        <TableRow key={plan.id}>
                          <TableCell>
                            <div className="font-semibold">{plan.name}</div>
                            <div className="text-xs text-muted-foreground">{plan.id}</div>
                            <div className="mt-2 flex flex-wrap gap-1">
                              <Badge variant={plan.visibility === "private" ? "outline" : "secondary"} className="text-[10px]">
                                {plan.visibility === "private" ? "Hidden from homepage" : "Shown on homepage"}
                              </Badge>
                            </div>
                            <div className="mt-2 flex max-w-xl flex-wrap gap-1">
                              {getSelectedPlanFeatureLabels(plan).slice(0, 6).map((featureLabel) => (
                                <Badge key={featureLabel} variant="secondary" className="text-[10px]">{featureLabel}</Badge>
                              ))}
                              {getSelectedPlanFeatureLabels(plan).length > 6 && (
                                <Badge variant="outline" className="text-[10px]">+{getSelectedPlanFeatureLabels(plan).length - 6} more</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>AWG {Number(plan.price_awg || 0).toFixed(2)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{plan.max_customers} customers · {plan.max_loyalty_programs} programs · {plan.max_staff ?? 1} staff</TableCell>
                          <TableCell><Badge variant={(plan.status || (plan.is_active ? "active" : "inactive")) === "active" ? "default" : "secondary"}>{plan.status || (plan.is_active ? "active" : "inactive")}</Badge></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button type="button" variant="outline" size="sm" onClick={() => handleEditPlanClick(plan)}><Edit2 className="h-4 w-4" /></Button>
                              <Button type="button" variant="outline" size="sm" onClick={() => handleDuplicatePlanClick(plan)}><Copy className="mr-1 h-4 w-4" /> Duplicate</Button>
                              <Button type="button" variant="outline" size="sm" onClick={() => handleUpdatePlanStatus(plan, "active")}>Activate</Button>
                              <Button type="button" variant="outline" size="sm" onClick={() => handleUpdatePlanStatus(plan, "inactive")}>Disable</Button>
                              <Button type="button" variant="destructive" size="sm" onClick={() => setPlanToDelete(plan)} disabled={deletingPlanId === plan.id}>
                                {deletingPlanId === plan.id ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1 h-4 w-4" />} Delete
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      {plans.length === 0 && (
                        <TableRow><TableCell colSpan={5} className="py-6 text-center text-muted-foreground">No plans available yet.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="addons" className="min-h-0 space-y-6 pb-8">
            <Card>
              <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle>Customer Capacity Add-ons</CardTitle>
                  <CardDescription>Manage real add-ons and business add-on subscriptions.</CardDescription>
                </div>
                <Button type="button" onClick={handleCreateAddonClick}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Create add-on
                </Button>
              </CardHeader>
              {(editingAddon || isCreatingAddon) && (
                <CardContent>
                  <form onSubmit={handleSaveAddon} className="grid gap-4 rounded-xl border bg-muted/30 p-4 md:grid-cols-2">
                    <div className="space-y-2"><Label>Name</Label><Input value={addonFormData.name} onChange={(event) => setAddonFormData((current) => ({ ...current, name: event.target.value }))} /></div>
                    <div className="space-y-2"><Label>Slug</Label><Input value={addonFormData.slug} onChange={(event) => setAddonFormData((current) => ({ ...current, slug: event.target.value }))} /></div>
                    <div className="space-y-2 md:col-span-2"><Label>Description</Label><Input value={addonFormData.description} onChange={(event) => setAddonFormData((current) => ({ ...current, description: event.target.value }))} /></div>
                    <div className="space-y-2"><Label>Type</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={addonFormData.addon_type} onChange={(event) => setAddonFormData((current) => ({ ...current, addon_type: event.target.value }))}><option value="customer_capacity">Customer capacity</option><option value="quick_stamp_qr">Quick Stamp QR</option></select></div>
                    <div className="space-y-2"><Label>Capacity amount</Label><Input type="number" value={addonFormData.capacity_amount} onChange={(event) => setAddonFormData((current) => ({ ...current, capacity_amount: Number(event.target.value) }))} /></div>
                    <div className="space-y-2"><Label>Monthly price AWG</Label><Input type="number" value={addonFormData.monthly_price_awg} onChange={(event) => setAddonFormData((current) => ({ ...current, monthly_price_awg: Number(event.target.value) }))} /></div>
                    <div className="space-y-2"><Label>Status</Label><select className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={addonFormData.status} onChange={(event) => setAddonFormData((current) => ({ ...current, status: event.target.value }))}><option value="active">Active</option><option value="inactive">Inactive</option><option value="archived">Archived</option></select></div>
                    <div className="flex gap-2 md:col-span-2">
                      <Button type="submit" disabled={savingAddon}>{savingAddon ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save add-on</Button>
                      <Button type="button" variant="outline" onClick={() => { setEditingAddon(null); setIsCreatingAddon(false); setAddonFormData(emptyAddonFormData); }}>Cancel</Button>
                    </div>
                  </form>
                </CardContent>
              )}
              <CardContent>
                <div className="overflow-x-auto overscroll-contain">
                  <Table>
                    <TableHeader><TableRow><TableHead>Add-on</TableHead><TableHead>Metric</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {addons.map((addon) => (
                        <TableRow key={addon.id}>
                          <TableCell><div className="font-semibold">{addon.name}</div><div className="text-xs text-muted-foreground">{addon.slug || addon.id}</div></TableCell>
                          <TableCell>{getAddonDisplayMetric(addon, 1, t)}</TableCell>
                          <TableCell>AWG {Number(addon.monthly_price_awg || 0).toFixed(2)}</TableCell>
                          <TableCell><Badge variant={addon.status === "active" ? "default" : "secondary"}>{addon.status}</Badge></TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button type="button" variant="outline" size="sm" onClick={() => handleEditAddonClick(addon)}><Edit2 className="h-4 w-4" /></Button>
                              <Button type="button" variant="outline" size="sm" onClick={() => handleUpdateAddonStatus(addon, "active")}>Activate</Button>
                              <Button type="button" variant="outline" size="sm" onClick={() => handleUpdateAddonStatus(addon, "inactive")}>Disable</Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      {addons.length === 0 && <TableRow><TableCell colSpan={5} className="py-6 text-center text-muted-foreground">No add-ons available yet.</TableCell></TableRow>}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Assign add-on to business</CardTitle>
                <CardDescription>Assign only active real add-ons to real businesses.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAssignBusinessAddon} className="grid gap-4 md:grid-cols-4">
                  <select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={businessAddonFormData.business_id} onChange={(event) => setBusinessAddonFormData((current) => ({ ...current, business_id: event.target.value }))}>
                    <option value="">Select business</option>
                    {businesses.map((business) => <option key={business.id} value={business.id}>{business.business_name}</option>)}
                  </select>
                  <select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={businessAddonFormData.addon_id} onChange={(event) => setBusinessAddonFormData((current) => ({ ...current, addon_id: event.target.value }))}>
                    <option value="">Select add-on</option>
                    {addons.filter((addon) => addon.status === "active").map((addon) => <option key={addon.id} value={addon.id}>{addon.name}</option>)}
                  </select>
                  <Input type="number" min={1} value={businessAddonFormData.quantity} onChange={(event) => setBusinessAddonFormData((current) => ({ ...current, quantity: Number(event.target.value) }))} />
                  <Button type="submit" disabled={assigningBusinessAddon}>{assigningBusinessAddon ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />} Assign</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Business add-on subscriptions</CardTitle><CardDescription>Approve, reject, or schedule cancellation for real add-on subscriptions.</CardDescription></CardHeader>
              <CardContent>
                <div className="overflow-x-auto overscroll-contain">
                  <Table>
                    <TableHeader><TableRow><TableHead>Business</TableHead><TableHead>Add-on</TableHead><TableHead>Status</TableHead><TableHead>Payment</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {businessAddonSubscriptions.map((subscription) => {
                        const addon = Array.isArray(subscription.subscription_addons) ? subscription.subscription_addons[0] : subscription.subscription_addons;
                        const business = Array.isArray(subscription.businesses) ? subscription.businesses[0] : subscription.businesses;
                        return (
                          <TableRow key={subscription.id}>
                            <TableCell className="font-semibold">{business?.business_name || "Unknown business"}</TableCell>
                            <TableCell>{addon?.name || subscription.addon_id}</TableCell>
                            <TableCell><Badge variant={subscription.status === "active" ? "default" : "secondary"}>{subscription.status}</Badge></TableCell>
                            <TableCell><Badge variant={subscription.payment_status === "approved" ? "default" : subscription.payment_status === "failed" ? "destructive" : "secondary"}>{subscription.payment_status}</Badge></TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                {subscription.status === "inactive" && subscription.payment_status === "pending" && (
                                  <>
                                    <Button type="button" size="sm" onClick={() => handleApproveAddonRequest(subscription)} disabled={reviewingAddonRequestId === subscription.id}>Approve</Button>
                                    <Button type="button" variant="destructive" size="sm" onClick={() => handleRejectAddonRequest(subscription)} disabled={reviewingAddonRequestId === subscription.id}>Reject</Button>
                                  </>
                                )}
                                {subscription.status === "active" && (
                                  <Button type="button" variant="outline" size="sm" onClick={() => handleCancelBusinessAddon(subscription)} disabled={cancellingBusinessAddonId === subscription.id}>Cancel</Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                      {businessAddonSubscriptions.length === 0 && <TableRow><TableCell colSpan={5} className="py-6 text-center text-muted-foreground">No business add-ons available yet.</TableCell></TableRow>}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="customers" className="min-h-0 space-y-6 pb-8">
            <Card>
              <CardHeader>
                <CardTitle>Unconfirmed Auth Users</CardTitle>
                <CardDescription>Resend confirmation emails to existing accounts without creating duplicates or exposing confirmation links.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto overscroll-contain">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Email</TableHead>
                        <TableHead>Customer Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Confirmation Sent</TableHead>
                        <TableHead>Last Sign In</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {unconfirmedUsers.map((user) => (
                        <TableRow key={getUnconfirmedAuthUserId(user) || user.email}>
                          <TableCell>
                            <div className="font-semibold">{user.email}</div>
                          </TableCell>
                          <TableCell>{user.display_name || "-"}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="capitalize">{user.audience}</Badge>
                          </TableCell>
                          <TableCell>{new Date(user.created_at).toLocaleString(locale)}</TableCell>
                          <TableCell>{user.confirmation_sent_at ? new Date(user.confirmation_sent_at).toLocaleString(locale) : "-"}</TableCell>
                          <TableCell>{user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString(locale) : "-"}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-wrap justify-end gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="gap-2"
                                onClick={() => handleResendConfirmationEmail(user)}
                                disabled={resendingConfirmationId === getUnconfirmedAuthUserId(user) || deletingUnconfirmedUserId === getUnconfirmedAuthUserId(user)}
                              >
                                {resendingConfirmationId === getUnconfirmedAuthUserId(user) ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                                Resend Confirmation Email
                              </Button>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                className="gap-2"
                                onClick={() => {
                                  setUnconfirmedUserToDelete(user);
                                  setDeleteUnconfirmedEmailConfirmation("");
                                }}
                                disabled={resendingConfirmationId === getUnconfirmedAuthUserId(user) || deletingUnconfirmedUserId === getUnconfirmedAuthUserId(user)}
                              >
                                {deletingUnconfirmedUserId === getUnconfirmedAuthUserId(user) ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                Delete User
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                      {unconfirmedUsers.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="py-6 text-center text-muted-foreground">No unconfirmed auth users found.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("admin.customers.title")}</CardTitle>
                <CardDescription>
                  Real customer accounts currently stored in Supabase. Showing {customersPageStart}-{customersPageEnd} of {customersTotalCount} total customers.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="text-sm text-muted-foreground">
                    Page {customersPage} of {customersTotalPages}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCustomersPage((current) => Math.max(1, current - 1))}
                      disabled={customersLoading || customersPage === 1}
                    >
                      Previous
                    </Button>
                    {visibleCustomerPageNumbers.map((pageNumber, index) => {
                      const previousPage = visibleCustomerPageNumbers[index - 1];
                      const showGap = index > 0 && previousPage && pageNumber - previousPage > 1;

                      return (
                        <div key={pageNumber} className="flex items-center gap-2">
                          {showGap && <span className="px-1 text-sm text-muted-foreground">…</span>}
                          <Button
                            type="button"
                            variant={pageNumber === customersPage ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCustomersPage(pageNumber)}
                            disabled={customersLoading}
                          >
                            {pageNumber}
                          </Button>
                        </div>
                      );
                    })}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCustomersPage((current) => Math.min(customersTotalPages, current + 1))}
                      disabled={customersLoading || customersPage === customersTotalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
                <div className="overflow-x-auto overscroll-contain">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customersLoading ? (
                        <TableRow>
                          <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Loading customers...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        <>
                          {customers.map((customer) => (
                            <TableRow key={customer.id}>
                              <TableCell className="font-semibold">{customer.name || "Unnamed customer"}</TableCell>
                              <TableCell>{customer.email || "-"}</TableCell>
                              <TableCell>{customer.phone || "-"}</TableCell>
                              <TableCell>{new Date(customer.created_at).toLocaleString(locale)}</TableCell>
                              <TableCell className="text-right">
                                <Button type="button" variant="destructive" size="sm" onClick={() => setCustomerToDelete(customer)}>
                                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                          {customers.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                                No customers available yet.
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payment_settings" className="min-h-0 space-y-6 pb-8">
            <Card>
              <CardHeader>
                <CardTitle>Payment Settings</CardTitle>
                <CardDescription>Bank transfer instructions shown to businesses during subscription payment flows.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveBankDetails} className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2"><Label>Bank name</Label><Input value={bankDetails.bankName} onChange={(event) => setBankDetails((current) => ({ ...current, bankName: event.target.value }))} /></div>
                  <div className="space-y-2"><Label>Account holder</Label><Input value={bankDetails.accountHolder} onChange={(event) => setBankDetails((current) => ({ ...current, accountHolder: event.target.value }))} /></div>
                  <div className="space-y-2"><Label>Account number</Label><Input value={bankDetails.accountNumber} onChange={(event) => setBankDetails((current) => ({ ...current, accountNumber: event.target.value }))} /></div>
                  <div className="space-y-2"><Label>IBAN</Label><Input value={bankDetails.iban} onChange={(event) => setBankDetails((current) => ({ ...current, iban: event.target.value }))} /></div>
                  <div className="space-y-2"><Label>SWIFT/BIC</Label><Input value={bankDetails.swiftBic} onChange={(event) => setBankDetails((current) => ({ ...current, swiftBic: event.target.value }))} /></div>
                  <div className="space-y-2"><Label>Payment reference</Label><Input value={bankDetails.paymentReference} onChange={(event) => setBankDetails((current) => ({ ...current, paymentReference: event.target.value }))} /></div>
                  <div className="space-y-2 md:col-span-2"><Label>Bank address</Label><Input value={bankDetails.bankAddress} onChange={(event) => setBankDetails((current) => ({ ...current, bankAddress: event.target.value }))} /></div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Additional instructions</Label>
                    <textarea className="min-h-28 w-full rounded-md border border-input bg-background p-3 text-sm" value={bankDetails.additionalInstructions} onChange={(event) => setBankDetails((current) => ({ ...current, additionalInstructions: event.target.value }))} />
                  </div>
                  <div className="md:col-span-2">
                    <Button type="submit" disabled={savingBankDetails}>{savingBankDetails ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save payment settings</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="website" className="min-h-0 space-y-6 pb-8">
            <Card>
              <CardHeader>
                <CardTitle>Website Settings</CardTitle>
                <CardDescription>Update public website footer copy and editable legal/content pages.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveFooterSettings} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Footer about text</Label>
                    <textarea className="min-h-28 w-full rounded-md border border-input bg-background p-3 text-sm" value={footerSettings.aboutText} onChange={(event) => setFooterSettings((current) => ({ ...current, aboutText: event.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Copyright text</Label>
                    <Input value={footerSettings.copyrightText} onChange={(event) => setFooterSettings((current) => ({ ...current, copyrightText: event.target.value }))} />
                  </div>
                  <Button type="submit" disabled={savingSettings}>{savingSettings ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />} Save website settings</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Website pages</CardTitle><CardDescription>Edit existing public content pages.</CardDescription></CardHeader>
              <CardContent>
                <div className="overflow-x-auto overscroll-contain">
                  <Table>
                    <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Slug</TableHead><TableHead>Updated</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {pages.map((page) => (
                        <TableRow key={page.slug}>
                          <TableCell className="font-semibold">{page.title}</TableCell>
                          <TableCell>/{page.slug}</TableCell>
                          <TableCell>{page.updated_at ? new Date(page.updated_at).toLocaleString(locale) : "-"}</TableCell>
                          <TableCell className="text-right"><Button type="button" variant="outline" size="sm" onClick={() => setEditingPage(page)}><Edit2 className="mr-2 h-4 w-4" /> Edit</Button></TableCell>
                        </TableRow>
                      ))}
                      {pages.length === 0 && <TableRow><TableCell colSpan={4} className="py-6 text-center text-muted-foreground">No editable pages available yet.</TableCell></TableRow>}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="announcements" className="min-h-0 space-y-6 pb-8">
            <Card>
              <CardHeader>
                <CardTitle>Global Announcements</CardTitle>
                <CardDescription>
                  Create plain-text announcements for all Business Admin accounts. Published announcements appear as a simple popup until each Business Admin acknowledges them.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateAnnouncement} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="announcement-title">Title</Label>
                    <Input
                      id="announcement-title"
                      value={announcementForm.title}
                      onChange={(event) => setAnnouncementForm((current) => ({ ...current, title: event.target.value }))}
                      maxLength={160}
                      placeholder="Important system update"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="announcement-message">Message</Label>
                    <textarea
                      id="announcement-message"
                      className="min-h-32 w-full rounded-md border border-input bg-background p-3 text-sm text-foreground"
                      value={announcementForm.message}
                      onChange={(event) => setAnnouncementForm((current) => ({ ...current, message: event.target.value }))}
                      maxLength={5000}
                      placeholder="Enter the announcement message that Business Admins should see."
                    />
                    <p className="text-xs text-muted-foreground">
                      Plain text only. No links, images, attachments, or rich text.
                    </p>
                  </div>
                  <Button type="submit" disabled={savingAnnouncement}>
                    {savingAnnouncement ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                    Create announcement
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle>Announcement History</CardTitle>
                  <CardDescription>
                    Publish, unpublish, or delete existing announcements without touching other systems.
                  </CardDescription>
                </div>
                <Button type="button" variant="outline" onClick={() => fetchAnnouncements()} disabled={announcementsLoading}>
                  {announcementsLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bell className="mr-2 h-4 w-4" />}
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto overscroll-contain">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Message</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Published</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {announcementsLoading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="py-6 text-center text-muted-foreground">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Loading announcements...
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        <>
                          {announcements.map((announcement) => {
                            const isUpdating = updatingAnnouncementId === announcement.id;
                            const isDeleting = deletingAnnouncementId === announcement.id;

                            return (
                              <TableRow key={announcement.id}>
                                <TableCell className="font-semibold">{announcement.title}</TableCell>
                                <TableCell className="max-w-md">
                                  <p className="line-clamp-3 whitespace-pre-line text-sm text-muted-foreground">{announcement.message}</p>
                                </TableCell>
                                <TableCell>
                                  <Badge variant={announcement.is_published ? "default" : "secondary"}>
                                    {announcement.is_published ? "Published" : "Unpublished"}
                                  </Badge>
                                </TableCell>
                                <TableCell>{new Date(announcement.created_at).toLocaleString(locale)}</TableCell>
                                <TableCell>{announcement.published_at ? new Date(announcement.published_at).toLocaleString(locale) : "-"}</TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleToggleAnnouncementPublished(announcement, !announcement.is_published)}
                                      disabled={isUpdating || isDeleting}
                                    >
                                      {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Power className="mr-2 h-4 w-4" />}
                                      {announcement.is_published ? "Unpublish" : "Publish"}
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="destructive"
                                      size="sm"
                                      onClick={() => handleDeleteAnnouncement(announcement)}
                                      disabled={isDeleting || isUpdating}
                                    >
                                      {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                                      Delete
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                          {announcements.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={6} className="py-6 text-center text-muted-foreground">
                                No announcements created yet.
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="min-h-0 space-y-6 pb-8">
            <Card>
              <CardHeader>
                <CardTitle>Account Security</CardTitle>
                <CardDescription>Manage Super Admin multi-factor authentication.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-xl border bg-muted/30 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-semibold">Verified MFA factors</p>
                      <p className="text-sm text-muted-foreground">{mfaFactors.length > 0 ? `${mfaFactors.length} verified factor(s) enabled.` : "No verified MFA factor is enabled yet."}</p>
                    </div>
                    <Button type="button" onClick={handleEnableMfa} disabled={mfaLoading || isEnrollingMfa}>
                      {mfaLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Key className="mr-2 h-4 w-4" />}
                      Enroll TOTP
                    </Button>
                  </div>
                </div>

                {isEnrollingMfa && (
                  <form onSubmit={handleVerifyMfaSetup} className="space-y-4 rounded-xl border border-primary/30 bg-primary/5 p-4">
                    <div>
                      <p className="font-semibold">Verify new authenticator app</p>
                      <p className="text-sm text-muted-foreground">Scan the QR code, then enter the 6-digit verification code.</p>
                    </div>
                    {mfaQrCode && <img src={mfaQrCode} alt="MFA QR code" className="h-48 w-48 rounded-lg border bg-white p-2" />}
                    {mfaSecret && <p className="break-all rounded-md bg-background p-2 font-mono text-xs">{mfaSecret}</p>}
                    <div className="space-y-2">
                      <Label>Verification code</Label>
                      <Input value={mfaVerifyCode} onChange={(event) => setMfaVerifyCode(event.target.value)} inputMode="numeric" />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" disabled={mfaLoading}>{mfaLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />} Verify</Button>
                      <Button type="button" variant="outline" onClick={() => handleCancelPendingSetup()} disabled={mfaLoading}>Cancel setup</Button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {mfaFactors.map((factor) => (
                    <div key={factor.id} className="flex flex-col gap-3 rounded-xl border p-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-semibold">{factor.friendly_name || factor.factor_type || "TOTP factor"}</p>
                        <p className="text-sm text-muted-foreground">Status: {factor.status}</p>
                      </div>
                      <Button type="button" variant="destructive" onClick={() => handleDisableMfa(factor.id)} disabled={mfaLoading}>Disable</Button>
                    </div>
                  ))}
                  {pendingFactorId && !isEnrollingMfa && (
                    <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-semibold text-amber-900">Pending MFA setup</p>
                        <p className="text-sm text-amber-800">An unfinished MFA enrollment is waiting to be cancelled or completed.</p>
                      </div>
                      <Button type="button" variant="outline" onClick={() => handleCancelPendingSetup()} disabled={mfaLoading}>Cancel pending setup</Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="backups" className="min-h-0">
            <div className="space-y-6 pb-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Automatic Backups</CardTitle>
                    <Clock className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold text-emerald-600">Active</div>
                    <p className="text-xs text-muted-foreground">Daily at 03:00 UTC</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Last Successful</CardTitle>
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const lastSuccessful = backups.find(b => b.status === "completed");
                      return (
                        <>
                          <div className="text-lg font-bold">{lastSuccessful ? new Date(lastSuccessful.completed_at || lastSuccessful.created_at).toLocaleString() : "None"}</div>
                          {lastSuccessful && (
                            <p className="text-xs text-muted-foreground">{(lastSuccessful.package_size_bytes / 1024 / 1024).toFixed(2)} MB</p>
                          )}
                        </>
                      );
                    })()}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Last Failed</CardTitle>
                    <XCircle className="h-4 w-4 text-destructive" />
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const lastFailed = backups.find(b => b.status === "failed");
                      return (
                        <div className="text-lg font-bold">{lastFailed ? new Date(lastFailed.created_at).toLocaleString() : "None"}</div>
                      );
                    })()}
                  </CardContent>
                </Card>
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-primary">Manual Backup</CardTitle>
                    <Database className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <Button onClick={handleRunBackup} disabled={runningBackup} className="w-full gap-2">
                      {runningBackup ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />}
                      {runningBackup ? "Backing up..." : "Backup Now"}
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Backup History</CardTitle>
                  <CardDescription>
                    View, download, and manage system backups.
                    {backupPolling && (
                      <span className="ml-2 inline-flex items-center gap-1 text-primary">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Auto-checking status every 4 seconds
                      </span>
                    )}
                    {!backupPolling && lastBackupPollAt && (
                      <span className="ml-2 text-muted-foreground">
                        Last checked {new Date(lastBackupPollAt).toLocaleTimeString()}
                      </span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date / Time</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Package Size</TableHead>
                        <TableHead>Records</TableHead>
                        <TableHead>Storage Files</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {backups.map((backup) => (
                        <TableRow key={backup.id}>
                          <TableCell className="font-semibold">
                            {new Date(backup.created_at).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Badge variant={getBackupStatusBadgeVariant(backup.status)}>
                              {String(backup.status || "unknown").toUpperCase()}
                            </Badge>
                            {(backup.status === "failed" || backup.status === "cancelled" || backup.status === "abandoned") && backup.error_message && (
                               <p className="text-xs text-destructive mt-1 max-w-[200px] truncate" title={backup.error_message}>{backup.error_message}</p>
                            )}
                          </TableCell>
                          <TableCell>
                            {backup.package_size_bytes ? `${(backup.package_size_bytes / 1024 / 1024).toFixed(2)} MB` : "-"}
                          </TableCell>
                          <TableCell>
                            {backup.manifest?.row_counts?.total_rows?.toLocaleString() || "-"}
                          </TableCell>
                          <TableCell>
                            {backup.manifest?.object_counts?.total_objects?.toLocaleString() || "-"}
                          </TableCell>
                          <TableCell className="text-right flex items-center justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setViewingBackup(backup)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            {backup.status === "completed" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDownloadBackup(backup.id)}
                                disabled={downloadingBackupId === backup.id}
                                aria-label="Download backup package"
                              >
                                {downloadingBackupId === backup.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                              </Button>
                            )}
                            {backup.status === "running" && (
                              <Button variant="outline" size="sm" onClick={() => handleCancelBackup(backup.id)} disabled={cancellingBackupId === backup.id}>
                                {cancellingBackupId === backup.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Square className="h-4 w-4" />}
                              </Button>
                            )}
                            {["completed", "failed", "cancelled", "abandoned"].includes(backup.status) && (
                              <Button 
                                variant="destructive" 
                                size="sm" 
                                onClick={() => handleDeleteBackup(backup.id)}
                                disabled={deletingBackupId === backup.id}
                              >
                                {deletingBackupId === backup.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                      {backups.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                            No backups found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5 text-primary" /> Historical Restore Points
                  </CardTitle>
                  <CardDescription>
                    Select a verified backup date/time and review which project components are actually recoverable from the available package. This is inventory only; restore writes remain disabled.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
                    <div className="space-y-2">
                      <Label htmlFor="restore-point-time">Restore date/time</Label>
                      <Input
                        id="restore-point-time"
                        type="datetime-local"
                        value={restorePointSelectedAt}
                        onChange={(event) => setRestorePointSelectedAt(event.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        A timestamp is available only when it matches a completed backup package time. A timestamp alone cannot reconstruct historical state.
                      </p>
                    </div>
                    <Button type="button" variant="outline" onClick={() => handleCheckRestorePointTime(restorePointSelectedAt)} disabled={checkingRestorePoint}>
                      {checkingRestorePoint ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <History className="mr-2 h-4 w-4" />}
                      Check time
                    </Button>
                  </div>

                  <div className="rounded-xl border bg-muted/30 p-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-semibold text-foreground">Historical availability</p>
                        <p className="text-sm text-muted-foreground">
                          {restorePointInventory?.selected_timestamp_status === "available"
                            ? "A completed backup package exists for the selected time."
                            : restorePointInventory?.selected_timestamp_status === "unavailable"
                              ? "No completed backup package or verified provider PITR exists for the selected time."
                              : "No historical timestamp selected yet."}
                        </p>
                      </div>
                      <Badge variant={getRestorePointStatusBadgeVariant(restorePointInventory?.selected_timestamp_status || "not_selected")}>
                        {String(restorePointInventory?.selected_timestamp_status || "NOT SELECTED").replace("_", " ").toUpperCase()}
                      </Badge>
                    </div>
                    <div className="mt-3 grid gap-2 md:grid-cols-3">
                      <div className="rounded-lg bg-background p-3">
                        <p className="text-xs text-muted-foreground">Provider PITR</p>
                        <p className="text-sm font-semibold">{restorePointInventory?.provider_pitr?.verified ? "Verified" : "Not verified"}</p>
                      </div>
                      <div className="rounded-lg bg-background p-3">
                        <p className="text-xs text-muted-foreground">Restore writes</p>
                        <p className="text-sm font-semibold text-destructive">{restorePointInventory?.restore_writes_supported ? "Supported" : "Blocked"}</p>
                      </div>
                      <div className="rounded-lg bg-background p-3">
                        <p className="text-xs text-muted-foreground">Full project recovery</p>
                        <p className="text-sm font-semibold text-destructive">{restorePointInventory?.full_project_recovery_supported ? "Supported" : "Not complete"}</p>
                      </div>
                    </div>
                  </div>

                  {restorePointInventory?.restore_points?.length > 0 ? (
                    <div className="space-y-3">
                      {restorePointInventory.restore_points.slice(0, 5).map((point: any) => (
                        <div key={point.backup_id} className="rounded-xl border bg-background p-4">
                          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold text-foreground">{new Date(point.created_at).toLocaleString(locale)}</p>
                                <Badge variant={point.supported_package_complete ? "default" : "destructive"}>
                                  {point.supported_package_complete ? "SUPPORTED PACKAGE COMPLETE" : "PACKAGE INCOMPLETE"}
                                </Badge>
                                <Badge variant={point.full_project_recovery_complete ? "default" : "destructive"}>
                                  {point.full_project_recovery_complete ? "FULL PROJECT READY" : "FULL PROJECT BLOCKED"}
                                </Badge>
                              </div>
                              <p className="mt-1 font-mono text-xs text-muted-foreground">Backup ID: {point.backup_id}</p>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleCheckRestorePointTime(getDateTimeLocalValue(point.completed_at || point.created_at))}
                            >
                              Select time
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => handleValidateStoredRestorePoint(point.backup_id)}
                              disabled={validatingStoredBackupId === point.backup_id}
                            >
                              {validatingStoredBackupId === point.backup_id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                              Validate stored package
                            </Button>
                          </div>

                          <div className="mt-4 grid gap-3 md:grid-cols-3">
                            <div className="rounded-lg bg-muted/40 p-3">
                              <p className="text-xs text-muted-foreground">Records in manifest</p>
                              <p className="font-mono text-sm font-semibold">{Number(point.total_records || 0).toLocaleString()}</p>
                            </div>
                            <div className="rounded-lg bg-muted/40 p-3">
                              <p className="text-xs text-muted-foreground">Storage files</p>
                              <p className="font-mono text-sm font-semibold">{Number(point.total_storage_files || 0).toLocaleString()}</p>
                            </div>
                            <div className="rounded-lg bg-muted/40 p-3">
                              <p className="text-xs text-muted-foreground">Package size</p>
                              <p className="font-mono text-sm font-semibold">{point.package_size_bytes ? formatBackupUploadSize(Number(point.package_size_bytes)) : "-"}</p>
                            </div>
                          </div>

                          <div className="mt-4 grid gap-2 md:grid-cols-2">
                            {point.components?.map((component: any) => (
                              <div key={component.key} className="rounded-lg border bg-muted/20 p-3">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-sm font-semibold">{component.label}</p>
                                  <Badge variant={getRestorePointStatusBadgeVariant(component.status)}>
                                    {String(component.status).replace("_", " ").toUpperCase()}
                                  </Badge>
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">{component.details}</p>
                              </div>
                            ))}
                          </div>

                          {point.blockers?.length > 0 && (
                            <div className="mt-4 rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                              <p className="mb-2 text-sm font-semibold text-destructive">Restore-point blockers</p>
                              <ul className="list-disc space-y-1 pl-5 text-sm text-destructive">
                                {point.blockers.map((blocker: string) => <li key={blocker}>{blocker}</li>)}
                              </ul>
                            </div>
                          )}

                          {storedPackageValidationReports[point.backup_id] && (
                            <div className="mt-4 rounded-xl border bg-muted/20 p-4">
                              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                <div>
                                  <p className="font-semibold text-foreground">Stored archive byte verification</p>
                                  <p className="text-xs text-muted-foreground">
                                    Checked {new Date(storedPackageValidationReports[point.backup_id].generated_at).toLocaleString(locale)}. This validates the supported package only, not full-project recoverability.
                                  </p>
                                </div>
                                <Badge variant={getRestorePointStatusBadgeVariant(storedPackageValidationReports[point.backup_id].status)}>
                                  {String(storedPackageValidationReports[point.backup_id].status).replace("_", " ")}
                                </Badge>
                              </div>

                              <div className="mt-3 grid gap-3 md:grid-cols-4">
                                <div className="rounded-lg bg-background p-3">
                                  <p className="text-xs text-muted-foreground">Archive bytes</p>
                                  <p className="text-sm font-semibold">{storedPackageValidationReports[point.backup_id].archive_retrieved ? "Retrieved" : "Not verified"}</p>
                                </div>
                                <div className="rounded-lg bg-background p-3">
                                  <p className="text-xs text-muted-foreground">Checksum</p>
                                  <p className="text-sm font-semibold">{storedPackageValidationReports[point.backup_id].package_sha256_verified ? "Verified" : "Not verified"}</p>
                                </div>
                                <div className="rounded-lg bg-background p-3">
                                  <p className="text-xs text-muted-foreground">Confirmed size</p>
                                  <p className="font-mono text-sm font-semibold">{storedPackageValidationReports[point.backup_id].package_size_bytes_retrieved ? formatBackupUploadSize(Number(storedPackageValidationReports[point.backup_id].package_size_bytes_retrieved)) : "-"}</p>
                                </div>
                                <div className="rounded-lg bg-background p-3">
                                  <p className="text-xs text-muted-foreground">Version</p>
                                  <p className="font-mono text-sm font-semibold">{storedPackageValidationReports[point.backup_id].package_version || "-"}</p>
                                </div>
                              </div>

                              {storedPackageValidationReports[point.backup_id].errors?.length > 0 && (
                                <div className="mt-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                                  <p className="mb-2 text-sm font-semibold text-destructive">Validation blockers</p>
                                  <ul className="list-disc space-y-1 pl-5 text-sm text-destructive">
                                    {storedPackageValidationReports[point.backup_id].errors.map((error: string) => <li key={error}>{error}</li>)}
                                  </ul>
                                </div>
                              )}

                              <div className="mt-3 grid gap-2 md:grid-cols-2">
                                {storedPackageValidationReports[point.backup_id].checks?.map((check: any) => (
                                  <div key={`${check.name}-${check.details}`} className="rounded-lg border bg-background p-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-sm font-semibold">{check.name}</p>
                                      <Badge variant={check.status === "passed" ? "default" : check.status === "warning" || check.status === "not_verified" ? "secondary" : "destructive"}>
                                        {String(check.status).replace("_", " ")}
                                      </Badge>
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">{check.details}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                      No completed backup restore points are available in the current inventory.
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Upload & Validate Backup</CardTitle>
                  <CardDescription>Validate a previously downloaded Royalty Stamp .tar.gz package before any future restore. This does not modify production data.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col gap-3 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-primary/10 p-2 text-primary">
                        <UploadCloud className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">Validate backup package</p>
                        <p className="text-sm text-muted-foreground">Checks version, manifest, required exports, safe paths, and SHA-256 checksums. Restore remains disabled.</p>
                      </div>
                    </div>
                    <Label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90">
                      {validatingBackup ? (
                        <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Validating...</span>
                      ) : (
                        <span className="flex items-center gap-2"><UploadCloud className="h-4 w-4" /> Upload Backup</span>
                      )}
                      <Input
                        type="file"
                        accept=".tar.gz,application/gzip,application/x-gzip"
                        className="hidden"
                        disabled={validatingBackup}
                        onChange={handleValidateBackupUpload}
                      />
                    </Label>
                  </div>

                  {backupValidationReport && (
                    <div className={`rounded-xl border p-4 ${backupValidationReport.valid ? "border-emerald-200 bg-emerald-50" : "border-destructive/30 bg-destructive/5"}`}>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            {backupValidationReport.valid ? <ShieldCheck className="h-5 w-5 text-emerald-600" /> : <ShieldAlert className="h-5 w-5 text-destructive" />}
                            <h3 className="font-heading text-lg font-semibold">{backupValidationReport.valid ? "Validated — Ready for Preflight" : "Backup rejected"}</h3>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{backupValidationReport.file_name}</p>
                        </div>
                        <Badge variant={backupValidationReport.valid ? "default" : "destructive"}>
                          {backupValidationReport.valid ? "Ready for Preflight" : "Blocked"}
                        </Badge>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                        <div className="rounded-lg bg-background/70 p-3">
                          <p className="text-xs text-muted-foreground">Version</p>
                          <p className="font-mono text-sm font-semibold">{backupValidationReport.backup_version || "-"}</p>
                        </div>
                        <div className="rounded-lg bg-background/70 p-3">
                          <p className="text-xs text-muted-foreground">Records</p>
                          <p className="font-mono text-sm font-semibold">{Number(backupValidationReport.total_records || 0).toLocaleString()}</p>
                        </div>
                        <div className="rounded-lg bg-background/70 p-3">
                          <p className="text-xs text-muted-foreground">Files</p>
                          <p className="font-mono text-sm font-semibold">{Number(backupValidationReport.total_files || 0).toLocaleString()}</p>
                        </div>
                        <div className="rounded-lg bg-background/70 p-3">
                          <p className="text-xs text-muted-foreground">Package</p>
                          <p className="font-mono text-sm font-semibold">{(Number(backupValidationReport.file_size_bytes || 0) / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>

                      {backupValidationReport.errors?.length > 0 && (
                        <div className="mt-4 rounded-lg border border-destructive/20 bg-background/70 p-3">
                          <p className="mb-2 text-sm font-semibold text-destructive">Validation errors</p>
                          <ul className="list-disc space-y-1 pl-5 text-sm text-destructive">
                            {backupValidationReport.errors.map((error: string) => <li key={error}>{error}</li>)}
                          </ul>
                        </div>
                      )}

                      <div className="mt-4 space-y-2">
                        <p className="text-sm font-semibold text-foreground">Validation checks</p>
                        <div className="grid gap-2 md:grid-cols-2">
                          {backupValidationReport.checks?.map((check: any) => (
                            <div key={`${check.name}-${check.details}`} className="rounded-lg border bg-background/70 p-3">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-semibold">{check.name}</p>
                                <Badge variant={check.status === "passed" ? "default" : check.status === "warning" ? "secondary" : "destructive"}>{check.status}</Badge>
                              </div>
                              <p className="mt-1 text-xs text-muted-foreground">{check.details}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-destructive/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <AlertTriangle className="h-5 w-5" /> Disaster Recovery Center
                  </CardTitle>
                  <CardDescription>
                    Explicit destination identification is required for dry-run context. Restore writes remain disabled until the server has a separately authorized destination Supabase connection and can verify the actual connected project.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  
                  {/* Destination Identification */}
                  <div className="rounded-xl border bg-background p-4 space-y-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <h3 className="font-semibold text-foreground">Schema Recovery Review</h3>
                        <p className="text-sm text-muted-foreground">
                          Read-only evidence review for schema inventory, dependency planning, consistency limits, and recovery blockers. This does not validate stored package bytes or authorize restore writes.
                        </p>
                      </div>
                      <Button type="button" variant="outline" onClick={handleRefreshSchemaRecoveryReview} disabled={loadingSchemaRecoveryReview}>
                        {loadingSchemaRecoveryReview ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldAlert className="mr-2 h-4 w-4" />}
                        Refresh review
                      </Button>
                      <Button type="button" variant="outline" onClick={handleExportRecoveryReadinessReport} disabled={exportingRecoveryReadinessReport}>
                        {exportingRecoveryReadinessReport ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                        Export Recovery Readiness Report
                      </Button>
                    </div>

                    {schemaRecoveryReviewError && (
                      <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
                        {schemaRecoveryReviewError}
                      </div>
                    )}

                    {schemaRecoveryReview ? (
                      <div className="space-y-4">
                        <div className="grid gap-3 md:grid-cols-4">
                          <div className="rounded-lg border bg-muted/30 p-3">
                            <p className="text-xs text-muted-foreground">Overall readiness</p>
                            <Badge variant={getReviewStatusBadgeVariant(schemaRecoveryReview.recovery_status?.full_project_recovery)}>
                              {getReviewStatusLabel(schemaRecoveryReview.recovery_status?.full_project_recovery)}
                            </Badge>
                            <p className="mt-2 text-xs text-muted-foreground">Full-project recovery is not claimed without verified evidence.</p>
                          </div>
                          <div className="rounded-lg border bg-muted/30 p-3">
                            <p className="text-xs text-muted-foreground">Schema inventory</p>
                            <Badge variant={getReviewStatusBadgeVariant(schemaRecoveryReview.schema_inventory?.repository_inventory_available ? "repository_evidence_only" : "missing")}>
                              {schemaRecoveryReview.schema_inventory?.repository_inventory_available ? "Repository evidence only" : "Missing"}
                            </Badge>
                            <p className="mt-2 font-mono text-xs text-muted-foreground">{Number(schemaRecoveryReview.schema_inventory?.migration_file_count || 0).toLocaleString()} migration file(s)</p>
                          </div>
                          <div className="rounded-lg border bg-muted/30 p-3">
                            <p className="text-xs text-muted-foreground">Dependency planner</p>
                            <Badge variant={getReviewStatusBadgeVariant(schemaRecoveryReview.dependency_plan?.readiness === "blocked" ? "blocked" : "repository_evidence_only")}>
                              {String(schemaRecoveryReview.dependency_plan?.readiness || "inventory_only").replace(/_/g, " ")}
                            </Badge>
                            <p className="mt-2 text-xs text-muted-foreground">{Number(schemaRecoveryReview.dependency_plan?.unresolved_dependency_count || 0)} unresolved · {Number(schemaRecoveryReview.dependency_plan?.cycle_count || 0)} cycle(s)</p>
                          </div>
                          <div className="rounded-lg border bg-muted/30 p-3">
                            <p className="text-xs text-muted-foreground">Restore writes</p>
                            <Badge variant="destructive">Blocked</Badge>
                            <p className="mt-2 text-xs text-muted-foreground">Restore writes remain blocked by design.</p>
                          </div>
                        </div>

                        <div className="rounded-xl border bg-muted/20 p-4">
                          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div>
                              <p className="font-semibold text-foreground">Stored package verification evidence</p>
                              <p className="text-sm text-muted-foreground">
                                Recorded evidence only. This review never downloads or revalidates stored archives automatically.
                              </p>
                            </div>
                            <Badge variant={getReviewStatusBadgeVariant(schemaRecoveryReview.backup_evidence?.stored_package_verification_status === "verified" ? "verified" : "unverified")}>
                              {getReviewStatusLabel(schemaRecoveryReview.backup_evidence?.stored_package_verification_status || "not_verified")}
                            </Badge>
                          </div>
                          <div className="mt-3 grid gap-3 md:grid-cols-4">
                            <div className="rounded-lg bg-background p-3">
                              <p className="text-xs text-muted-foreground">Evidence available</p>
                              <p className="text-sm font-semibold">{schemaRecoveryReview.backup_evidence?.latest_stored_package_verification?.evidence_available ? "Yes" : "No"}</p>
                            </div>
                            <div className="rounded-lg bg-background p-3">
                              <p className="text-xs text-muted-foreground">Verified at</p>
                              <p className="text-xs font-semibold">
                                {schemaRecoveryReview.backup_evidence?.latest_stored_package_verification?.verification_completed_at
                                  ? new Date(schemaRecoveryReview.backup_evidence.latest_stored_package_verification.verification_completed_at).toLocaleString(locale)
                                  : "Not verified"}
                              </p>
                            </div>
                            <div className="rounded-lg bg-background p-3">
                              <p className="text-xs text-muted-foreground">Validator</p>
                              <p className="break-words font-mono text-xs font-semibold">{schemaRecoveryReview.backup_evidence?.latest_stored_package_verification?.validator_version || "-"}</p>
                            </div>
                            <div className="rounded-lg bg-background p-3">
                              <p className="text-xs text-muted-foreground">Persistence</p>
                              <p className="text-sm font-semibold">{String(schemaRecoveryReview.backup_evidence?.latest_stored_package_verification?.persistence_status || "blocked").replace(/_/g, " ")}</p>
                            </div>
                          </div>
                          <p className="mt-3 rounded-lg border bg-background p-3 text-xs text-muted-foreground">
                            Package integrity evidence is separate from historical consistency, schema recovery, Auth recovery, Storage recovery, and full-project recoverability.
                          </p>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-2">
                          <div className="rounded-xl border bg-muted/20 p-4">
                            <p className="font-semibold text-foreground">Schema inventory coverage</p>
                            <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                              {schemaRecoveryReview.schema_inventory?.categories?.map((category: any) => (
                                <div key={category.key} className="rounded-lg border bg-background p-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-sm font-semibold">{category.label}</p>
                                    <Badge variant={getReviewStatusBadgeVariant(category.status)}>
                                      {getReviewStatusLabel(category.status)}
                                    </Badge>
                                  </div>
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    Captured by backup: {category.captured_by_backup_system ? "yes" : "no"} · Procedure: {String(category.recovery_procedure_status || "not implemented").replace(/_/g, " ")}
                                  </p>
                                  {category.blockers?.[0] && <p className="mt-2 text-xs text-destructive">{category.blockers[0]}</p>}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="rounded-xl border bg-muted/20 p-4">
                            <p className="font-semibold text-foreground">Planner blockers and dependency evidence</p>
                            <div className="mt-3 grid gap-3 md:grid-cols-3">
                              <div className="rounded-lg bg-background p-3">
                                <p className="text-xs text-muted-foreground">Explicit</p>
                                <p className="font-mono text-lg font-semibold">{Number(schemaRecoveryReview.dependency_plan?.dependency_counts?.explicit || 0).toLocaleString()}</p>
                              </div>
                              <div className="rounded-lg bg-background p-3">
                                <p className="text-xs text-muted-foreground">Inferred</p>
                                <p className="font-mono text-lg font-semibold">{Number(schemaRecoveryReview.dependency_plan?.dependency_counts?.inferred || 0).toLocaleString()}</p>
                              </div>
                              <div className="rounded-lg bg-background p-3">
                                <p className="text-xs text-muted-foreground">Unknown</p>
                                <p className="font-mono text-lg font-semibold">{Number(schemaRecoveryReview.dependency_plan?.dependency_counts?.unknown || 0).toLocaleString()}</p>
                              </div>
                            </div>
                            <div className="mt-3 grid gap-3 md:grid-cols-2">
                              <div className="rounded-lg bg-background p-3">
                                <p className="text-xs text-muted-foreground">Missing definitions</p>
                                <p className="font-mono text-sm font-semibold">{Number(schemaRecoveryReview.dependency_plan?.missing_definition_count || 0).toLocaleString()}</p>
                              </div>
                              <div className="rounded-lg bg-background p-3">
                                <p className="text-xs text-muted-foreground">Unsupported object types</p>
                                <p className="font-mono text-sm font-semibold">{Number(schemaRecoveryReview.dependency_plan?.unsupported_object_count || 0).toLocaleString()}</p>
                              </div>
                            </div>
                            {schemaRecoveryReview.dependency_plan?.cycles?.length > 0 && (
                              <div className="mt-3 rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                                <p className="text-sm font-semibold text-destructive">Detected dependency cycles</p>
                                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-destructive">
                                  {schemaRecoveryReview.dependency_plan.cycles.slice(0, 5).map((cycle: any, index: number) => (
                                    <li key={`${cycle.node_ids?.join("-")}-${index}`}>{cycle.node_ids?.join(" → ")}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {schemaRecoveryReview.dependency_plan?.missing_definitions?.length > 0 && (
                              <div className="mt-3 rounded-lg border bg-background p-3">
                                <p className="text-sm font-semibold text-foreground">Missing definitions</p>
                                <p className="mt-1 break-words font-mono text-xs text-muted-foreground">
                                  {schemaRecoveryReview.dependency_plan.missing_definitions.slice(0, 8).join(", ")}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
                          {[
                            ["Database consistency", schemaRecoveryReview.recovery_status?.database_consistency],
                            ["Storage recovery", schemaRecoveryReview.recovery_status?.storage_recovery],
                            ["Auth recovery", schemaRecoveryReview.recovery_status?.auth_recovery],
                            ["DB-to-Storage validation", schemaRecoveryReview.recovery_status?.database_to_storage_validation],
                            ["Full-project recovery", schemaRecoveryReview.recovery_status?.full_project_recovery],
                          ].map(([label, status]) => (
                            <div key={label} className="rounded-lg border bg-muted/20 p-3">
                              <p className="text-xs text-muted-foreground">{label}</p>
                              <Badge className="mt-2" variant={getReviewStatusBadgeVariant(String(status))}>
                                {getReviewStatusLabel(String(status))}
                              </Badge>
                            </div>
                          ))}
                        </div>

                        {schemaRecoveryReview.findings?.length > 0 && (
                          <div className="rounded-xl border bg-muted/20 p-4">
                            <p className="font-semibold text-foreground">Evidence sources and major findings</p>
                            <div className="mt-3 grid gap-2 md:grid-cols-2">
                              {schemaRecoveryReview.findings.map((finding: any) => (
                                <div key={finding.key} className="rounded-lg border bg-background p-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="text-sm font-semibold">{finding.label}</p>
                                    <Badge variant={getReviewStatusBadgeVariant(finding.status)}>
                                      {getReviewStatusLabel(finding.status)}
                                    </Badge>
                                  </div>
                                  <p className="mt-1 text-xs text-muted-foreground">{finding.details}</p>
                                  <p className="mt-2 text-[11px] font-medium text-muted-foreground">Source: {finding.evidence_source}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {schemaRecoveryReview.blockers?.length > 0 && (
                          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                            <p className="mb-2 text-sm font-semibold text-destructive">Recovery blockers</p>
                            {schemaRecoveryReview.dependency_plan?.classified_blockers?.length > 0 ? (
                              <div className="max-h-80 space-y-2 overflow-y-auto">
                                {schemaRecoveryReview.dependency_plan.classified_blockers.slice(0, 25).map((blocker: any) => (
                                  <div key={blocker.id} className="rounded-lg border bg-background p-3 text-sm">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <p className="font-semibold text-foreground">{blocker.object_name}</p>
                                      <div className="flex flex-wrap gap-1">
                                        <Badge variant={getReviewStatusBadgeVariant(blocker.severity === "critical" || blocker.severity === "high" ? "blocked" : "unverified")}>
                                          {String(blocker.severity || "unknown").toUpperCase()}
                                        </Badge>
                                        <Badge variant="secondary">{String(blocker.classification || "unknown").replace(/_/g, " ")}</Badge>
                                      </div>
                                    </div>
                                    <p className="mt-1 text-xs text-muted-foreground">{blocker.reason}</p>
                                    <p className="mt-2 text-[11px] text-muted-foreground">
                                      Category: {blocker.object_category} · Source: {blocker.evidence_source}
                                    </p>
                                    <p className="mt-1 text-[11px] text-muted-foreground">
                                      Next action: {blocker.recommended_next_action}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <ul className="max-h-72 list-disc space-y-1 overflow-y-auto pl-5 text-sm text-destructive">
                                {schemaRecoveryReview.blockers.slice(0, 25).map((blocker: string) => <li key={blocker}>{blocker}</li>)}
                              </ul>
                            )}
                          </div>
                        )}

                        <div className="rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
                          Stored package verification is not started automatically from this review. Use the existing per-restore-point validation action when a Superadmin intentionally wants to retrieve and verify stored archive bytes.
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                        Schema recovery review evidence has not loaded yet. Refresh the review to fetch the read-only report.
                      </div>
                    )}
                  </div>

                  {/* Destination Identification */}
                  <div className="rounded-xl border bg-background p-4 space-y-4">
                  </div>

                  {/* Dry Run & Restore */}
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border bg-background p-4">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                          <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">2. Preflight Dry Run</p>
                          <p className="mt-1 text-sm text-muted-foreground">Validate archive integrity, dependencies, and package conflicts without restore writes. Destination-specific checks remain not verified unless a separately authorized destination exists.</p>
                          <Label className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-muted">
                            {restoringBackup === "dry_run" ? (
                              <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Checking...</span>
                            ) : (
                              <span className="flex items-center gap-2"><UploadCloud className="h-4 w-4" /> Upload for Dry Run</span>
                            )}
                            <Input
                              type="file"
                              accept=".tar.gz,application/gzip,application/x-gzip"
                              className="hidden"
                              disabled={Boolean(restoringBackup)}
                              onChange={(event) => handleRestoreBackupUpload(event, "dry_run")}
                            />
                          </Label>
                          {dryRunUploadInfo && (
                            <p className="mt-2 text-xs text-muted-foreground">
                              Selected: <span className="font-medium text-foreground">{dryRunUploadInfo.name}</span> · {formatBackupUploadSize(dryRunUploadInfo.sizeBytes)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-destructive/10 p-2 text-destructive">
                          <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div className="flex-1 space-y-3">
                          <div>
                            <p className="font-semibold text-destructive">3. Restore Writes Disabled</p>
                            <p className="mt-1 text-sm text-muted-foreground">A real restore requires a separately authorized destination connection verified server-side. This project currently supports dry-run preflight only.</p>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="restore-confirmation">Type RESTORE ROYALTY STAMP BACKUP</Label>
                            <Input
                              id="restore-confirmation"
                              value={restoreConfirmation}
                              onChange={(event) => setRestoreConfirmation(event.target.value)}
                              placeholder="RESTORE ROYALTY STAMP BACKUP"
                              disabled={Boolean(restoringBackup) || !restoreDestinationConfirmed}
                            />
                          </div>
                          <Label className={`inline-flex h-10 cursor-not-allowed items-center justify-center rounded-md bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground opacity-50 shadow transition-colors`}>
                            {restoringBackup === "restore" ? (
                              <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Restoring...</span>
                            ) : (
                              <span className="flex items-center gap-2"><UploadCloud className="h-4 w-4" /> Restore Upload Disabled</span>
                            )}
                            <Input
                              type="file"
                              accept=".tar.gz,application/gzip,application/x-gzip"
                              className="hidden"
                              disabled
                              onChange={(event) => handleRestoreBackupUpload(event, "restore")}
                            />
                          </Label>
                          <p className="rounded-lg border border-destructive/20 bg-background p-3 text-xs text-destructive">
                            Restore writes are fail-closed. A typed label, project reference, checkbox, or confirmation phrase cannot authorize writes without an independently verified destination connection on the server.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {restoreReport && (
                    <div className={`rounded-xl border p-4 ${restoreReport.valid && (!restoreReport.preflight || restoreReport.preflight.destructive_write_blockers.length === 0) ? "border-emerald-200 bg-emerald-50" : "border-destructive/30 bg-destructive/5"}`}>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            {restoreReport.valid ? <ShieldCheck className="h-5 w-5 text-emerald-600" /> : <ShieldAlert className="h-5 w-5 text-destructive" />}
                            <h3 className="font-heading text-lg font-semibold">{!restoreReport.valid ? "Restore blocked" : restoreReport.preflight?.destructive_write_blockers?.length > 0 ? "Preflight Blocked" : restoreReport.restore_mode === "dry_run" ? "Preflight Complete — Writes Not Authorized" : "Restore Report"}</h3>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">Job ID: {restoreReport.restore_job_id}</p>
                          {restoreReport.safety_backup_job_id && (
                            <p className="mt-1 text-sm text-muted-foreground">Safety backup: {restoreReport.safety_backup_job_id}</p>
                          )}
                        </div>
                        <Badge variant={!restoreReport.valid || (restoreReport.preflight?.destructive_write_blockers && restoreReport.preflight.destructive_write_blockers.length > 0) ? "destructive" : "default"}>{restoreReport.restore_mode}</Badge>
                      </div>

                      {restoreReport.preflight && (
                        <div className="mt-6 space-y-4">
                           <h4 className="font-semibold">Preflight Checks</h4>
                           <div className="grid gap-2 md:grid-cols-2">
                             {restoreReport.preflight.checks?.map((check: any) => (
                               <div key={`${check.name}-${check.details}`} className={`rounded-lg border p-3 ${check.status === 'passed' ? 'bg-emerald-500/5 border-emerald-500/20' : check.status === 'blocked' ? 'bg-destructive/5 border-destructive/20' : check.status === 'warning' ? 'bg-amber-500/5 border-amber-500/20' : 'bg-muted/50 border-muted'}`}>
                                 <div className="flex items-center justify-between gap-2">
                                   <p className="text-sm font-semibold">{check.name}</p>
                                   <Badge variant={check.status === "passed" ? "default" : check.status === "warning" ? "secondary" : check.status === "blocked" ? "destructive" : "outline"} className={check.status === "passed" ? "bg-emerald-500 hover:bg-emerald-600 text-white" : ""}>{check.status.replace("_", " ").toUpperCase()}</Badge>
                                 </div>
                                 <p className="mt-1 text-xs text-muted-foreground">{check.details}</p>
                               </div>
                             ))}
                           </div>

                           {restoreReport.preflight.destructive_write_blockers?.length > 0 && (
                             <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3">
                               <p className="mb-2 text-sm font-semibold text-destructive">Blocking Errors</p>
                               <ul className="list-disc space-y-1 pl-5 text-sm text-destructive">
                                 {restoreReport.preflight.destructive_write_blockers.map((error: string) => <li key={error}>{error}</li>)}
                               </ul>
                             </div>
                           )}

                           {restoreReport.preflight.warnings?.length > 0 && (
                             <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3">
                               <p className="mb-2 text-sm font-semibold text-amber-700">Warnings</p>
                               <ul className="list-disc space-y-1 pl-5 text-sm text-amber-700">
                                 {restoreReport.preflight.warnings.map((warning: string) => <li key={warning}>{warning}</li>)}
                               </ul>
                             </div>
                           )}
                           
                           {(restoreReport.preflight.table_analysis?.length > 0 || restoreReport.preflight.storage_inventory?.length > 0) && (
                              <div className="grid gap-4 lg:grid-cols-2 pt-2">
                                {restoreReport.preflight.table_analysis?.length > 0 && (
                                  <div>
                                    <p className="mb-2 text-sm font-semibold text-foreground">Table Analysis</p>
                                    <div className="max-h-56 overflow-y-auto rounded-lg border bg-background/70">
                                      {restoreReport.preflight.table_analysis.map((table: any) => (
                                        <div key={table.table} className="flex flex-col border-b px-3 py-2 text-sm last:border-b-0">
                                          <div className="flex items-center justify-between">
                                            <span className="truncate font-medium">{table.table}</span>
                                            <span className="font-mono text-muted-foreground">{table.records_seen.toLocaleString()} records</span>
                                          </div>
                                          {(table.duplicate_primary_keys?.length > 0 || table.missing_reference_count > 0) && (
                                             <div className="mt-1 text-xs text-destructive">
                                               {table.duplicate_primary_keys?.length > 0 && <span>{table.duplicate_primary_keys.length} duplicates. </span>}
                                               {table.missing_reference_count > 0 && <span>{table.missing_reference_count} missing refs.</span>}
                                             </div>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {restoreReport.preflight.storage_inventory?.length > 0 && (
                                  <div>
                                    <p className="mb-2 text-sm font-semibold text-foreground">Storage Inventory</p>
                                    <div className="max-h-56 overflow-y-auto rounded-lg border bg-background/70">
                                      {restoreReport.preflight.storage_inventory.map((bucket: any) => (
                                        <div key={bucket.bucket} className="flex flex-col border-b px-3 py-2 text-sm last:border-b-0">
                                          <div className="flex items-center justify-between">
                                            <span className="truncate font-medium">{bucket.bucket}</span>
                                            <span className="font-mono text-muted-foreground">{bucket.files_seen.toLocaleString()} files</span>
                                          </div>
                                          {bucket.missing_files_in_archive > 0 && (
                                             <p className="mt-1 text-xs text-destructive">{bucket.missing_files_in_archive} missing from archive</p>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                           )}
                        </div>
                      )}

                      {!restoreReport.preflight && (
                         <>
                           <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                             <div className="rounded-lg bg-background/70 p-3">
                               <p className="text-xs text-muted-foreground">Records restored</p>
                               <p className="font-mono text-sm font-semibold">{Number(restoreReport.restored_records || 0).toLocaleString()}</p>
                             </div>
                             <div className="rounded-lg bg-background/70 p-3">
                               <p className="text-xs text-muted-foreground">Files restored</p>
                               <p className="font-mono text-sm font-semibold">{Number(restoreReport.restored_files || 0).toLocaleString()}</p>
                             </div>
                             <div className="rounded-lg bg-background/70 p-3">
                               <p className="text-xs text-muted-foreground">Tables checked</p>
                               <p className="font-mono text-sm font-semibold">{Number(restoreReport.table_results?.length || 0).toLocaleString()}</p>
                             </div>
                             <div className="rounded-lg bg-background/70 p-3">
                               <p className="text-xs text-muted-foreground">Buckets checked</p>
                               <p className="font-mono text-sm font-semibold">{Number(restoreReport.storage_results?.length || 0).toLocaleString()}</p>
                             </div>
                           </div>

                           {restoreReport.errors?.length > 0 && (
                             <div className="mt-4 rounded-lg border border-destructive/20 bg-background/70 p-3">
                               <p className="mb-2 text-sm font-semibold text-destructive">Restore errors</p>
                               <ul className="list-disc space-y-1 pl-5 text-sm text-destructive">
                                 {restoreReport.errors.map((error: string) => <li key={error}>{error}</li>)}
                               </ul>
                             </div>
                           )}

                           <div className="mt-4 grid gap-4 lg:grid-cols-2">
                             <div>
                               <p className="mb-2 text-sm font-semibold text-foreground">Database restore plan</p>
                               <div className="max-h-56 overflow-y-auto rounded-lg border bg-background/70">
                                 {restoreReport.table_results?.map((table: any) => (
                                   <div key={table.table} className="flex items-center justify-between border-b px-3 py-2 text-sm last:border-b-0">
                                     <span className="truncate text-muted-foreground">{table.table}</span>
                                     <span className="font-mono">{Number(table.records_restored || table.records_seen || 0).toLocaleString()}</span>
                                   </div>
                                 ))}
                               </div>
                             </div>
                             <div>
                               <p className="mb-2 text-sm font-semibold text-foreground">Storage restore plan</p>
                               <div className="max-h-56 overflow-y-auto rounded-lg border bg-background/70">
                                 {restoreReport.storage_results?.map((bucket: any) => (
                                   <div key={bucket.bucket} className="flex items-center justify-between border-b px-3 py-2 text-sm last:border-b-0">
                                     <span className="truncate text-muted-foreground">{bucket.bucket}</span>
                                     <span className="font-mono">{Number(bucket.files_restored || bucket.files_seen || 0).toLocaleString()} files</span>
                                   </div>
                                 ))}
                               </div>
                             </div>
                           </div>
                         </>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Backup Details Dialog */}
      {viewingBackup && (
        <Dialog open={!!viewingBackup} onOpenChange={(open) => !open && setViewingBackup(null)}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Backup Details</DialogTitle>
              <DialogDescription className="font-mono text-xs mt-1">ID: {viewingBackup.id}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                 <div>
                   <p className="text-xs text-muted-foreground mb-1">Status</p>
                   <Badge variant={viewingBackup.status === "completed" ? "default" : viewingBackup.status === "failed" || viewingBackup.status === "abandoned" ? "destructive" : "secondary"}>
                     {viewingBackup.status.toUpperCase()}
                   </Badge>
                 </div>
                 <div>
                   <p className="text-xs text-muted-foreground">Started At</p>
                   <p className="text-sm font-semibold">{viewingBackup.started_at ? new Date(viewingBackup.started_at).toLocaleString() : "-"}</p>
                 </div>
                 <div>
                   <p className="text-xs text-muted-foreground">Completed At</p>
                   <p className="text-sm font-semibold">{viewingBackup.completed_at ? new Date(viewingBackup.completed_at).toLocaleString() : "-"}</p>
                 </div>
                 <div>
                   <p className="text-xs text-muted-foreground">Package Size</p>
                   <p className="text-sm font-semibold">{viewingBackup.package_size_bytes ? `${(viewingBackup.package_size_bytes / 1024 / 1024).toFixed(2)} MB` : "-"}</p>
                 </div>
                 <div>
                   <p className="text-xs text-muted-foreground">Records</p>
                   <p className="text-sm font-semibold">{viewingBackup.manifest?.row_counts?.total_rows?.toLocaleString() || "-"}</p>
                 </div>
                 <div>
                   <p className="text-xs text-muted-foreground">Files</p>
                   <p className="text-sm font-semibold">{viewingBackup.manifest?.object_counts?.total_objects?.toLocaleString() || "-"}</p>
                 </div>
              </div>
              
              {viewingBackup.error_message && (
                <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm border border-destructive/20">
                  <span className="font-bold block mb-1">Error Message</span>
                  {viewingBackup.error_message}
                </div>
              )}

              {viewingBackup.manifest && (
                <div className="space-y-5">
                  <div>
                    <h4 className="font-semibold border-b pb-2 mb-3">Database Tables</h4>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                      {Object.entries(viewingBackup.manifest.row_counts?.table_counts || {}).map(([table, count]: any) => (
                         <div key={table} className="flex justify-between border-b border-border/50 pb-1">
                           <span className="text-muted-foreground truncate" title={table}>{table}</span>
                           <span className="font-mono">{count.toLocaleString()}</span>
                         </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold border-b pb-2 mb-3">Storage Buckets</h4>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                      {Object.entries(viewingBackup.manifest.object_counts?.bucket_counts || {}).map(([bucket, data]: any) => (
                         <div key={bucket} className="flex justify-between border-b border-border/50 pb-1">
                           <span className="text-muted-foreground truncate" title={bucket}>{bucket}</span>
                           <span className="font-mono text-right">{data.count.toLocaleString()} files<br/><span className="text-[10px] text-muted-foreground">({(data.bytes / 1024 / 1024).toFixed(2)} MB)</span></span>
                         </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewingBackup(null)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      {planToDelete && (
        <Dialog open={!!planToDelete} onOpenChange={(open) => !open && setPlanToDelete(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <Trash2 className="h-5 w-5" /> Delete {planToDelete.name}
              </DialogTitle>
              <DialogDescription className="space-y-3 pt-2">
                <p>This permanently deletes the plan configuration and its saved feature entitlements.</p>
                <p>The server will recheck businesses, subscription payment history, add-on subscription metadata, and payment transaction metadata before deletion. If the plan has ever been used, deletion will be blocked.</p>
                <p className="rounded border border-destructive/20 bg-destructive/10 p-2.5 text-xs font-semibold uppercase tracking-wider text-destructive">
                  This cannot be undone. Existing businesses, subscriptions, payments, and customer records will never be deleted.
                </p>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPlanToDelete(null)}
                disabled={deletingPlanId === planToDelete.id}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeletePlan}
                disabled={deletingPlanId === planToDelete.id}
                className="gap-2"
              >
                {deletingPlanId === planToDelete.id ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" /> Confirm delete
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {customerToDelete && (
        <Dialog open={!!customerToDelete} onOpenChange={(open) => !open && setCustomerToDelete(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-destructive flex items-center gap-2">
                <Trash2 className="h-5 w-5" /> {t("admin.customers.deleteTitle")}
              </DialogTitle>
              <DialogDescription className="space-y-3 pt-2">
                <p>
                  {t("admin.customers.deleteDescription", {
                    name: customerToDelete.name,
                    email: customerToDelete.email ? ` (${customerToDelete.email})` : "",
                  })}
                </p>
                <p className="text-xs font-semibold text-destructive uppercase tracking-wider bg-destructive/10 p-2.5 rounded border border-destructive/20">
                  {t("admin.customers.deleteWarning")}
                </p>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCustomerToDelete(null)}
                disabled={deleting}
              >
                {t("admin.common.cancel")}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteCustomer}
                disabled={deleting}
                className="gap-2"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> {t("admin.common.deleting")}
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" /> {t("admin.common.confirmDelete")}
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {unconfirmedUserToDelete && (
        <Dialog
          open={!!unconfirmedUserToDelete}
          onOpenChange={(open) => {
            if (!open && deletingUnconfirmedUserId !== getUnconfirmedAuthUserId(unconfirmedUserToDelete)) {
              setUnconfirmedUserToDelete(null);
              setDeleteUnconfirmedEmailConfirmation("");
            }
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <Trash2 className="h-5 w-5" /> Delete Unconfirmed Account
              </DialogTitle>
              <DialogDescription className="space-y-3 pt-2">
                <p>
                  Are you sure you want to permanently delete this unconfirmed account? This action cannot be undone.
                </p>
                <p className="rounded-md border bg-muted/40 p-3 text-sm">
                  Account email: <span className="font-semibold text-foreground">{unconfirmedUserToDelete.email}</span>
                </p>
                <p className="flex items-center gap-2 text-sm">
                  Account type:
                  <Badge variant="secondary" className="capitalize">{unconfirmedUserToDelete.audience}</Badge>
                </p>
                <p className="text-xs font-semibold uppercase tracking-wider text-destructive">
                  The server will re-check that the account is unconfirmed, has never signed in, is not privileged or staff, and has no loyalty, payment, subscription, or business data before deletion.
                </p>
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 py-2">
              <Label htmlFor="delete-unconfirmed-email">Type the email address to confirm deletion</Label>
              <Input
                id="delete-unconfirmed-email"
                value={deleteUnconfirmedEmailConfirmation}
                onChange={(event) => setDeleteUnconfirmedEmailConfirmation(event.target.value)}
                placeholder={unconfirmedUserToDelete.email}
                disabled={deletingUnconfirmedUserId === getUnconfirmedAuthUserId(unconfirmedUserToDelete)}
              />
            </div>
            <DialogFooter className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setUnconfirmedUserToDelete(null);
                  setDeleteUnconfirmedEmailConfirmation("");
                }}
                disabled={deletingUnconfirmedUserId === getUnconfirmedAuthUserId(unconfirmedUserToDelete)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteUnconfirmedAuthUser}
                disabled={
                  deletingUnconfirmedUserId === getUnconfirmedAuthUserId(unconfirmedUserToDelete) ||
                  deleteUnconfirmedEmailConfirmation.trim().toLowerCase() !== unconfirmedUserToDelete.email.trim().toLowerCase()
                }
                className="gap-2"
              >
                {deletingUnconfirmedUserId === getUnconfirmedAuthUserId(unconfirmedUserToDelete) ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" /> Delete Account
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {previewOverdueInvoice && (
        <Dialog open={!!previewOverdueInvoice} onOpenChange={(open) => !open && setPreviewOverdueInvoice(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Outstanding Invoice Reminder</DialogTitle>
              <DialogDescription>
                Your subscription invoice is overdue. Please contact Royalty Stamp administration to settle your outstanding invoice.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 rounded-xl border bg-muted/30 p-4 text-sm">
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Business</span><span className="font-semibold text-right">{previewOverdueInvoice.businessName}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Invoice number</span><span className="font-mono text-right">{previewOverdueInvoice.invoiceNumber}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Due date</span><span className="font-semibold text-right">{previewOverdueInvoice.dueDate || "-"}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Outstanding amount</span><span className="font-semibold text-right">{previewOverdueInvoice.currency || "AWG"} {Number(previewOverdueInvoice.outstandingAmount || 0).toFixed(2)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Status</span><Badge variant="destructive">Overdue</Badge></div>
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setPreviewOverdueInvoice(null)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      <Dialog open={previewManualReminderOpen} onOpenChange={setPreviewManualReminderOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Payment Reminder</DialogTitle>
            <DialogDescription>
              Preview of the manual popup the selected business administrator will see.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="whitespace-pre-line rounded-xl border bg-muted/30 p-4 text-sm text-foreground">
              {manualReminderMessage}
            </div>
            {selectedManualReminderBusiness && (
              <div className="space-y-2 rounded-xl border bg-background p-4 text-sm">
                <div className="flex justify-between gap-4"><span className="text-muted-foreground">Business</span><span className="font-semibold text-right">{selectedManualReminderBusiness.businessName}</span></div>
                <div className="flex justify-between gap-4"><span className="text-muted-foreground">Invoice</span><span className="font-mono text-right">{selectedManualReminderBusiness.latestInvoiceNumber || "-"}</span></div>
                {manualReminderBillingPeriod.trim() && <div className="flex justify-between gap-4"><span className="text-muted-foreground">Billing period</span><span className="font-semibold text-right">{manualReminderBillingPeriod}</span></div>}
                <div className="flex justify-between gap-4"><span className="text-muted-foreground">Due date</span><span className="font-semibold text-right">{manualReminderDueDate || selectedManualReminderBusiness.latestDueDate || "-"}</span></div>
                <div className="flex justify-between gap-4"><span className="text-muted-foreground">Outstanding</span><span className="font-semibold text-right">{selectedManualReminderBusiness.currency} {Number(manualReminderAmountDue.trim() ? Number(manualReminderAmountDue) : selectedManualReminderBusiness.outstandingBalance || 0).toFixed(2)}</span></div>
                {manualReminderReferenceNote.trim() && <div className="flex justify-between gap-4"><span className="text-muted-foreground">Reference</span><span className="font-semibold text-right">{manualReminderReferenceNote}</span></div>}
                <div className="flex justify-between gap-4"><span className="text-muted-foreground">Sent date</span><span className="font-semibold text-right">{new Date().toLocaleString(locale)}</span></div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPreviewManualReminderOpen(false)}>Close</Button>
            <Button type="button" onClick={handleSendManualReminder} disabled={!selectedManualReminderBusiness?.eligible || sendingManualReminder}>
              {sendingManualReminder ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bell className="mr-2 h-4 w-4" />}
              Send reminder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!pendingNotificationClear}
        onOpenChange={(open) => {
          if (!open && !clearingNotifications) {
            setPendingNotificationClear(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Clear notifications</DialogTitle>
            <DialogDescription>
              Are you sure you want to clear these notifications? This action will remove them from your notification list.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setPendingNotificationClear(null)} disabled={clearingNotifications}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleConfirmClearNotifications} disabled={clearingNotifications}>
              {clearingNotifications ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              {pendingNotificationClear?.mode === "read" ? "Clear Read" : pendingNotificationClear?.mode === "single" ? "Clear Notification" : "Clear All"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!manualReminderToArchive}
        onOpenChange={(open) => {
          if (!open && !archivingManualReminderId) {
            setManualReminderToArchive(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" /> Delete manual payment reminder
            </DialogTitle>
            <DialogDescription>
              This removes the reminder from {manualReminderToArchive?.businessName}&apos;s dashboard but keeps the archived record in Superadmin history.
            </DialogDescription>
          </DialogHeader>
          {manualReminderToArchive && (
            <div className="space-y-3 rounded-xl border bg-muted/20 p-4 text-sm">
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Business</span><span className="font-semibold text-right">{manualReminderToArchive.businessName}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Recipient</span><span className="text-right">{manualReminderToArchive.recipientAdministrator}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Sent</span><span className="text-right">{new Date(manualReminderToArchive.sentAt).toLocaleString(locale)}</span></div>
              <div className="space-y-1">
                <span className="text-muted-foreground">Reminder message</span>
                <p className="rounded-md border bg-background p-3 whitespace-pre-line">{manualReminderToArchive.message}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setManualReminderToArchive(null)} disabled={Boolean(archivingManualReminderId)}>Cancel</Button>
            <Button type="button" variant="destructive" onClick={handleArchiveManualReminder} disabled={Boolean(archivingManualReminderId)}>
              {archivingManualReminderId ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              Confirm delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedSetupRequest} onOpenChange={(open) => !open && setSelectedSetupRequest(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Setup Assistance Request</DialogTitle>
            <DialogDescription>
              View the selected request and update it only while it is still pending.
            </DialogDescription>
          </DialogHeader>
          {selectedSetupRequest && (
            <div className="space-y-3 rounded-xl border bg-muted/20 p-4 text-sm">
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Business</span><span className="font-semibold text-right">{selectedSetupRequest.businessName}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Requested by</span><span className="text-right">{selectedSetupRequest.requestedBy}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Requested at</span><span className="text-right">{new Date(selectedSetupRequest.requestedAt).toLocaleString(locale)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Status</span><Badge variant={getSetupRequestBadgeVariant(selectedSetupRequest.status)}>{formatSetupRequestStatus(selectedSetupRequest.status)}</Badge></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Reviewed by</span><span className="text-right">{selectedSetupRequest.reviewedBy || "-"}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Reviewed at</span><span className="text-right">{selectedSetupRequest.reviewedAt ? new Date(selectedSetupRequest.reviewedAt).toLocaleString(locale) : "-"}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Sent for review</span><span className="text-right">{selectedSetupRequest.readyForReviewAt ? `${new Date(selectedSetupRequest.readyForReviewAt).toLocaleString(locale)} (round ${selectedSetupRequest.reviewRound})` : "-"}</span></div>
              {selectedSetupRequest.changeRequestFeedback && (
                <div className="space-y-1">
                  <span className="text-muted-foreground">Business feedback{selectedSetupRequest.changesRequestedBy ? ` from ${selectedSetupRequest.changesRequestedBy}` : ""}</span>
                  <p className="rounded-md border bg-background p-2 italic">“{selectedSetupRequest.changeRequestFeedback}”</p>
                </div>
              )}
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Approved by</span><span className="text-right">{selectedSetupRequest.approvedBy || "-"}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Approved at</span><span className="text-right">{selectedSetupRequest.approvedAt ? new Date(selectedSetupRequest.approvedAt).toLocaleString(locale) : "-"}</span></div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setSelectedSetupRequest(null)}>Close</Button>
            {selectedSetupRequest?.status === "pending" && (
              <>
                <Button
                  type="button"
                  onClick={() => handleReviewSetupRequest(selectedSetupRequest.id, "accepted")}
                  disabled={reviewingSetupRequestId === selectedSetupRequest.id}
                >
                  {reviewingSetupRequestId === selectedSetupRequest.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                  Accept
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => handleReviewSetupRequest(selectedSetupRequest.id, "declined")}
                  disabled={reviewingSetupRequestId === selectedSetupRequest.id}
                >
                  {reviewingSetupRequestId === selectedSetupRequest.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <XCircle className="mr-2 h-4 w-4" />}
                  Decline
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Place Account On Hold Dialog */}
      <Dialog open={!!holdTarget} onOpenChange={(open) => { if (!open && !placingHold) setHoldTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" /> Place Account On Hold
            </DialogTitle>
            <DialogDescription>
              {holdTarget?.business_name} will be placed On Hold. Admins can still log in, view billing and submit payment proof. Customers, cards, stamps and history are preserved. No invoice is created.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="hold-reason">Reason (shown to the business)</Label>
              <textarea
                id="hold-reason"
                className="min-h-20 w-full rounded-md border border-input bg-background p-3 text-sm text-foreground"
                value={holdReason}
                onChange={(event) => setHoldReason(event.target.value)}
                maxLength={500}
                placeholder="Outstanding payment for October 2026"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hold-note">Internal note (optional, Superadmin only)</Label>
              <textarea
                id="hold-note"
                className="min-h-20 w-full rounded-md border border-input bg-background p-3 text-sm text-foreground"
                value={holdNote}
                onChange={(event) => setHoldNote(event.target.value)}
                maxLength={2000}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setHoldTarget(null)} disabled={placingHold}>Cancel</Button>
            <Button type="button" variant="destructive" onClick={handlePlaceAccountOnHold} disabled={placingHold || holdReason.trim().length < 3}>
              {placingHold ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <AlertTriangle className="mr-2 h-4 w-4" />}
              Confirm hold
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Business Delete Confirmation Dialog */}
      {businessToDelete && (
        <Dialog open={!!businessToDelete} onOpenChange={(open) => !open && setBusinessToDelete(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-destructive flex items-center gap-2">
                <Trash2 className="h-5 w-5" /> {t("admin.businessDelete.title")}
              </DialogTitle>
              <DialogDescription className="space-y-3 pt-2">
                <p>
                  {t("admin.businessDelete.description", { businessName: businessToDelete.business_name })}
                </p>
                <p className="text-xs font-semibold text-destructive uppercase tracking-wider bg-destructive/10 p-2.5 rounded border border-destructive/20">
                  {t("admin.businessDelete.warning")}
                </p>
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex gap-2 justify-end pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setBusinessToDelete(null)}
                disabled={deletingBusiness}
              >
                {t("admin.common.cancel")}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteBusiness}
                disabled={deletingBusiness}
                className="gap-2"
              >
                {deletingBusiness ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> {t("admin.common.deleting")}
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" /> {t("admin.common.confirmDelete")}
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Page Dialog */}
      {editingPage && (
        <Dialog open={!!editingPage} onOpenChange={(open) => !open && setEditingPage(null)}>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>Edit {editingPage.title}</DialogTitle>
              <DialogDescription>
                {editingPage.slug === ABOUT_PAGE_SLUG
                  ? "Modify the content of the /about page. Basic HTML tags are supported (h2, p, strong, ul, li). The founder photograph remains part of the public layout automatically."
                  : `Modify the content of the /${editingPage.slug} page. Basic HTML tags are supported (h2, p, strong, ul, li).`}
              </DialogDescription>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              <div className="space-y-2">
                <Label>Page Title</Label>
                <Input 
                  value={editingPage.title} 
                  onChange={(e) => setEditingPage({...editingPage, title: e.target.value})} 
                />
              </div>
              <div className="space-y-2">
                <Label>Page Content (HTML)</Label>
                <textarea 
                  className="w-full min-h-[400px] p-3 border rounded-md font-mono text-sm bg-background text-foreground"
                  value={editingPage.content || ""}
                  onChange={(e) => setEditingPage({...editingPage, content: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingPage(null)} disabled={savingPage}>Cancel</Button>
              <Button type="button" onClick={async () => {
                try {
                  setSavingPage(true);
                  const pagePayload = {
                    slug: editingPage.slug,
                    title: editingPage.title?.trim() || (editingPage.slug === ABOUT_PAGE_SLUG ? ABOUT_PAGE_TITLE : editingPage.title),
                    content: editingPage.content,
                    updated_at: new Date().toISOString()
                  };
                  const { error } = await supabase.from("website_pages").upsert(pagePayload, { onConflict: "slug" });
                  if (error) throw error;
                  toast({ title: "Page saved", description: "The page content has been updated successfully." });
                  setEditingPage(null);
                  const { data: refreshedPages } = await supabase.from("website_pages").select("*").order("title");
                  setPages(withAboutPageFallback(refreshedPages || []));
                } catch(e: any) {
                  toast({ title: "Error saving page", description: e.message, variant: "destructive" });
                } finally {
                  setSavingPage(false);
                }
              }} disabled={savingPage}>
                {savingPage ? "Saving..." : "Save Page"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
    </div>
  );
}