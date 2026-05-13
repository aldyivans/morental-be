import * as crypto from "crypto";
import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { HelpChatDto } from '../../data/user/helpChat/dto/helpChat.dto';
import { HelpChatService } from '../../services/user/helpChat.service';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { Response, Request } from 'express';
import { NotificationService } from '../../services/user/notification.service';
import { UserService } from '../../services/user/user.service';
import { UpdateUserDto } from '../../data/user/user/dto/update-user.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { S3Service } from '../../services/s3.service';
import { NotificationDto } from '../../data/user/notification/dto/notification.dto';
import { HelpChatGroupDocument } from '../../data/user/helpChatGroup/schema';
import { HelpChatGroupService } from '../../services/user/helpChatGroup.service';
import { HelpChatGroupDto } from '../../data/user/helpChatGroup/dto';
import { AdminService } from "src/services/admin/admin.service";
import { CreateHelpChatDto } from "src/data/user/helpChat/dto/createHelpChat.dto";

@Controller('admin/help-chat')
export class AdminHelpChatController {
  constructor(
    private helpChatService: HelpChatService,
    private readonly notificationService: NotificationService,
    private readonly helpChatGroupService: HelpChatGroupService,
    private readonly userService: UserService,
    private readonly s3Service: S3Service,
    private readonly adminService: AdminService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @UseInterceptors(
    FilesInterceptor('files', 6, { limits: { fileSize: 1024 * 1024 * 25 } })
  )
  @Post("create")
  async createDiscussion(
    @Res() res: Response,
    @Req() req: Request,
    @Body() createHelpChatDto: CreateHelpChatDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ): Promise<any> {
    const adminId = req['user']['sub'];
    const [
      user,
      latestChat,
      admin
    ] = await Promise.all([
      this.userService.findById(createHelpChatDto.user),
      this.helpChatGroupService.getLatestChatByUserId(createHelpChatDto.user),
      this.adminService.findById(adminId)
    ])

    const adminData = {
      _id: admin._id,
      fullname: admin.fullname,
      role: admin.role,
      email: admin.email,
      phoneNumber: admin.phoneNumber,
      country: admin.country,
      imageUrl: admin.imageUrl,
    }

    let images: string[];
    let urls: string[];

    let data = {
      ...createHelpChatDto
    }

    if (files?.length) {
      urls = await Promise.all(files.map(async (file, i) => {
        const ext = file.originalname.split('.').pop();
        const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
        const key = `chat-help/${user.fullname}/${Date.now().toString()}-${sanitizedFilename}`;
        const fileBuffer = file.buffer;
        const contentType = file.mimetype;
        const url = await this.s3Service.generatePresignedUrl(key, contentType);
        this.s3Service.uploadFileToS3(url, fileBuffer, contentType);
        const imageUrl = url.split('?')[0];

        return imageUrl
      }));

      images = files[0].mimetype.includes("video") ? urls.filter((_, i) => i !== 0) : urls;
      data["attachments"] = {
        video: files[0].mimetype.includes("video") ? urls[0] : null,
        images
      }
    }

    let newHelpChatGroup: HelpChatGroupDocument;

    if (latestChat?._id) {
      newHelpChatGroup = await this.helpChatGroupService.update({
        type: "Admin",
        isRead: "0",
        isPinned: "0",
        isActive: "1",
        isAttachment: files?.length ? "1" : "0",
        message: data.message,
      }, latestChat._id);
    } else {
      newHelpChatGroup = await this.helpChatGroupService.create({
        type: "Admin",
        admin: adminData,
        message: data.message,
        user: {
          _id: user._id,
          fullname: user.fullname,
          email: user.email,
          phoneNumber: user.phoneNumber,
          country: user.country,
          imageUrl: user.imageUrl
        },
        userId: user._id,
        isRead: "0",
        isPinned: "0",
        isActive: "1",
        isAttachment: files?.length ? "1" : "0"
      });
    }

    const newHelpChat = await this.helpChatService.createHelpChat({
      createdAt: new Date().toISOString(),
      chatGroupId: newHelpChatGroup._id,
      user: data.user,
      type: "Admin",
      isActive: "1",
      isRead: "0",
      message: data.message,
      attachments: data.attachments
    }, user, newHelpChatGroup);

    const notification: NotificationDto = {
      title: "NEW_MESSAGE_HELP",
      message: `1 Pesan Baru dari Morental`,
      isRead: "0",
      recipient: user,
      claimId: createHelpChatDto.user,
      noEmail: true,
    }
    this.notificationService.createNotification(notification);

    res.status(HttpStatus.OK).json({ data: { helpChat: newHelpChat }, message: 'HelpChat retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('read-all')
  async readAll(
    @Res() res: Response,
    @Query('userId') userId: string,
    @Query('groupId') groupId: string
  ): Promise<void> {
    const latestChat = await this.helpChatGroupService.getDetail(groupId)
    await this.helpChatService.readAll(userId, "User");

    if (latestChat?._id) {
      await this.helpChatGroupService.update({
        isRead: "1"
      }, latestChat?._id);
    }

    res.status(HttpStatus.OK).json({ message: 'Chat Read' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post(':id/update-message')
  async updateMessage(
    @Res() res: Response,
    @Body() helpChatDto: HelpChatDto,
    @Param('id') id: string,
  ): Promise<void> {
    const helpChats = await this.helpChatService.update(helpChatDto, id);

    res.status(HttpStatus.OK).json({ data: { helpChats }, message: 'Notifications Read' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post(':id/update-chat')
  async updateChat(
    @Res() res: Response,
    @Body() helpChatGroupDto: HelpChatGroupDto,
    @Param('id') id: string,
  ): Promise<void> {
    const helpChats = await this.helpChatGroupService.update(helpChatGroupDto, id);

    res.status(HttpStatus.OK).json({ data: { helpChats }, message: 'Notifications Read' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('end-chat')
  async endChat(
    @Res() res: Response,
    @Body() userDto: UpdateUserDto,
    @Query('userId') userId: string
  ): Promise<void> {
    await this.helpChatService.endChat(userId);
    const latestChat = await this.helpChatGroupService.getLatestChatByUserId(userId)

    this.helpChatGroupService.update({
      isActive: "0"
    }, latestChat._id);

    this.userService.update(userId, {
      ...userDto,
      isInChat: "0"
    })

    res.status(HttpStatus.OK).json({ message: 'Chat End' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post(':id/delete-message')
  async deleteMessage(
    @Res() res: Response,
    @Param('id') id: string,
  ): Promise<void> {
    const helpChat = await this.helpChatService.findById(id);
    const user = await this.userService.findById(helpChat.user);
    const folderName = encodeURIComponent(user.fullname || 'unknown');

    if (helpChat?.attachments?.images?.length) {
      await Promise.all(
        helpChat.attachments.images.map((url) => {
          const filename = url.split('/').pop();
          const s3Path = `chat-help/${folderName}/${filename}`;
          return this.s3Service.deleteObject(s3Path);
        }),
      );
    }

    if (helpChat?.attachments?.video) {
      const filename = helpChat.attachments.video.split('/').pop();
      const s3Path = `chat-help/${folderName}/${filename}`;
      await this.s3Service.deleteObject(s3Path);
    }

    await this.helpChatService.deleteById(id);

    res
      .status(HttpStatus.OK)
      .json({ message: 'Message Deleted Successfully' });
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
    @Query('search') search: string
  ): Promise<void> {
    let filter = {};
    if (isActive) filter['isActive'] = isActive;
    if (userId) filter['user'] = userId;
    const { data, totalUnread } = await this.helpChatService.getList(limit, skip, sortBy, sortOrder, filter, search);

    res.status(HttpStatus.OK).json({ data: { chatHelps: data, unreadCount: totalUnread }, message: 'HelpChats retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list-group')
  async getListGroup(
    @Res() res: Response,
    @Query('userId') userId: string,
    @Query('limit') limit: number,
    @Query('skip') skip: number,
    @Query('isRead') isRead: string,
    @Query('isActive') isActive: string,
    @Query('isPinned') isPinned: string,
    @Query('type') type: string,
  ): Promise<void> {
    let filter = {};
    if (userId) filter['user'] = userId;
    if (isRead) filter['isRead'] = isRead;
    if (isActive) filter['isActive'] = isActive;
    if (isPinned) filter['isPinned'] = isPinned;
    if (type) filter['type'] = type;
    const { data, total, unreadTotal } = await this.helpChatGroupService.getList(limit, skip, filter);

    res.status(HttpStatus.OK).json({ data: { chatHelps: data, count: total, unreadCount: unreadTotal }, message: 'HelpChats retrieved successfully' });
  }

  // @UseGuards(AccessAdminTokenGuard)
  // @Get('list-group')
  // async getListGroup(
  //   @Res() res: Response,
  //   @Query('userId') userId: string,
  //   @Query('limit') limit: number,
  //   @Query('skip') skip: number,
  //   @Query('isRead') isRead: string,
  //   @Query('type') type: string,
  // ): Promise<void> {
  //   let filter = {};
  //   if (userId) filter['user'] = userId;
  //   if (isRead) filter['isRead'] = isRead;
  //   if (type) filter['type'] = type;
  //   const { data, total, unreadTotal } = await this.helpChatService.getListGroup(limit, skip, filter);

  //   res.status(HttpStatus.OK).json({ data: { chatHelps: data, count: total, unreadCount: unreadTotal }, message: 'HelpChats retrieved successfully' });
  // }
}
