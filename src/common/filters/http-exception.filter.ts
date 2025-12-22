import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Injectable
} from '@nestjs/common';
import { Response } from "express";
import { mongoExceptionMapper } from "../exceptions/mongo-exception.mapper";

@Injectable()
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest();

        // 🔥 Mongo hatalarını burada map et
        try {
            mongoExceptionMapper(exception);
        } catch (mapped) {
            exception = mapped;
        }

        const status =
            exception instanceof HttpException
                ? exception.getStatus()
                : HttpStatus.INTERNAL_SERVER_ERROR;

        const exceptionResponse =
            exception instanceof HttpException
                ? exception.getResponse()
                : { message: exception.message };

        const message =
            typeof exceptionResponse === "string"
                ? exceptionResponse
                : exceptionResponse["message"];

        const errors =
            typeof exceptionResponse === "object"
                ? exceptionResponse["errors"] ?? null
                : null;

        const payload = {
            success: false,
            statusCode: status,
            message,
            errors,
            path: request.url,
            method: request.method,
            timestamp: new Date().toISOString(),
        };

        // DEV log
        console.error('[Exception]', exception);

        response.status(status).json(payload);
    }
}