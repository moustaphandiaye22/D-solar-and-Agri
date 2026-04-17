import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { AuthPayload } from "./interfaces/auth-response.interface";

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  generateAccessToken(payload: AuthPayload): string {
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>("JWT_ACCESS_SECRET"),
      expiresIn: this.configService.get<string>("JWT_ACCESS_EXPIRES_IN"),
    });
  }

  generateRefreshToken(payload: AuthPayload): string {
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
      expiresIn: this.configService.get<string>("JWT_REFRESH_EXPIRES_IN"),
    });
  }

  verifyRefreshToken(refreshToken: string): Promise<AuthPayload> {
    return this.jwtService.verifyAsync<AuthPayload>(refreshToken, {
      secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
    });
  }
}
