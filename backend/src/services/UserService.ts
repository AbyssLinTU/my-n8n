import { prisma } from '../prisma.js';
import { NotFoundError } from '../errors/ApiError.js';
import type { z } from 'zod';
import type { userUpdateSchema } from '../validators.js';

type UserUpdateInput = z.infer<typeof userUpdateSchema>;

const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

const userNotFound = () => new NotFoundError(
  'User not found',
  'UserService',
  ['The user does not exist or is not the current user.'],
  'Sign in again or use the current user profile endpoint.'
);

const UserService = {
  async getUserById(requesterId: string, id: string) {
    if (requesterId !== id) throw userNotFound();
    const user = await prisma.user.findUnique({ where: { id }, select: publicUserSelect });
    if (!user) throw userNotFound();
    return user;
  },

  async updateUser(requesterId: string, id: string, data: UserUpdateInput) {
    await this.getUserById(requesterId, id);
    return prisma.user.update({
      where: { id },
      data,
      select: publicUserSelect,
    });
  },

  async deleteUser(requesterId: string, id: string) {
    await this.getUserById(requesterId, id);
    return prisma.user.delete({ where: { id }, select: publicUserSelect });
  },
};

export default UserService;
