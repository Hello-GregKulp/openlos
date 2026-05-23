import { prisma } from "@/lib/db";

const DEFAULT_APP_BASE_URL = "http://localhost:3000";
const DEFAULT_SMTP_PORT = "587";
const DEFAULT_FROM_NAME = "OpenLOS";
const DEFAULT_FROM_ADDRESS = "no-reply@localhost";

export const smtpSecurityModes = ["starttls", "ssl", "none"] as const;
export type SmtpSecurityMode = (typeof smtpSecurityModes)[number];
export type SettingSource = "env" | "local" | "default";

const settingKeys = {
  appBaseUrl: "appBaseUrl",
  smtpHost: "smtpHost",
  smtpPort: "smtpPort",
  smtpUsername: "smtpUsername",
  smtpPassword: "smtpPassword",
  smtpFromAddress: "smtpFromAddress",
  smtpFromName: "smtpFromName",
  smtpSecurityMode: "smtpSecurityMode",
} as const;

type ConnectivityKey = keyof typeof settingKeys;

type LocalConnectivitySettings = Record<ConnectivityKey, string>;

export type SaveConnectivitySettingsInput = {
  appBaseUrl: string;
  smtpHost: string;
  smtpPort: string;
  smtpUsername: string;
  smtpPassword?: string;
  clearSmtpPassword?: boolean;
  smtpFromAddress: string;
  smtpFromName: string;
  smtpSecurityMode: SmtpSecurityMode;
};

export type SmtpConfig = {
  host: string;
  port: number;
  username: string;
  password: string;
  fromAddress: string;
  fromName: string;
  from: string;
  securityMode: SmtpSecurityMode;
  configured: boolean;
};

export type ConnectivitySettingsView = {
  local: Omit<LocalConnectivitySettings, "smtpPassword"> & {
    hasStoredSmtpPassword: boolean;
  };
  effective: Omit<LocalConnectivitySettings, "smtpPassword"> & {
    appBaseUrl: string;
    hasSmtpPassword: boolean;
    smtpFrom: string;
  };
  sources: Record<ConnectivityKey, SettingSource>;
  appBaseUrlState: ReturnType<typeof getAppBaseUrlState>;
  smtpStatus: {
    configured: boolean;
    label: string;
    description: string;
  };
};

export async function getConnectivitySettingsView(): Promise<ConnectivitySettingsView> {
  const local = await getLocalConnectivitySettings();
  const resolved = resolveConnectivitySettings(local);
  const smtpConfig = toSmtpConfig(resolved.values);

  return {
    local: {
      appBaseUrl: local.appBaseUrl,
      smtpHost: local.smtpHost,
      smtpPort: local.smtpPort,
      smtpUsername: local.smtpUsername,
      smtpFromAddress: local.smtpFromAddress,
      smtpFromName: local.smtpFromName,
      smtpSecurityMode: normalizeSecurityMode(local.smtpSecurityMode),
      hasStoredSmtpPassword: Boolean(local.smtpPassword),
    },
    effective: {
      appBaseUrl: resolved.values.appBaseUrl,
      smtpHost: resolved.values.smtpHost,
      smtpPort: resolved.values.smtpPort,
      smtpUsername: resolved.values.smtpUsername,
      smtpFromAddress: resolved.values.smtpFromAddress,
      smtpFromName: resolved.values.smtpFromName,
      smtpSecurityMode: resolved.values.smtpSecurityMode,
      hasSmtpPassword: Boolean(resolved.values.smtpPassword),
      smtpFrom: smtpConfig.from,
    },
    sources: resolved.sources,
    appBaseUrlState: getAppBaseUrlState(resolved.values.appBaseUrl),
    smtpStatus: getSmtpStatusFromConfig(smtpConfig),
  };
}

