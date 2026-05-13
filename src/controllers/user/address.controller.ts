import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AddressService } from '../../services/user/address.service';
import { AddressDto } from '../../data/user/address/dto/address.dto';
import { AccessTokenGuard } from '../../guards/access-user-token.guard';
import { Request, Response } from 'express';

@Controller('address')
export class AddressController {
  constructor(
    private readonly addressService: AddressService
  ) { }

  @UseGuards(AccessTokenGuard)
  @Post("create")
  async createAddress(
    @Req() req: Request,
    @Res() res: Response,
    @Body() createAddressDto: AddressDto
  ): Promise<void> {
    const owner = req['user']['sub'];

    const response = await this.addressService.createAddress({
      ...createAddressDto,
      owner
    });

    res.status(HttpStatus.OK).json({ data: { address: response }, message: 'Addresss retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Get('list')
  async getListById(
    @Req() req: Request,
    @Res() res: Response
  ): Promise<void> {
    const owner = req['user']['sub'];
    const data = await this.addressService.getListById(owner);

    res.status(HttpStatus.OK).json({ data: { addresses: data }, message: 'Addresses retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Patch(':id/update')
  async updateStore(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() req: Request,
    @Body() addressDto: AddressDto
  ): Promise<void> {
    const owner = req['user']['sub'];
    const address = await this.addressService.update(id, {
      ...addressDto,
      owner
    });

    res.status(HttpStatus.OK).json({ data: { address }, message: 'Addresss retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Delete(':id/delete')
  async delete(
    @Param('id') id: string
  ): Promise<any> {
    return this.addressService.delete(id);
  }

  @UseGuards(AccessTokenGuard)
  @Get(':id/detail')
  async detail(
    @Res() res: Response,
    @Param('id') id: string
  ): Promise<void> {
    const address = await this.addressService.getDetail(id);

    res.status(HttpStatus.OK).json({ data: { address }, message: 'Address retrieved successfully' });
  }
}
