import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';

const UserService = {
    async getAllUsers() {
        const data = await prisma.user.findMany();
        return data;
    },

    async getUserById(id: string) {
        const data = await prisma.user.findUnique({ where: { id } });
        return data;
    },

    async createUser(data: Prisma.UserCreateInput) {
        const result = await prisma.user.create({ data });
        return result;
    },

    async updateUser(id: string, data: Prisma.UserUpdateInput) {
        const result = await prisma.user.update({
            where: { id },
            data,
        });
        return result;
    },

    async deleteUser(id: string) {
        const result = await prisma.user.delete({ where: { id } });
        return result;
    },
};

export default UserService;
