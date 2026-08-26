import { UserService } from '../services/index.js';
import type { z } from 'zod';
import type { userUpdateSchema } from '../validators.js';

type UserUpdateInput = z.infer<typeof userUpdateSchema>;

const UserController = {
    async getUserById(requesterId: string, id: string) {
        const data = await UserService.getUserById(requesterId, id);
        return data;
    },
    async updateUser(requesterId: string, id: string, data: UserUpdateInput) {
        const result = await UserService.updateUser(requesterId, id, data);
        return result;
    },
    async deleteUser(requesterId: string, id: string) {
        const result = await UserService.deleteUser(requesterId, id);
        return result;
    }
}

export default UserController;
