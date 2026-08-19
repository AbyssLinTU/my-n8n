import CredentialsService from "@/services/CredentialsService";
import { Prisma } from "@prisma/client";

const CredentialsController = {
    async getAllCredentials() {
        const data = await CredentialsService.getAllCredentials();
        return data;
    },
    async getCredentialsByUserId(userId: string) {
        const data = await CredentialsService.getCredentialsByUserId(userId);
        return data;
    },
    async getCredentialById(id: string) {
        const data = await CredentialsService.getCredentialById(id);
        return data;
    },
    async createCredential(data: Prisma.CredentialCreateInput) {
        const result = await CredentialsService.createCredential(data);
        return result;
    },
    async updateCredential(id: string, data: Prisma.CredentialUpdateInput) {
        const result = await CredentialsService.updateCredential(id, data);
        return result;
    },
    async deleteCredential(id: string) {
        const result = await CredentialsService.deleteCredential(id);
        return result;
    }
}

export default CredentialsController;
