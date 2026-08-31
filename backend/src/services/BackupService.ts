// src/services/BackupService.ts
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { s3Client } from '../utils/s3Client.js';

const execAsync = promisify(exec);
const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'my-n8n-files';

const BackupService = {
    async createDatabaseBackup() {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const fileName = `db-backup-${timestamp}.sql.gz`;
        const tempFilePath = path.join('/tmp', fileName);

        const dbUrl = process.env.DATABASE_URL;
        if (!dbUrl) throw new Error('DATABASE_URL is not defined in .env');

        try {
            console.log(`[BackupService] Creating database backup...`);

            const command = `pg_dump "${dbUrl}" | gzip > "${tempFilePath}"`;
            await execAsync(command);

            const fileStream = fs.createReadStream(tempFilePath);
            const s3Key = `backups/database/${fileName}`;

            await s3Client.send(
                new PutObjectCommand({
                    Bucket: BUCKET_NAME,
                    Key: s3Key,
                    Body: fileStream,
                    ContentType: 'application/gzip',
                })
            );

            console.log(`[BackupService] Backup successfully uploaded to S3: ${s3Key}`);

            fs.unlinkSync(tempFilePath);

            return { success: true, key: s3Key };
        } catch (error) {
            console.error('[BackupService] Backup failed:', error);
            if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
            throw error;
        }
    },
};

export default BackupService;
