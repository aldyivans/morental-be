import { PassportSerializer } from "@nestjs/passport";
import { Injectable } from "@nestjs/common";
import { UserService } from "../../services/user/user.service";

@Injectable()
export class SessionSerializer extends PassportSerializer {
  constructor(private userService: UserService) {
    super()
  }
  serializeUser(user: any, done: (err: Error, user: any) => void) {
    done(null, { userId: user.userId })
  }
  async deserializeUser(payload: any, done: (err: Error, payload: any) => void) {
    const user = await this.userService.findById(payload.userId);
    done(null, user)
  }
}
