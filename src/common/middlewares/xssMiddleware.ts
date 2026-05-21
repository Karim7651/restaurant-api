import { Request, Response, NextFunction } from 'express';
import { sanitize } from '../utils/sanitize.util';
export function xssMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  req.body = sanitize(req.body);
  req.params = sanitize(req.params) as typeof req.params;
  next();
}
