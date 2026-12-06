import { createServer, type Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LangflowClient } from '../../services/langflow-client';

// Langflow 1.13.5 rejects a flow file upload with 422 unless the multipart
// boundary matches [\w-]{1,70} and the body starts with --boundary and ends
// with --boundary-- (optionally followed by CRLF).
function assertLangflowUploadBoundary(contentType: string, body: Buffer): void {
  expect(contentType).toContain('multipart/form-data');
  expect(contentType).toContain('boundary=');
  const boundary = contentType.split('boundary=').pop()!.trim();
  expect(boundary).toMatch(/^[\w-]{1,70}$/);
  const text = body.toString('latin1');
  const end = `--${boundary}--`;
  expect(text.startsWith(`--${boundary}`)).toBe(true);
  expect(text.endsWith(end) || text.endsWith(`${end}\r\n`)).toBe(true);
}

describe('flow file upload multipart over HTTP', () => {
  let fixture: Server;
  let client: LangflowClient;
  let received: { path: string; contentType: string; body: Buffer };

  beforeEach(async () => {
    fixture = createServer((request, response) => {
      const chunks: Buffer[] = [];
      request.on('data', chunk => chunks.push(chunk));
      request.on('end', () => {
        received = {
          path: request.url!,
          contentType: request.headers['content-type'] ?? '',
          body: Buffer.concat(chunks)
        };
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ flowId: 'flow-1', file_path: 'flow-1/notes.txt' }));
      });
    });
    await new Promise<void>((resolve) => fixture.listen(0, '127.0.0.1', resolve));
    const address = fixture.address();
    if (!address || typeof address === 'string') throw new Error('Missing fixture port');
    client = new LangflowClient({
      baseUrl: `http://127.0.0.1:${address.port}`,
      apiKey: 'upload-wire-fixture-only',
      timeout: 2_000
    });
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => fixture.close(error => error ? reject(error) : resolve()));
  });

  it('sends a file field inside a boundary Langflow accepts', async () => {
    await client.uploadFile({ flow_id: 'flow-1', file: Buffer.from('hello'), file_name: 'notes.txt' });
    expect(received.path).toBe('/api/v1/files/upload/flow-1');
    assertLangflowUploadBoundary(received.contentType, received.body);
    expect(received.body.toString()).toContain('name="file"; filename="notes.txt"');
  });

  it('sends the legacy upload in the same accepted shape', async () => {
    await client.uploadFlowFileLegacy('flow-1', Buffer.from('hello'), 'notes.txt');
    expect(received.path).toBe('/api/v1/upload/flow-1');
    assertLangflowUploadBoundary(received.contentType, received.body);
  });
});
