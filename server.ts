import path from 'path';
import { Request, Response } from 'express';
import { app, bootstrapInitialState } from './server/app';

const PORT = 3000;

bootstrapInitialState();

// INTEGRATE VITE DEV / PROD SERVER
async function setupVite() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const express = (await import('express')).default;
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response, next: any) => {
      if (req.originalUrl.startsWith('/v1')) return next();
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Qeloma Shift server running on http://0.0.0.0:${PORT}`);
  });
});
