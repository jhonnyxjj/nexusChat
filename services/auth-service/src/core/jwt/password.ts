import bcrypt from 'bcrypt';

 class PasswordHelper {
    private readonly saltRounds = 12;

    async hashPassword (password: string): Promise<string> {
        return bcrypt.hash(password, this.saltRounds);
     }
  async verifyPassword(password: string, hash: string): Promise<boolean> {
        return bcrypt.compare(password, hash);
   }
}
export const passwordHelper = new PasswordHelper();