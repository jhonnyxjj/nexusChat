import { ConflictError } from "@nexusapp/shared";
import { AuthRepository } from "./auth-repository";
import { IAuthRepository, IAuthService } from "./contracts/";
import { AuthResponse, LoginInput, RegisterInput } from "./types";
import { passwordHelper } from "@/core/jwt/password";
import { jwtHelper } from "@/core/jwt/token";
import { prisma } from "@/core/orm/orm";

export class AuthService implements IAuthService {
    constructor(private readonly repo: IAuthRepository = new AuthRepository()) { }

    async register(input: RegisterInput): Promise<AuthResponse> {
        const existing = await this.repo.findByEmail(input.email);

        if (existing) throw new ConflictError("Email already in use");

        const {user, refreshTokenRecord} = await prisma.$transaction(async (tx) => {
            const passwordHash = await passwordHelper.hashPassword(input.password);

            const user = await this.repo.create({
                email: input.email,
                displayName: input.displayName,
                passwordHash
            }, tx);

            const refreshTokenRecord = await this.repo.createRefreshToken(user.id, tx);

            return { user, refreshTokenRecord };

        });

        const accessToken = jwtHelper.singAccessToken({ sub: user.id, email: user.email });
        const refreshToken = jwtHelper.singRefreshToken({ sub: user.id, tokenId: refreshTokenRecord.tokenId });

        const userData = {
            id: user.id,
            email: user.email,
            displayName: user.displayName,
            createdAt: user.createdAt.toISOString(),
        };

        "TODO: PUBLISH EVENT USER_REGISTERED"

        return {
            accessToken,
            refreshToken,
            user: userData,
        };
    }

    async login(input: LoginInput): Promise<AuthResponse> {
        throw new Error("Method not implemented.");
    }
    async refreshTokens(userId: string): Promise<AuthResponse> {
        throw new Error("Method not implemented.");
    }
}