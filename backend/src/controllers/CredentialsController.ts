import { CredentialsService } from '../services/index.js';
import type { z } from 'zod';
import type { credentialCreateSchema, credentialUpdateSchema } from '../validators.js';

type CredentialCreateInput = z.infer<typeof credentialCreateSchema>;
type CredentialUpdateInput = z.infer<typeof credentialUpdateSchema>;

const CredentialsController = {
    async getAllCredentials(userId: string) {
        const data = await CredentialsService.getAllCredentials(userId);
        return data;
    },
    async getCredentialsByUserId(requesterId: string, userId: string) {
        const data = await CredentialsService.getCredentialsByUserId(requesterId, userId);
        return data;
    },
    async getCredentialById(userId: string, id: string) {
        const data = await CredentialsService.getCredentialById(userId, id);
        return data;
    },
    async createCredential(userId: string, data: CredentialCreateInput) {
        const result = await CredentialsService.createCredential(userId, data);
        return result;
    },
    async updateCredential(userId: string, id: string, data: CredentialUpdateInput) {
        const result = await CredentialsService.updateCredential(userId, id, data);
        return result;
    },
    async deleteCredential(userId: string, id: string) {
        const result = await CredentialsService.deleteCredential(userId, id);
        return result;
    }
}

export default CredentialsController;
