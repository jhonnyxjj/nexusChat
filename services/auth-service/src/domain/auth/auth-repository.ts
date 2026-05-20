import { prisma } from '@/core'
import { IAuthRepository } from './contracts';
import { UserCredentials, RefreshToken, Prisma } from '@prisma/client';

export class AuthRepository implements IAuthRepository {
    async findByEmail(email: string): Promise<UserCredentials | null> {
        return prisma.userCredentials.findUnique({
            where: { email },
        });
    }
    async findById(id: string): Promise<Pick<UserCredentials, 'id' | 'email'> | null> {
        return prisma.userCredentials.findUnique({
            where: { id },
            select: { id: true, email: true },
        });
    }
    async create(data: Pick<UserCredentials, 'email' | 'displayName' | 'passwordHash'>, tx?: Prisma.TransactionClient): Promise<UserCredentials> {
        const client = tx ?? prisma;
        return await client.userCredentials.create({
            data: {
                email: data.email,
                displayName: data.displayName,
                passwordHash: data.passwordHash,
            },
            
        });
    }
    async createRefreshToken(userId: string, tx?: Prisma.TransactionClient): Promise<{ tokenId: string }> {
        const client = tx ?? prisma;
        const tokenId = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const record = await client.refreshToken.create({
            data: { expiresAt, tokenId, userId },
        });
        return { tokenId: record.tokenId };
    }
    async findRefreshToken(tokenId: string, userId: string): Promise<Pick<RefreshToken, 'expiresAt'> | null> {
        return prisma.refreshToken.findFirst({
            where: { tokenId, userId },
            select: { expiresAt: true },
        });
    }
    async deleteRefreshToken(tokenId: string): Promise<void> {
        await prisma.refreshToken.delete({ where: { tokenId } });
    }
    async deleteAllRefreshTokens(userId: string): Promise<void> {
        await prisma.refreshToken.deleteMany({
            where: { userId },
        });
    }

}
