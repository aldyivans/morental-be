import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
  UseGuards
} from '@nestjs/common';
import { HelpChatGroupDto } from '../../data/user/helpChatGroup/dto';
import { HelpChatGroupService } from '../../services/user/helpChatGroup.service';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { Response } from 'express';
import { UserService } from '../../services/user/user.service';

@Controller('admin/help-chat-group')
export class AdminHelpChatGroupController {
  constructor(
    private helpChatGroupService: HelpChatGroupService

  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Post(':id/update')
  async update(
    @Res() res: Response,
    @Body() helpChatGroupDto: HelpChatGroupDto,
    @Param('id') id: string,
  ): Promise<void> {
    const chatHelpGroup = await this.helpChatGroupService.update(helpChatGroupDto, id);

    res.status(HttpStatus.OK).json({ data: { chatHelpGroup }, message: 'Notifications Read' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list')
  async getListById(
    @Res() res: Response,
    @Query('limit') limit: number,
    @Query('skip') skip: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
    @Query('isActive') isActive: string,
    @Query('userId') userId: string,
    @Query('isRead') isRead: string,
    @Query('isPinned') isPinned: string,
    @Query('type') type: string,
  ): Promise<void> {
    let filter = {};
    if (isActive) filter['isActive'] = isActive;
    if (userId) filter['user'] = userId;
    if (isRead) filter['isRead'] = isRead;
    if (isPinned) filter['isPinned'] = isPinned;
    if (type) filter['type'] = type;
    const { data } = await this.helpChatGroupService.getList(limit, skip, filter);

    res.status(HttpStatus.OK).json({ data: { chatHelps: data }, message: 'HelpChats retrieved successfully' });
  }
}
