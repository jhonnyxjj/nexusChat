import { AuthResponse, LoginInput, RegisterInput } from '../types'; 

export interface IAuthService { 
    register(input: RegisterInput): Promise<AuthResponse>;
    login(input: LoginInput): Promise<AuthResponse>;
    refreshTokens(userId: string): Promise<AuthResponse>;
}