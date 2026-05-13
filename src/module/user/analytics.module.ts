import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AnalyticsController } from "src/controllers/admin/analytics.controller";
import { Analytic, AnalyticSchema } from "src/data/user/analytic/schema";
import { AnalyticRepository } from "src/repositories/user/analytic.repository";
import { AnalyticService } from "src/services/user/analytic.service";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Analytic.name, schema: AnalyticSchema }
      ]
    )
  ],
  providers: [
    AnalyticService,
    AnalyticRepository
  ],
  controllers: [
    AnalyticsController
  ],
  exports: [
    AnalyticService
  ]
})

export class AnalyticsModule { }