export async function saveLocalConnectivitySettings(input: SaveConnectivitySettingsInput) {
  const existing = await getLocalConnectivitySettings();
  const password = input.clearSmtpPassword
    ? ""
    : input.smtpPassword && input.smtpPassword.length > 0
      ? input.smtpPassword
      : existing.smtpPassword;

  const next: LocalConnectivitySettings = {
    appBaseUrl: normalizeBaseUrl(input.appBaseUrl),
    smtpHost: input.smtpHost.trim(),
    smtpPort: normalizePort(input.smtpPort),
    smtpUsername: input.smtpUsername.trim(),
    smtpPassword: password,
    smtpFromAddress: input.smtpFromAddress.trim(),
    smtpFromName: input.smtpFromName.trim(),
    smtpSecurityMode: normalizeSecurityMode(input.smtpSecurityMode),
  };

  await prisma.$transaction(
    Object.entries(settingKeys).map(([field, key]) =>
      prisma.localSetting.upsert({
        where: { key },
        create: { key, value: next[field as ConnectivityKey] },
        update: { value: next[field as ConnectivityKey] },
      }),
    ),
  );

  return next;
}

export async function getAppBaseUrl() {
  const local = await getLocalConnectivitySettings();
  return resolveConnectivitySettings(local).values.appBaseUrl;
}

