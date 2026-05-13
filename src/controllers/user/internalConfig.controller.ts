import {
  Controller,
  HttpStatus,
  Get,
  Res,
  UseGuards
} from '@nestjs/common';
import { InternalConfigService } from '../../services/admin/internalConfig.service';
import { Response } from 'express';
import { AccessTokenGuard } from 'src/guards/access-user-token.guard';

@Controller('internal-config')
export class InternalConfigController {
  constructor(
    private internalConfigService: InternalConfigService
  ) { }

  @UseGuards(AccessTokenGuard)
  @Get('init')
  async detail(
    @Res() res: Response
  ): Promise<void> {
    const internalConfig = await this.internalConfigService.getDetail();

    res.status(HttpStatus.OK).json({ data: { internalConfig }, message: 'UnderMaintenance retrieved successfully' });
  }
}
