import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Res,
  UseGuards
} from '@nestjs/common';
import { InternalConfigDto } from '../../data/admin/internalConfig/dto';
import { InternalConfigService } from '../../services/admin/internalConfig.service';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { Response } from 'express';

@Controller('admin/internal-config')
export class AdminInternalConfigController {
  constructor(
    private internalConfigService: InternalConfigService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Patch(':id/update')
  async update(
    @Param('id') id: string,
    @Res() res: Response,
    @Body() internalConfigDto: InternalConfigDto
  ): Promise<void> {
    const internalConfig = await this.internalConfigService.update(id, {
      ...internalConfigDto
    });

    res.status(HttpStatus.OK).json({ data: { internalConfig }, message: 'Admin retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('create')
  async create(
    @Body() internalConfigDto: InternalConfigDto,
    @Res() res: Response,
  ): Promise<any> {
    try {
      const internalConfig = await this.internalConfigService.create({
        ...internalConfigDto
      })

      res.status(HttpStatus.OK).json({ data: { internalConfig }, message: 'Admin retrieved successfully' });
    } catch (err) {
      console.log(err);
    }
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get('init')
  async init(
    @Res() res: Response
  ): Promise<void> {
    try {
      const internalConfig = await this.internalConfigService.getDetail();

      res.status(HttpStatus.OK).json({ data: { internalConfig }, message: 'UnderMaintenance retrieved successfully' });
    } catch (err) {
      console.log(err);
    }
  }
}
