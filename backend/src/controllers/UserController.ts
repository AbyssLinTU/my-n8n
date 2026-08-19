import UserService from "@/services/UserService";
import { Prisma } from "@prisma/client";

const UserController = {
    async getAllUsers() {
        const data = await UserService.getAllUsers();
        return data;
    },
    async getUserById(id: string) {
        const data = await UserService.getUserById(id);
        return data;
    },
    async createUser(data: Prisma.UserCreateInput) {
        const result = await UserService.createUser(data);
        return result;
    },
    async updateUser(id: string, data: Prisma.UserUpdateInput) {
        const result = await UserService.updateUser(id, data);
        return result;
    },
    async deleteUser(id: string) {
        const result = await UserService.deleteUser(id);
        return result;
    }
}

export default UserController;
