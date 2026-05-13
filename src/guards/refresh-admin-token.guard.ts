import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class RefreshAdminTokenGuard extends AuthGuard('jwt-refresh-admin') { }
