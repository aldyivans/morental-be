import {
  Controller,
  Get,
  HttpStatus,
  Query,
  Res,
  UseGuards
} from '@nestjs/common';
import { SearchIndexService } from '../../services/admin/search_index.service';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { Response } from 'express';

@Controller('admin/search')
export class AdminSearchIndexController {
  constructor(
    private readonly searchIndexService: SearchIndexService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list')
  async getList(
    @Res() res: Response,
    @Query('skip') skip: number,
    @Query('limit') limit: number,
    @Query('search') search: string
  ): Promise<void> {
    const { data, total } = await this.searchIndexService.getList({ limit, skip, search });

    res.status(HttpStatus.OK).json({ data: { searchIndex: data, count: total }, message: 'Search index retrieved successfully' });
  }
}
