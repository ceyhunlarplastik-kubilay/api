import { Module, Global } from '@nestjs/common';
import { S3Client } from '@aws-sdk/client-s3';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { S3Service } from './s3.service.js';
import { S3_CLIENT } from './s3.constants.js';

@Global()
@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: S3_CLIENT,
            useFactory: (configService: ConfigService) => {
                return new S3Client({
                    region: configService.get<string>('AWS_REGION'),
                    credentials: {
                        accessKeyId: configService.get<string>('AWS_ACCESS_KEY_ID')!,
                        secretAccessKey: configService.get<string>('AWS_SECRET_ACCESS_KEY')!,
                    },
                });
            },
            inject: [ConfigService],
        },
        S3Service,
    ],
    exports: [S3Service],
})
export class S3Module { }
