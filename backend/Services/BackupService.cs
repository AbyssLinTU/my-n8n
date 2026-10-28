using System.Diagnostics;
using Amazon.S3.Model;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Services;

public class BackupService
{
    public async Task CreateDatabaseBackupAsync()
    {
        var timestamp = DateTime.UtcNow.ToString("yyyy-MM-ddTHH-mm-ss-fffZ");
        var fileName = $"db-backup-{timestamp}.sql.gz";
        var tempFilePath = Path.Combine(Path.GetTempPath(), fileName);

        var dbUrl = Environment.GetEnvironmentVariable("DATABASE_URL");
        if (string.IsNullOrEmpty(dbUrl))
        {
            return;
        }

        var bucketName = Environment.GetEnvironmentVariable("R2_BUCKET_NAME") ?? "my-n8n-files";

        try
        {
            Console.WriteLine("[BackupService] Creating database backup...");

            var cleanDbUrl = dbUrl.Split('?')[0];
            var psi = new ProcessStartInfo
            {
                FileName = "/bin/sh",
                Arguments = $"-c \"pg_dump \\\"{cleanDbUrl}\\\" | gzip > \\\"{tempFilePath}\\\"\"",
                RedirectStandardError = true,
                UseShellExecute = false
            };

            using var process = Process.Start(psi);
            if (process != null)
            {
                await process.WaitForExitAsync();
                if (process.ExitCode != 0)
                {
                    var err = await process.StandardError.ReadToEndAsync();
                    throw new Exception($"pg_dump exited with code {process.ExitCode}: {err}");
                }
            }

            var s3Key = $"backups/database/{fileName}";
            using var s3Client = ConfigHelper.CreateS3Client();
            await using var fileStream = File.OpenRead(tempFilePath);

            await s3Client.PutObjectAsync(new PutObjectRequest
            {
                BucketName = bucketName,
                Key = s3Key,
                InputStream = fileStream,
                ContentType = "application/gzip",
                DisablePayloadSigning = true
            });

            Console.WriteLine($"[BackupService] Backup successfully uploaded to S3: {s3Key}");
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"[BackupService] Backup failed: {ex.Message}");
        }
        finally
        {
            if (File.Exists(tempFilePath))
            {
                File.Delete(tempFilePath);
            }
        }
    }
}
