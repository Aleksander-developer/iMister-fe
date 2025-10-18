import 'zone.js/node';

import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr/node';
import express, { Request, Response, NextFunction } from 'express';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import AppServerModule from './main.server';

// Funzione per creare e configurare l'app Express
export function app(): express.Express {
  const server = express();
  const distFolder = join(process.cwd(), 'dist/app/browser');
  const indexHtml = existsSync(join(distFolder, 'index.original.html'))
    ? join(distFolder, 'index.original.html')
    : join(distFolder, 'index.html');

  const commonEngine = new CommonEngine();

  server.set('view engine', 'html');
  server.set('views', distFolder);

  // Esempio middleware con tipizzazione
  server.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`[${req.method}] ${req.url}`);
    next();
  });

  // Endpoint REST di esempio (puoi sostituirlo con le tue API)
  server.get('/api/ping', (req: Request, res: Response) => {
    res.json({ message: 'pong 🏓' });
  });

  // Servire file statici
  server.use(
    express.static(distFolder, {
      maxAge: '1y',
      index: false,
    }),
  );

  // Tutte le altre rotte passano dal motore SSR Angular
  server.use((req: Request, res: Response, next: NextFunction) => {
    const { protocol, originalUrl, baseUrl, headers } = req;

    commonEngine
      .render({
        bootstrap: AppServerModule,
        documentFilePath: indexHtml,
        url: `${protocol}://${headers.host}${originalUrl}`,
        publicPath: distFolder,
        providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
      })
      .then((html) => res.send(html))
      .catch((err) => next(err));
  });

  return server;
}

// Funzione di avvio del server
function run(): void {
  const port = process.env['PORT'] || 4000;

  const server = app();
  server.listen(port, (error?: Error) => {
    if (error) {
      console.error('❌ Errore all’avvio del server:', error);
    } else {
      console.log(`✅ Node Express SSR server in ascolto su http://localhost:${port}`);
    }
  });
}

// Esegue il server solo se il modulo non è importato (ma eseguito direttamente)
declare const __non_webpack_require__: NodeRequire;
const mainModule = __non_webpack_require__.main;
const moduleFilename = (mainModule && mainModule.filename) || '';

if (moduleFilename === __filename || moduleFilename.includes('iisnode')) {
  run();
}

export default AppServerModule;

