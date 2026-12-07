import { Module } from "@nestjs/common";
import { NewsletterController } from "./newsletter.controller";
import { NewsletterService } from "./newsletter.service";
import { GoogleSheetsService } from "./google-sheets.service";

@Module({
  controllers: [NewsletterController],
  providers: [NewsletterService, GoogleSheetsService],
  exports: [NewsletterService],
})
export class NewsletterModule {}
