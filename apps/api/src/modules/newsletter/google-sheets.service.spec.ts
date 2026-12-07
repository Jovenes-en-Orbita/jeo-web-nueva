import { ConfigService } from "@nestjs/config";
import { GoogleSheetsService } from "./google-sheets.service";

describe("GoogleSheetsService", () => {
  it("should skip sync cleanly when credentials are not configured", async () => {
    const configService = {
      get: jest.fn().mockReturnValue(undefined),
    } as unknown as ConfigService;

    const service = new GoogleSheetsService(configService);
    expect(service.isConfigured()).toBe(false);

    const synced = await service.appendSubscriber({
      id: "sub-1",
      email: "test@orbita.com",
      subscribedAt: new Date("2026-12-07T18:00:00Z"),
    });

    expect(synced).toBe(false);
  });
});
