import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { Elysia } from "elysia";
import { openapi } from "@elysiajs/openapi";
import { startInventoryServer } from '../src/inventory';
import * as grpc from '@grpc/grpc-js';

// We'll test the API by creating a similar setup to order-server.ts
describe('Order HTTP API', () => {
  let inventoryServer: grpc.Server;
  let app: Elysia;
  const testInventoryPort = 50054;
  const testOrderPort = 3001;

  beforeAll(async () => {
    // Start inventory server
    inventoryServer = startInventoryServer(testInventoryPort);

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 500));

    // Dynamically import the modules to avoid circular dependencies
    const { OrderService } = await import('../src/order');
    const { t } = await import('elysia');

    const orderService = new OrderService(`localhost:${testInventoryPort}`);

    // Custom error classes
    class OrderCreationError extends Error {
      constructor(message: string) {
        super(message);
        this.name = 'OrderCreationError';
      }
    }

    class StockCheckError extends Error {
      constructor(message: string) {
        super(message);
        this.name = 'StockCheckError';
      }
    }

    class OrderNotFoundError extends Error {
      constructor(message: string) {
        super(message);
        this.name = 'OrderNotFoundError';
      }
    }

    // Create test app similar to order-server.ts
    app = new Elysia()
      .use(openapi({
        openapi: '3.0.0',
        info: {
          title: 'Order Service API (Test)',
          version: '1.0.0'
        }
      }))
      .error({
        OrderCreationError,
        StockCheckError,
        OrderNotFoundError
      })

      .onError(({ code, error, set }) => {
        switch (code) {
          case 'OrderCreationError':
            set.status = 500;
            return { error: error.message };
          case 'StockCheckError':
            set.status = 500;
            return { error: error.message };
          case 'OrderNotFoundError':
            set.status = 404;
            return { error: error.message };
          default:
            set.status = 500;
            return { error: 'Internal server error' };
        }
      })

      .get("/health", () => ({
        status: "healthy",
        service: "order"
      }))

      .post("/orders", async ({ body }) => {
        try {
          const order = await orderService.createOrder(body.items);
          return order;
        } catch (err) {
          throw new OrderCreationError("Failed to create order");
        }
      }, {
        body: t.Object({
          items: t.Array(t.Object({
            productId: t.String(),
            quantity: t.Number({ minimum: 1 })
          }), { minItems: 1 })
        })
      })

      .get("/orders", () => {
        return orderService.getAllOrders();
      })

      .get("/orders/:id", ({ params }) => {
        const order = orderService.getOrder(params.id);
        if (!order) {
          throw new OrderNotFoundError("Order not found");
        }
        return order;
      }, {
        params: t.Object({
          id: t.String()
        })
      })

      .post("/check-stock", async ({ body }) => {
        try {
          const result = await orderService.checkSingleItemStock(body.productId, body.quantity);
          return result;
        } catch (err) {
          throw new StockCheckError("Failed to check stock");
        }
      }, {
        body: t.Object({
          productId: t.String(),
          quantity: t.Number({ minimum: 1 })
        })
      });

    // Wait for order service to connect
    await new Promise(resolve => setTimeout(resolve, 500));
  });

  afterAll(async () => {
    if (inventoryServer) {
      inventoryServer.forceShutdown();
    }
  });

  it('should return health status', async () => {
    const response = await app.handle(new Request('http://localhost/health'));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe('healthy');
    expect(data.service).toBe('order');
  });

  it('should create order via API', async () => {
    const orderData = {
      items: [
        { productId: 'product-1', quantity: 10 },
        { productId: 'product-2', quantity: 5 }
      ]
    };

    const response = await app.handle(
      new Request('http://localhost/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
    );

    const order = await response.json();

    expect(response.status).toBe(200);
    expect(order.id).toBeDefined();
    expect(order.items).toEqual(orderData.items);
    expect(order.status).toBe('confirmed');
  });

  it('should fail order with insufficient stock via API', async () => {
    const orderData = {
      items: [
        { productId: 'product-4', quantity: 1 } // This product has 0 stock
      ]
    };

    const response = await app.handle(
      new Request('http://localhost/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
    );

    const order = await response.json();

    expect(response.status).toBe(200);
    expect(order.status).toBe('failed');
  });

  it('should handle validation errors appropriately', async () => {
    const invalidData = {
      // Missing items array
    };

    const response = await app.handle(
      new Request('http://localhost/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invalidData)
      })
    );

    // Validation errors are handled by Elysia and may return different status codes
    expect(response.status).toBeGreaterThanOrEqual(400);
  });

  it('should check stock via API', async () => {
    const stockData = {
      productId: 'product-1',
      quantity: 10
    };

    const response = await app.handle(
      new Request('http://localhost/check-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stockData)
      })
    );

    const result = await response.json();

    expect(response.status).toBe(200);
    expect(result.available).toBe(true);
    expect(result.availableQuantity).toBe(100);
  });

  it('should get all orders via API', async () => {
    const response = await app.handle(new Request('http://localhost/orders'));
    const orders = await response.json();

    expect(response.status).toBe(200);
    expect(Array.isArray(orders)).toBe(true);
  });

  it('should return 404 for non-existent order', async () => {
    const response = await app.handle(new Request('http://localhost/orders/non-existent'));

    expect(response.status).toBe(404);
    const error = await response.json();
    expect(error.error).toBe('Order not found');
  });

  it('should serve OpenAPI documentation', async () => {
    const response = await app.handle(new Request('http://localhost/openapi'));

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
  });

  it('should serve OpenAPI JSON spec', async () => {
    const response = await app.handle(new Request('http://localhost/openapi/json'));
    const spec = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(spec.openapi).toMatch(/^3\.0\.\d+$/);
    expect(spec.info.title).toBeDefined();
    expect(spec.paths).toBeDefined();
    expect(spec.paths['/orders']).toBeDefined();
    expect(spec.paths['/check-stock']).toBeDefined();
  });
});