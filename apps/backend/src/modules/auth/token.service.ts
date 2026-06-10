import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService, type JwtSignOptions } from "@nestjs/jwt";
import { AuthPayload } from "./interfaces/auth-response.interface";

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  generateAccessToken(payload: AuthPayload): string {
    return this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>("JWT_ACCESS_SECRET"),
      expiresIn: this.getJwtExpiresIn("JWT_ACCESS_EXPIRES_IN"),
    });
  }

  generateRefreshToken(payload: AuthPayload): string {
    return this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>("JWT_REFRESH_SECRET"),
      expiresIn: this.getJwtExpiresIn("JWT_REFRESH_EXPIRES_IN"),
    });
  }

  verifyRefreshToken(refreshToken: string): Promise<AuthPayload> {
    return this.jwtService.verifyAsync<AuthPayload>(refreshToken, {
      secret: this.configService.getOrThrow<string>("JWT_REFRESH_SECRET"),
    });
  }

  private getJwtExpiresIn(key: string): JwtSignOptions["expiresIn"] {
    return this.configService.getOrThrow<string>(key) as JwtSignOptions["expiresIn"];
  }
}
