import * as crypto from "crypto";
import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
  UploadedFiles,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { HelpChatService } from '../../services/user/helpChat.service';
import { AccessTokenGuard } from '../../guards/access-user-token.guard';
import { Response, Request } from 'express';
import { NotificationAdminService } from '../../services/admin/notification.service';
import { UserService } from '../../services/user/user.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { S3Service } from '../../services/s3.service';
import { InternalConfigService } from '../../services/admin/internalConfig.service';
import { differenceInDays } from 'date-fns';
import { HelpChatGroupService } from '../../services/user/helpChatGroup.service';
import { HelpChatGroupDocument } from '../../data/user/helpChatGroup/schema';
import { CreateHelpChatDto } from "src/data/user/helpChat/dto/createHelpChat.dto";

@Controller('help-chat')
export class HelpChatController {
  constructor(
    private helpChatService: HelpChatService,
    private readonly notificationAdminService: NotificationAdminService,
    private readonly helpChatGroupService: HelpChatGroupService,
    private readonly userService: UserService,
    private readonly s3Service: S3Service,
    private readonly internalConfigService: InternalConfigService,
  ) { }

  @UseGuards(AccessTokenGuard)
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
    const userId = req['user']['sub'];
    const [
      user,
      internalConfig,
      latestChat
    ] = await Promise.all([
      this.userService.findById(userId),
      this.internalConfigService.getDetail(),
      this.helpChatGroupService.getLatestChatByUserId(userId)
    ]);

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
        type: "User",
        isRead: "0",
        isPinned: "0",
        isActive: "1",
        message: data.message,
        isAttachment: files?.length ? "1" : "0"
      }, latestChat._id);
    } else {
      newHelpChatGroup = await this.helpChatGroupService.create({
        type: "User",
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
      user: data.user,
      chatGroupId: newHelpChatGroup._id,
      message: data.message,
      attachments: data.attachments,
      type: "User",
      isActive: "1",
      isRead: "0"
    }, user, newHelpChatGroup);

    if (user?.isInChat && user?.isInChat === "0") {
      await this.userService.update(user._id, {
        isInChat: "1"
      })
      await this.helpChatService.createHelpChat({
        createdAt: new Date().toISOString(),
        isActive: "1",
        isRead: "0",
        type: "Admin",
        isTemplate: true,
        user: data.user,
        chatGroupId: newHelpChatGroup._id,
        admin: {
          fullname: "VZ"
        },
        message: internalConfig.helpChatTemplate
      }, user, newHelpChatGroup);
    } else {
      const userId = req['user']['sub'];
      let filter = {};
      filter['isActive'] = "1";
      if (userId) filter['user'] = userId;

      const { data: chatData } = await this.helpChatService.getList(2, 0, "createdAt", "desc", filter);

      if (chatData[1] && differenceInDays(new Date(), new Date(chatData[1].createdAt)) >= 1) {
        await this.helpChatService.createHelpChat({
          ...createHelpChatDto,
          createdAt: new Date().toISOString(),
          chatGroupId: newHelpChatGroup._id,
          isActive: "1",
          isRead: "0",
          type: "Admin",
          isTemplate: true,
          user: data.user,
          admin: {
            fullname: "VZ"
          },
          message: internalConfig.helpChatTemplate
        }, user, newHelpChatGroup);
      }
    }
    const notificationAdmin = {
      title: "NEW_MESSAGE_HELP",
      message: `Terdapat pesan bantuan baru`,
      isRead: "0",
      recipientRole: "ADMIN",
      country: user.country,
      claimId: createHelpChatDto.user
    }
    this.notificationAdminService.createNotification(notificationAdmin);

    res.status(HttpStatus.OK).json({ data: { chatHelp: newHelpChat }, message: 'HelpChat retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Post('read-all')
  async readAll(
    @Res() res: Response,
    @Req() req: Request
  ): Promise<void> {
    const userId = req['user']['sub'];
    await this.helpChatService.readAll(userId, "Admin");
    res.status(HttpStatus.OK).json({ message: 'Chat Read' });
  }

  @UseGuards(AccessTokenGuard)
  @Post('end-chat')
  async endChat(
    @Res() res: Response,
    @Req() req: Request
  ): Promise<void> {
    const userId = req['user']['sub'];
    await this.helpChatService.endChat(userId);
    const latestChat = await this.helpChatGroupService.getLatestChatByUserId(userId)

    this.helpChatGroupService.update({
      isActive: "0"
    }, latestChat._id);

    this.userService.update(userId, {
      isInChat: "0"
    })

    res.status(HttpStatus.OK).json({ message: 'Chat Ends' });
  }

  @UseGuards(AccessTokenGuard)
  @Get('list')
  async getListById(
    @Res() res: Response,
    @Req() req: Request,
    @Query('limit') limit: number,
    @Query('skip') skip: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
  ): Promise<void> {
    const userId = req['user']['sub'];
    let filter = {};
    filter['isActive'] = "1";
    if (userId) filter['user'] = userId;
    const { data } = await this.helpChatService.getList(limit, skip, sortBy, sortOrder, filter);

    res.status(HttpStatus.OK).json({ data: { chatHelps: data }, message: 'HelpChats retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Get('list-group')
  async getListGroup(
    @Res() res: Response,
    @Query('type') type: string,
    @Query('limit') limit: number,
    @Query('skip') skip: number,
  ): Promise<void> {
    let filter = {};
    if (type) filter['type'] = type;
    const { data } = await this.helpChatService.getListGroup(limit, skip, filter);

    res.status(HttpStatus.OK).json({ data: { chatHelps: data }, message: 'HelpChats retrieved successfully' });
  }
}
