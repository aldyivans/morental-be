import { Controller, Get, HttpStatus, Query, Res, UseGuards } from '@nestjs/common';
import { BankService } from '../../services/user/bank.service';
import { AccessTokenGuard } from '../../guards/access-user-token.guard'
import { Response } from 'express';

@Controller('bank')
export class BankController {
  constructor(
    private readonly bankService: BankService
  ) { }

  @UseGuards(AccessTokenGuard)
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
}
