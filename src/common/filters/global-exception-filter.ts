import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { Error as MongooseError } from 'mongoose';
import { MongoServerError } from 'mongodb';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);
  private readonly isProd: boolean;

  constructor(private readonly configService: ConfigService) {
    this.isProd = this.configService.get<string>('NODE_ENV') === 'production';
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType() !== 'http') return;

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let stack: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      stack = exception.stack;

      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null && 'message' in res) {
        const resObj = res as Record<string, unknown>;
        message =
          typeof resObj.message === 'string' || Array.isArray(resObj.message)
            ? (resObj.message as string | string[])
            : JSON.stringify(resObj.message);
      } else {
        message = JSON.stringify(res);
      }
    } else if (exception instanceof MongoServerError) {
      stack = exception.stack;

      //handles duplicates
      if (exception.code === 11000) {
        status = HttpStatus.BAD_REQUEST; // bad request or conflict works here both are okay
        const field = Object.keys(exception.keyValue ?? {})[0] ?? 'field';
        const friendlyField = field === 'slug' ? 'English Name' : field; // just a friendly msg for dup slug
        message = `${friendlyField} already exists`;
      }
    } else if (exception instanceof MongooseError.ValidationError) {
      status = HttpStatus.BAD_REQUEST;
      stack = exception.stack;
      message = Object.values(exception.errors).map((e) => e.message);
    } else if (exception instanceof MongooseError.CastError) {
      status = HttpStatus.BAD_REQUEST;
      stack = exception.stack;
      message = `Invalid value for field '${exception.path}'`;
    } else if (exception instanceof MongooseError.DocumentNotFoundError) {
      status = HttpStatus.NOT_FOUND;
      stack = exception.stack;
      message = 'Document not found';
    } else if (exception instanceof Error) {
      stack = exception.stack;
      if (!this.isProd) {
        message = exception.message;
      }
    }

    this.logger.error(
      `[${request.method}] ${request.url} - ${status}`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    const baseResponse = {
      success: false,
      statusCode: status,
      path: request.url,
      timestamp: new Date().toISOString(),
      message,
    };

    response
      .status(status)
      .json(this.isProd ? baseResponse : { ...baseResponse, stack });
  }
}
