import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { SearchIndex, SearchIndexSchema } from "../../data/admin/search_index/schema";
import { SearchIndexRepository } from "../../repositories/admin/search_index.repository";
import { SearchIndexService } from "../../services/admin/search_index.service";
import { AdminSearchIndexController } from "../../controllers/admin/search_index.controller";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: SearchIndex.name, schema: SearchIndexSchema }
      ]
    )
  ],
  providers: [
    SearchIndexService,
    SearchIndexRepository
  ],
  controllers: [
    AdminSearchIndexController
  ],
  exports: [
    SearchIndexService
  ]
})

export class SearchIndexModule { }
