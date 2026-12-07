import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createSign } from "crypto";

export interface SubscriberSheetRow {
  id: string;
  email: string;
  subscribedAt: Date;
}

interface CachedToken {
  accessToken: string;
  expiresAt: number;
}

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

@Injectable()
export class GoogleSheetsService {
  private readonly logger = new Logger(GoogleSheetsService.name);
  private readonly spreadsheetId: string | undefined;
  private readonly clientEmail: string | undefined;
  private readonly privateKey: string | undefined;
  private readonly range: string;
  private cachedToken: CachedToken | null = null;

  constructor(private readonly configService: ConfigService) {
    this.spreadsheetId = this.configService
      .get<string>("GOOGLE_SHEETS_SPREADSHEET_ID")
      ?.trim();
    this.clientEmail = this.configService
      .get<string>("GOOGLE_SERVICE_ACCOUNT_EMAIL")
      ?.trim();
    const rawKey = this.configService.get<string>("GOOGLE_PRIVATE_KEY");
    this.privateKey = rawKey ? rawKey.replace(/\\n/g, "\n").trim() : undefined;
    this.range =
      this.configService.get<string>("GOOGLE_SHEETS_RANGE")?.trim() || "A:C";

    if (this.isConfigured()) {
      this.logger.log(
        "📊 Google Sheets sync service initialized successfully.",
      );
    } else {
      this.logger.warn(
        "⚠️ Google Sheets credentials not configured (GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY). Sheet sync will be skipped.",
      );
    }
  }

  isConfigured(): boolean {
    return Boolean(this.spreadsheetId && this.clientEmail && this.privateKey);
  }

  /**
   * Agrega una fila [ID, Email, Fecha de suscripción] a la planilla de Google Sheets.
   */
  async appendSubscriber(row: SubscriberSheetRow): Promise<boolean> {
    if (!this.isConfigured()) {
      this.logger.log(
        `[DEV MODE] Skipped Google Sheets append for ${row.email} (id=${row.id})`,
      );
      return false;
    }

    try {
      const accessToken = await this.getAccessToken();
      const formattedDate = this.formatSubscriptionDate(row.subscribedAt);
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        this.spreadsheetId!,
      )}/values/${encodeURIComponent(this.range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          values: [[row.id, row.email, formattedDate]],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(
          `❌ Failed to append subscriber to Google Sheets (${response.status}): ${errorText}`,
        );
        return false;
      }

      this.logger.log(`📊 Subscriber ${row.email} synced to Google Sheets.`);
      return true;
    } catch (error) {
      this.logger.error(
        `❌ Unexpected error syncing ${row.email} to Google Sheets:`,
        error instanceof Error ? error.message : String(error),
      );
      return false;
    }
  }

  private formatSubscriptionDate(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    const year = date.getUTCFullYear();
    const month = pad(date.getUTCMonth() + 1);
    const day = pad(date.getUTCDate());
    const hours = pad(date.getUTCHours());
    const minutes = pad(date.getUTCMinutes());
    const seconds = pad(date.getUTCSeconds());
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds} UTC`;
  }

  private async getAccessToken(): Promise<string> {
    const now = Date.now();
    if (this.cachedToken && this.cachedToken.expiresAt - 60_000 > now) {
      return this.cachedToken.accessToken;
    }

    const assertion = this.createSignedJwt();
    const body = new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    });

    const response = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Google OAuth token exchange failed (${response.status}): ${errorText}`,
      );
    }

    const data = (await response.json()) as {
      access_token: string;
      expires_in: number;
    };
    this.cachedToken = {
      accessToken: data.access_token,
      expiresAt: now + (data.expires_in ?? 3600) * 1000,
    };

    return this.cachedToken.accessToken;
  }

  private createSignedJwt(): string {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + 3600;

    const header = { alg: "RS256", typ: "JWT" };
    const claimSet = {
      iss: this.clientEmail,
      scope: GOOGLE_SHEETS_SCOPE,
      aud: GOOGLE_TOKEN_URL,
      iat,
      exp,
    };

    const encode = (obj: object) =>
      Buffer.from(JSON.stringify(obj)).toString("base64url");

    const unsignedToken = `${encode(header)}.${encode(claimSet)}`;
    const signer = createSign("RSA-SHA256");
    signer.update(unsignedToken);
    signer.end();

    const signature = signer.sign(this.privateKey!, "base64url");
    return `${unsignedToken}.${signature}`;
  }
}
