import type { UserCredentials, RefreshToken, Prisma } from '@prisma/client';

export interface IAuthRepository {
    findByEmail(email: string): Promise<UserCredentials | null>;
    findById(id: string): Promise<Pick<UserCredentials, 'id' | 'email'> | null>;
    create(data: Pick<UserCredentials, 'email' | 'displayName' | 'passwordHash'>, tx?: Prisma.TransactionClient): Promise<UserCredentials>;
    createRefreshToken(userId: string, tx?: Prisma.TransactionClient): Promise<{ tokenId: string }>;
    findRefreshToken(tokenId: string, userId: string): Promise<Pick<RefreshToken, 'expiresAt'> | null>;
    deleteRefreshToken(tokenId: string): Promise<void>;
    deleteAllRefreshTokens(userId: string): Promise<void>;
}