export async function buildAppUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${await getAppBaseUrl()}${normalizedPath}`;
}

export async function getSmtpConfig() {
  const local = await getLocalConnectivitySettings();
  return toSmtpConfig(resolveConnectivitySettings(local).values);
}

export async function isSmtpConfigured() {
  return (await getSmtpConfig()).configured;
}

export async function getSmtpStatus() {
  return getSmtpStatusFromConfig(await getSmtpConfig());
}

export function getAppBaseUrlState(value: string) {
  let parsed: URL;

  try {
    parsed = new URL(value);
  } catch {
    return {
      kind: "invalid" as const,
      label: "Invalid URL",
      description: "Supporter links cannot be generated reliably until this is a valid URL.",
    };
  }

  const hostname = parsed.hostname.toLowerCase();

  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
    return {
      kind: "localhost" as const,
      label: "Localhost",
      description: "Only this machine can open supporter links.",
    };
  }

  if (isPrivateLanHost(hostname)) {
    return {
      kind: "lan" as const,
      label: "LAN or VPN",
      description: "Links may work for people on the same network or VPN.",
    };
  }

  if (parsed.protocol === "https:") {
    return {
      kind: "external" as const,
      label: "HTTPS tunnel or domain",
      description: "External supporters may be able to open request links while this URL is reachable.",
    };
  }

  return {
    kind: "network" as const,
    label: "Network URL",
    description: "Supporters may be able to open request links if this host is reachable from their network.",
  };
}

async function getLocalConnectivitySettings(): Promise<LocalConnectivitySettings> {
  const rows = await prisma.localSetting.findMany({
    where: { key: { in: Object.values(settingKeys) } },
  });
  const map = new Map(rows.map((row) => [row.key, row.value]));

  return {
    appBaseUrl: map.get(settingKeys.appBaseUrl) ?? "",
    smtpHost: map.get(settingKeys.smtpHost) ?? "",
    smtpPort: map.get(settingKeys.smtpPort) ?? "",
    smtpUsername: map.get(settingKeys.smtpUsername) ?? "",
    smtpPassword: map.get(settingKeys.smtpPassword) ?? "",
    smtpFromAddress: map.get(settingKeys.smtpFromAddress) ?? "",
    smtpFromName: map.get(settingKeys.smtpFromName) ?? "",
    smtpSecurityMode: map.get(settingKeys.smtpSecurityMode) ?? "",
  };
}

function resolveConnectivitySettings(local: LocalConnectivitySettings) {
  const env = getEnvConnectivitySettings();
  const values: LocalConnectivitySettings = {
    appBaseUrl: normalizeBaseUrl(resolveValue(env.appBaseUrl, local.appBaseUrl, DEFAULT_APP_BASE_URL)),
    smtpHost: resolveValue(env.smtpHost, local.smtpHost, ""),
    smtpPort: normalizePort(resolveValue(env.smtpPort, local.smtpPort, DEFAULT_SMTP_PORT)),
    smtpUsername: resolveValue(env.smtpUsername, local.smtpUsername, ""),
    smtpPassword: resolveValue(env.smtpPassword, local.smtpPassword, ""),
    smtpFromAddress: resolveValue(env.smtpFromAddress, local.smtpFromAddress, DEFAULT_FROM_ADDRESS),
    smtpFromName: resolveValue(env.smtpFromName, local.smtpFromName, DEFAULT_FROM_NAME),
    smtpSecurityMode: normalizeSecurityMode(
      resolveValue(env.smtpSecurityMode, local.smtpSecurityMode, "starttls"),
    ),
  };
  const sources = Object.fromEntries(
    Object.keys(settingKeys).map((field) => {
      const key = field as ConnectivityKey;
      return [key, env[key] ? "env" : local[key] ? "local" : "default"];
    }),
  ) as Record<ConnectivityKey, SettingSource>;

  return { values, sources };
}

function getEnvConnectivitySettings(): LocalConnectivitySettings {
  const parsedFrom = parseSmtpFrom(getEnvValue("SMTP_FROM"));

  return {
    appBaseUrl: getEnvValue("APP_BASE_URL"),
    smtpHost: getEnvValue("SMTP_HOST"),
    smtpPort: getEnvValue("SMTP_PORT"),
    smtpUsername: getEnvValue("SMTP_USER"),
    smtpPassword: getEnvValue("SMTP_PASS"),
    smtpFromAddress: getEnvValue("SMTP_FROM_ADDRESS") || parsedFrom.address,
    smtpFromName: getEnvValue("SMTP_FROM_NAME") || parsedFrom.name,
    smtpSecurityMode: getEnvValue("SMTP_SECURITY"),
  };
}

function toSmtpConfig(values: LocalConnectivitySettings): SmtpConfig {
  const port = Number(values.smtpPort || DEFAULT_SMTP_PORT);
  const from = formatMailFrom(values.smtpFromAddress, values.smtpFromName);

  return {
    host: values.smtpHost,
    port: Number.isFinite(port) ? port : Number(DEFAULT_SMTP_PORT),
    username: values.smtpUsername,
    password: values.smtpPassword,
    fromAddress: values.smtpFromAddress,
    fromName: values.smtpFromName,
    from,
    securityMode: normalizeSecurityMode(values.smtpSecurityMode),
    configured: Boolean(values.smtpHost),
  };
}

function getSmtpStatusFromConfig(config: SmtpConfig) {
  const configured = config.configured;

  return {
    configured,
    label: configured ? "Configured" : "Not configured",
    description: configured
      ? "OpenLOS can attempt SMTP delivery for endorsement requests and test messages."
      : "Generate request links and send them manually until SMTP settings are provided.",
  };
}

function resolveValue(envValue: string, localValue: string, defaultValue: string) {
  return envValue || localValue || defaultValue;
}

function getEnvValue(name: string) {
  const value = process.env[name];
  return typeof value === "string" ? value.trim() : "";
}

function normalizeBaseUrl(value: string) {
  const trimmed = value.trim() || DEFAULT_APP_BASE_URL;
  return trimmed.replace(/\/+$/, "");
}

function normalizePort(value: string) {
  const trimmed = value.trim();
  return /^\d{1,5}$/.test(trimmed) ? trimmed : DEFAULT_SMTP_PORT;
}

function normalizeSecurityMode(value: string): SmtpSecurityMode {
  return smtpSecurityModes.includes(value as SmtpSecurityMode)
    ? (value as SmtpSecurityMode)
    : "starttls";
}

function parseSmtpFrom(value: string) {
  const match = /^(.+?)\s*<([^>]+)>$/.exec(value.trim());

  if (match) {
    return {
      name: match[1].replace(/^"|"$/g, "").trim(),
      address: match[2].trim(),
    };
  }

  return {
    name: "",
    address: value.trim(),
  };
}

function formatMailFrom(address: string, name: string) {
  const trimmedAddress = address.trim() || DEFAULT_FROM_ADDRESS;
  const trimmedName = name.trim();

  if (!trimmedName || trimmedAddress.includes("<")) {
    return trimmedAddress;
  }

  return `${quoteMailName(trimmedName)} <${trimmedAddress}>`;
}

function quoteMailName(value: string) {
  return `"${value.replaceAll('"', "'")}"`;
}

function isPrivateLanHost(hostname: string) {
  const parts = hostname.split(".").map((part) => Number(part));

  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part))) {
    return hostname.endsWith(".local");
  }

  const [first, second] = parts;

  return (
    first === 10 ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168)
  );
}
