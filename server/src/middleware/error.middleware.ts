import { Request, Response, NextFunction } from 'express';

export function errorMiddleware(err: any, req: Request, res: Response, next: NextFunction) {
  console.error('\n[ErrorMiddleware] ===== ERROR CAUGHT =====');
  console.error('[ErrorMiddleware] Time:', new Date().toISOString());
  console.error('[ErrorMiddleware] Route:', req.method, req.originalUrl);
  console.error('[ErrorMiddleware] Error name:', err.name || 'N/A');
  console.error('[ErrorMiddleware] Error message:', err.message || 'N/A');
  console.error('[ErrorMiddleware] Error stack:', err.stack || 'N/A');

  // Log request body partially for debugging (avoid huge base64)
  if (req.body) {
    const bodyLog: any = {};
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string' && req.body[key].length > 100) {
        bodyLog[key] = `${req.body[key].substring(0, 50)}... (${req.body[key].length} chars)`;
      } else {
        bodyLog[key] = req.body[key];
      }
    });
    console.error('[ErrorMiddleware] Request body:', JSON.stringify(bodyLog));
  }

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error('[ErrorMiddleware] Response status:', status);
  console.error('[ErrorMiddleware] ===== ERROR END =====\n');

  res.status(status).json({
    success: false,
    error: message,
  });
}
