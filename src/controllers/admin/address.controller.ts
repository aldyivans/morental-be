import {
  Controller,
  Get,
  HttpStatus,
  Param,
  Res,
  UseGuards
} from '@nestjs/common';
import { AddressService } from '../../services/user/address.service';
import { Response } from 'express';
import { AccessAdminTokenGuard } from 'src/guards/access-admin-token.guard';

@Controller('admin/address')
export class AdminAddressController {
  constructor(
    private readonly addressService: AddressService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Get(':userId/detail-by-user-id')
  async detail(
    @Res() res: Response,
    @Param('userId') userId: string
  ): Promise<void> {
    const addresses = await this.addressService.getListById(userId);

    res.status(HttpStatus.OK).json({ data: { address: addresses[0] }, message: 'Address retrieved successfully' });
  }
}
