import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { BankService } from '../../services/user/bank.service';
import { BankDto } from '../../data/user/bank/dto/bank.dto';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard'
import { Response } from 'express';

@Controller('admin/bank')
export class AdminBankController {
  constructor(
    private readonly bankService: BankService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list')
  async getList(
    @Res() res: Response,
    @Query('skip') skip: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
    @Query('limit') limit: number
  ): Promise<void> {
    const { data, total } = await this.bankService.getList(sortBy, limit, sortOrder, skip);

    res.status(HttpStatus.OK).json({ data: { banks: data, count: total }, message: 'Bank retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post("create")
  async createBank(
    @Res() res: Response,
    @Body() createBankDto: BankDto
  ): Promise<void> {
    const response = await this.bankService.createBank(createBankDto);

    const data = {
      _id: response._id,
      bankName: response.bankName,
      bankAccount: response.bankAccount
    }

    res.status(HttpStatus.OK).json({ data: { bank: data }, message: 'Banks retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch(':id/update')
  async updateBank(
    @Param('id') id: string,
    @Res() res: Response,
    @Body() updateBankDto: BankDto
  ): Promise<void> {
    const newBank = await this.bankService.update(id, updateBankDto);

    res.status(HttpStatus.OK).json({ data: { bank: newBank }, message: 'Bank retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Delete(':id/delete')
  async delete(
    @Param('id') id: string
  ): Promise<any> {
    return this.bankService.delete(id);
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get(':id/detail')
  async detail(
    @Res() res: Response,
    @Param('id') id: string
  ): Promise<void> {
    const bank = await this.bankService.getDetail(id);

    res.status(HttpStatus.OK).json({ data: { bank }, message: 'Bank retrieved successfully' });
  }
}
