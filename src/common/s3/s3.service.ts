import { Injectable, Inject, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { S3_CLIENT } from './s3.constants.js';

@Injectable()
export class S3Service {
    private readonly bucketName: string;

    constructor(
        @Inject(S3_CLIENT) private readonly s3Client: S3Client,
        private readonly configService: ConfigService,
    ) {
        this.bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME')!;
    }

    /**
     * Generates a presigned URL for uploading a file (PUT)
     * @param key The S3 object key (path)
     * @param contentType The MIME type of the file
     * @param expiresInSeconds Duration in seconds for the URL validity (default: 300)
     */
    async getPresignedUrlForUpload(key: string, contentType: string, expiresInSeconds = 300): Promise<string> {
        try {
            const command = new PutObjectCommand({
                Bucket: this.bucketName,
                Key: key,
                ContentType: contentType,
                // ACL: 'public-read', // Uncomment if you want public read access and bucket policy allows it
            });

            return await getSignedUrl(this.s3Client, command, { expiresIn: expiresInSeconds });
        } catch (error) {
            console.error('Error generating upload presigned URL:', error);
            throw new InternalServerErrorException('Could not generate upload URL');
        }
    }

    /**
     * Generates a presigned URL for reading a file (GET)
     * Useful if the bucket is private
     * @param key The S3 object key
     * @param expiresInSeconds Validity duration
     */
    async getPresignedUrlForRead(key: string, expiresInSeconds = 3600): Promise<string> {
        try {
            const command = new GetObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            });

            return await getSignedUrl(this.s3Client, command, { expiresIn: expiresInSeconds });
        } catch (error) {
            console.error('Error generating read presigned URL:', error);
            throw new InternalServerErrorException('Could not generate read URL');
        }
    }

    /**
     * Deletes an object from S3
     * @param key The S3 object key
     */
    async deleteObject(key: string): Promise<void> {
        try {
            const command = new DeleteObjectCommand({
                Bucket: this.bucketName,
                Key: key,
            });

            await this.s3Client.send(command);
        } catch (error) {
            console.error('Error deleting object from S3:', error);
            // We often don't want to throw here to avoid blocking DB cleanups, but logging is essential.
        }
    }
}
