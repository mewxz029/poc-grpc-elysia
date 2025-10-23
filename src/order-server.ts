import { Elysia, t } from "elysia";
import { openapi } from "@elysiajs/openapi";
import { OrderService } from "./order";

const inventoryServerUrl = process.env.INVENTORY_SERVER_URL || 'localhost:50051';
const port = parseInt(process.env.ORDER_PORT || '3000');

console.log(`🛒 Starting Order Service HTTP API on port ${port}`);
console.log(`🛒 Connecting to Inventory Service at ${inventoryServerUrl}`);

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

// Wait a moment for inventory service to be available if needed
setTimeout(() => {
  const orderService = new OrderService(inventoryServerUrl);

  const app = new Elysia()
    .use(openapi())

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

    .get("/", () => "🛒 Order Service API", {
      detail: {
        tags: ['Health'],
        summary: 'Service welcome message',
        description: 'Returns a simple welcome message for the Order Service API'
      }
    })

    .get("/health", () => ({
      status: "healthy",
      service: "order",
      inventoryConnection: inventoryServerUrl
    }), {
      detail: {
        tags: ['Health'],
        summary: 'Health check',
        description: 'Returns the health status of the order service and its connections'
      },
      response: t.Object({
        status: t.String({ description: 'Service health status' }),
        service: t.String({ description: 'Service name' }),
        inventoryConnection: t.String({ description: 'Inventory service connection URL' })
      })
    })

    .post("/orders", async ({ body }) => {
      try {
        const order = await orderService.createOrder(body.items);
        return order;
      } catch (err) {
        console.error('Error creating order:', err);
        throw new OrderCreationError("Failed to create order");
      }
    }, {
      detail: {
        tags: ['Orders'],
        summary: 'Create a new order',
        description: 'Creates a new order after validating inventory availability via gRPC'
      },
      body: t.Object({
        items: t.Array(t.Object({
          productId: t.String({
            description: 'Unique product identifier',
            example: 'product-1',
            error: 'Product ID is required'
          }),
          quantity: t.Number({
            minimum: 1,
            description: 'Quantity of items to order',
            example: 10,
            error: 'Quantity must be at least 1'
          })
        }), {
          minItems: 1,
          description: 'List of items to order',
          error: 'At least one item is required'
        })
      }),
      response: {
        200: t.Object({
          id: t.String({ description: 'Unique order identifier' }),
          items: t.Array(t.Object({
            productId: t.String({ description: 'Product identifier' }),
            quantity: t.Number({ description: 'Ordered quantity' })
          })),
          status: t.Union([
            t.Literal('pending'),
            t.Literal('confirmed'),
            t.Literal('failed')
          ], { description: 'Order status' }),
          createdAt: t.Date({ description: 'Order creation timestamp' }),
          message: t.Optional(t.String({ description: 'Status message' }))
        }),
        500: t.Object({
          error: t.String({ description: 'Error message' })
        })
      }
    })

    .get("/orders", () => {
      return orderService.getAllOrders();
    }, {
      detail: {
        tags: ['Orders'],
        summary: 'List all orders',
        description: 'Retrieves a list of all orders in the system'
      },
      response: t.Array(t.Object({
        id: t.String({ description: 'Unique order identifier' }),
        items: t.Array(t.Object({
          productId: t.String({ description: 'Product identifier' }),
          quantity: t.Number({ description: 'Ordered quantity' })
        })),
        status: t.Union([
          t.Literal('pending'),
          t.Literal('confirmed'),
          t.Literal('failed')
        ], { description: 'Order status' }),
        createdAt: t.Date({ description: 'Order creation timestamp' }),
        message: t.Optional(t.String({ description: 'Status message' }))
      }))
    })

    .get("/orders/:id", ({ params }) => {
      const order = orderService.getOrder(params.id);
      if (!order) {
        throw new OrderNotFoundError("Order not found");
      }
      return order;
    }, {
      detail: {
        tags: ['Orders'],
        summary: 'Get order by ID',
        description: 'Retrieves a specific order by its unique identifier'
      },
      params: t.Object({
        id: t.String({
          description: 'Unique order identifier',
          example: 'order-1234567890',
          error: 'Order ID is required'
        })
      }),
      response: {
        200: t.Object({
          id: t.String({ description: 'Unique order identifier' }),
          items: t.Array(t.Object({
            productId: t.String({ description: 'Product identifier' }),
            quantity: t.Number({ description: 'Ordered quantity' })
          })),
          status: t.Union([
            t.Literal('pending'),
            t.Literal('confirmed'),
            t.Literal('failed')
          ], { description: 'Order status' }),
          createdAt: t.Date({ description: 'Order creation timestamp' }),
          message: t.Optional(t.String({ description: 'Status message' }))
        }),
        404: t.Object({
          error: t.String({ description: 'Error message' })
        })
      }
    })

    .post("/check-stock", async ({ body }) => {
      try {
        const result = await orderService.checkSingleItemStock(body.productId, body.quantity);
        return result;
      } catch (err) {
        console.error('Error checking stock:', err);
        throw new StockCheckError("Failed to check stock");
      }
    }, {
      detail: {
        tags: ['Inventory'],
        summary: 'Check product stock',
        description: 'Checks the availability of a specific product via gRPC call to inventory service'
      },
      body: t.Object({
        productId: t.String({
          description: 'Unique product identifier to check',
          example: 'product-1',
          error: 'Product ID is required'
        }),
        quantity: t.Number({
          minimum: 1,
          description: 'Quantity to check availability for',
          example: 5,
          error: 'Quantity must be at least 1'
        })
      }),
      response: {
        200: t.Object({
          available: t.Boolean({ description: 'Whether the requested quantity is available' }),
          availableQuantity: t.Number({ description: 'Total quantity available in inventory' }),
          message: t.String({ description: 'Descriptive message about availability' })
        }),
        500: t.Object({
          error: t.String({ description: 'Error message' })
        })
      }
    })

    .listen(port);

  console.log(`🛒 Order Service HTTP API running at ${app.server?.hostname}:${app.server?.port}`);

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('🛒 Order Service: Shutting down...');
    orderService.disconnect();
    process.exit(0);
  });

  process.on('SIGINT', () => {
    console.log('🛒 Order Service: Shutting down...');
    orderService.disconnect();
    process.exit(0);
  });

}, 1000);
