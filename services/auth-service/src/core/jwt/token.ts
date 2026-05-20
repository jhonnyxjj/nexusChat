import { env } from '@/core/config/env';
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";

export interface AccessTokenPayload {
    sub: string; // userId
    email: string;
}

export interface RefreshTokenPayload {
    sub: string; // userId
    tokenId: string;
}
class JwtHelper {
    private readonly ACCESS_TOKEN: Secret = env.JWT_SECRET;
    private readonly REFRESH_TOKEN: Secret = env.JWT_REFRESH_SECRET
    private readonly ACCESS_OPTIONS: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
    private readonly REFRESH_OPTIONS: SignOptions = { expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'] };

    singAccessToken(payload: AccessTokenPayload): string {
        return jwt.sign(payload, this.ACCESS_TOKEN, this.ACCESS_OPTIONS);
    }
    singRefreshToken(payload: RefreshTokenPayload): string {
        return jwt.sign(payload, this.REFRESH_TOKEN, this.REFRESH_OPTIONS);
    }

    verifyAccessToken(token: string): AccessTokenPayload {
        return jwt.verify(token, this.ACCESS_TOKEN) as AccessTokenPayload;
    }
}

export const jwtHelper = new JwtHelper();