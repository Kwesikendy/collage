import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createNeonApiMiddleware } from '../../src/server/api-middleware.ts';

const middleware = createNeonApiMiddleware();

export const config = {
  path: '/api/*',
};

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const bodyBuffer =
    req.method !== 'GET' && req.method !== 'HEAD'
      ? Buffer.from(await req.arrayBuffer())
      : Buffer.alloc(0);

  const nodeReq = new EventEmitter() as IncomingMessage;
  nodeReq.url = `${url.pathname}${url.search}`;
  nodeReq.method = req.method;
  nodeReq.headers = Object.fromEntries(req.headers.entries());

  return new Promise<Response>((resolve) => {
    const responseHeaders = new Headers();
    let statusCode = 200;
    const chunks: Buffer[] = [];
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      const body = Buffer.concat(chunks);
      resolve(
        new Response(body.length > 0 ? body : null, {
          status: statusCode,
          headers: responseHeaders,
        }),
      );
    };

    const nodeRes = {
      get statusCode() {
        return statusCode;
      },
      set statusCode(code: number) {
        statusCode = code;
      },
      setHeader(name: string, value: string | string[]) {
        if (Array.isArray(value)) {
          responseHeaders.delete(name);
          for (const v of value) responseHeaders.append(name, v);
        } else {
          responseHeaders.set(name, String(value));
        }
        return nodeRes;
      },
      end(chunk?: string | Buffer | Uint8Array) {
        if (chunk !== undefined && chunk !== null) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        }
        finish();
        return nodeRes;
      },
    } as unknown as ServerResponse;

    void middleware(nodeReq, nodeRes, () => {
      statusCode = 404;
      responseHeaders.set('Content-Type', 'application/json; charset=utf-8');
      chunks.push(Buffer.from(JSON.stringify({ error: 'Not found' })));
      finish();
    });

    queueMicrotask(() => {
      if (bodyBuffer.length > 0) {
        nodeReq.emit('data', bodyBuffer);
      }
      nodeReq.emit('end');
    });
  });
}
