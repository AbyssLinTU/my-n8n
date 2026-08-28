import { prisma } from '../prisma.js';
import { NotFoundError } from '../errors/ApiError.js';
import type { z } from 'zod';
import type { userUpdateSchema } from '../validators.js';
import redisClient from '../utils/redis.js';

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
    const userFromRedis = await redisClient.get(`user:${id}`)
    if (userFromRedis) return JSON.parse(userFromRedis);
    const user = await prisma.user.findUnique({ where: { id }, select: publicUserSelect });
    if (!user) throw userNotFound();
    await redisClient.set(`user:${id}`, JSON.stringify(user), { EX: 15 * 60 });
    return user;
  },

  async updateUser(requesterId: string, id: string, data: UserUpdateInput) {
    await this.getUserById(requesterId, id);
    const updatedUser = await prisma.user.update({
      where: { id },
      data,
      select: publicUserSelect,
    });
    await redisClient.del(`user:${id}`);
    await redisClient.set(`user:${id}`, JSON.stringify(updatedUser), { EX: 15 * 60 });
    return updatedUser;
  },

  async deleteUser(requesterId: string, id: string) {
    await this.getUserById(requesterId, id);
    const deletedUser = await prisma.user.delete({ where: { id }, select: publicUserSelect });
    await redisClient.del(`user:${id}`);
    return deletedUser;
  },
};

export default UserService;
