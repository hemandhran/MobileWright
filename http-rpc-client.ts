/**
 * http-rpc-client.ts
 * ------------------
 * HTTP-based JSON-RPC 2.0 transport for mobilecli servers that expose
 * an HTTP endpoint instead of (or alongside) WebSocket.
 *
 * mobilecli v0.3.x serves a plain HTTP/JSON-RPC API on its listen port.
 * The default @mobilewright/driver-mobilecli RpcClient attempts WebSocket
 * upgrade, which fails with "Unexpected server response: 200" because
 * the server returns HTTP 200 + {"status":"ok"} instead of upgrading.
 *
 * This module provides a drop-in HTTP alternative that sends each
 * JSON-RPC request as an HTTP POST with Content-Type: application/json.
 */

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id: number;
  method: string;
  params?: Record<string, unknown>;
}

interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: number;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export class HttpRpcError extends Error {
  constructor(
    message: string,
    public readonly code: number,
    public readonly data?: unknown,
  ) {
    super(message);
    this.name = 'HttpRpcError';
  }
}

export class HttpRpcClient {
  private nextId = 1;
  private connected = false;

  constructor(
    private readonly baseUrl: string,
    private readonly requestTimeout = 30_000,
  ) {}

  /**
   * "Connect" — for HTTP this just verifies the server is reachable by
   * sending a GET to the root and confirming a 200 response.
   */
  async connect(): Promise<void> {
    if (this.connected) return;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.requestTimeout);

    try {
      const res = await fetch(this.baseUrl, { signal: controller.signal });
      if (!res.ok) {
        throw new Error(
          `Server at ${this.baseUrl} returned ${res.status} ${res.statusText}`,
        );
      }
      this.connected = true;
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error(`Connection to ${this.baseUrl} timed out`);
      }
      throw new Error(
        `Failed to connect to ${this.baseUrl}: ${err instanceof Error ? err.message : err}`,
      );
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Send a JSON-RPC 2.0 call over HTTP POST.
   */
  async call<T = unknown>(
    method: string,
    params?: Record<string, unknown>,
  ): Promise<T> {
    if (!this.connected) {
      await this.connect();
    }

    const id = this.nextId++;
    const request: JsonRpcRequest = {
      jsonrpc: '2.0',
      id,
      method,
      ...(params !== undefined && { params }),
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.requestTimeout);

    try {
      const res = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(
          `HTTP ${res.status} ${res.statusText} from ${this.baseUrl}`,
        );
      }

      const response: JsonRpcResponse = await res.json() as JsonRpcResponse;

      if (response.error) {
        const detail =
          typeof response.error.data === 'string'
            ? response.error.data
            : response.error.message;
        throw new HttpRpcError(detail, response.error.code, response.error.data);
      }

      return response.result as T;
    } catch (err: unknown) {
      if (err instanceof HttpRpcError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new Error(
          `RPC call "${method}" timed out after ${this.requestTimeout}ms`,
        );
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async disconnect(): Promise<void> {
    this.connected = false;
  }

  get isConnected(): boolean {
    return this.connected;
  }
}
