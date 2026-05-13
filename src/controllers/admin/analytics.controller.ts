import {
  Controller,
  Get,
  HttpStatus,
  Query,
  Res,
  UseGuards
} from '@nestjs/common';
import { AccessAdminTokenGuard } from 'src/guards/access-admin-token.guard';
import { Response } from 'express';
import { AnalyticService } from 'src/services/user/analytic.service';
import { format } from 'date-fns';

function generateDateRange(from: Date, to: Date) {
  const result: string[] = [];

  const start = new Date(from);
  const end = new Date(to);

  let current = new Date(start);

  while (current.getTime() <= end.getTime()) {
    result.push(format(current, "yyyy-MM-dd"));
    current.setDate(current.getDate() + 1);
  }

  return result;
}

@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticService: AnalyticService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list')
  async getTicketAnalytics(
    @Res() res: Response,
    @Query('type') type: string,
    @Query('action') action: string,
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
    @Query('country') country: string
  ): Promise<void> {
    let filter = {};
    if (country) filter['country'] = country;
    if (type) filter['type'] = type;
    if (action) filter['action'] = action;

    const { data } = await this.analyticService.getList({ filter, fromDate, toDate });

    const currentFromDate = new Date(fromDate);
    const currentToDate = new Date(toDate);

    const allDates = generateDateRange(currentFromDate, currentToDate);

    // Group by title
    const group = {};
    for (const item of data) {
      if (!group[item.action]) group[item.action] = {};
      group[item.action][format(new Date(item.createdAt), 'yyyy-MM-dd')] = (group[item.action][format(new Date(item.createdAt), 'yyyy-MM-dd')] || 0) + 1;
    }

    // Build series
    const series = Object.keys(group).map((title) => {
      const data = allDates.map((date) => group[title][date] || 0);
      return { name: title, data };
    });

    res.status(HttpStatus.OK).json({ data: { series, dates: allDates }, message: 'Claims retrieved successfully' });
  }
}
