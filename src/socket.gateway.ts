import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UserService } from './services/user/user.service';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

@WebSocketGateway()
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private userService: UserService,
    private configService: ConfigService,
  ) { }

  async handleConnection(client: Socket) {
    if (client.data.connectedOnce) return;
    client.data.connectedOnce = true;

    if (client.handshake.auth.role === 'user') {
      const token = client.handshake.auth.token;

      if (!token) {
        console.log("No token provided — disconnecting client");
        client.disconnect();
        return;
      }

      try {
        const payload: any = jwt.verify(token, this.configService.get<string>('JWT_ACCESS_USER_SECRET'));
        const userId = payload.sub;
        client.data.userId = payload.sub;

        await this.userService.updateOnlineStatus(userId, true);
      } catch (e) {
        console.log("Invalid token, disconnecting.");
        client.disconnect();
      }
    }
  }

  async handleDisconnect(client: Socket) {
    // Prevent double execution
    if (client.data.disconnectedOnce) return;
    client.data.disconnectedOnce = true;

    if (client.handshake.auth.role === 'user') {
      try {
        if (client.data.userId) {
          const userId = client.data.userId;

          await this.userService.updateOnlineStatus(userId, false);

          console.log(`User disconnected: ${userId}`);
        }

      } catch (err) {
        console.log("Error in handleDisconnect:", err);
      }
    }
  }
}
