import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { OrderService } from '../src/order';
import { startInventoryServer } from '../src/inventory';
import * as grpc from '@grpc/grpc-js';

describe('Order Service', () => {
  let inventoryServer: grpc.Server;
  let orderService: OrderService;
  const testPort = 50053; // Use different port for testing

  beforeAll(async () => {
    // Start inventory server
    inventoryServer = startInventoryServer(testPort);

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 500));

    // Create order service
    orderService = new OrderService(`localhost:${testPort}`);

    // Wait for client to connect
    await new Promise(resolve => setTimeout(resolve, 500));
  });

  afterAll(async () => {
    if (orderService) {
      orderService.disconnect();
    }
    if (inventoryServer) {
      inventoryServer.forceShutdown();
    }
  });

  it('should create order with available items', async () => {
    const items = [
      { productId: 'product-1', quantity: 10 },
      { productId: 'product-2', quantity: 5 }
    ];

    const order = await orderService.createOrder(items);

    expect(order).toBeDefined();
    expect(order.id).toBeDefined();
    expect(order.items).toEqual(items);
    expect(order.status).toBe('confirmed');
    expect(order.createdAt).toBeInstanceOf(Date);
  });

  it('should fail order with insufficient stock', async () => {
    const items = [
      { productId: 'product-1', quantity: 10 },
      { productId: 'product-4', quantity: 1 } // This product has 0 stock
    ];

    const order = await orderService.createOrder(items);

    expect(order).toBeDefined();
    expect(order.id).toBeDefined();
    expect(order.items).toEqual(items);
    expect(order.status).toBe('failed');
    expect(order.message).toContain('not available');
  });

  it('should fail order with excessive quantity', async () => {
    const items = [
      { productId: 'product-1', quantity: 200 } // More than available (100)
    ];

    const order = await orderService.createOrder(items);

    expect(order).toBeDefined();
    expect(order.status).toBe('failed');
  });

  it('should check single item stock', async () => {
    const result = await orderService.checkSingleItemStock('product-1', 10);

    expect(result).toBeDefined();
    expect(result.available).toBe(true);
    expect(result.availableQuantity).toBe(100);
    expect(result.message).toContain('Stock available');
  });

  it('should check single item stock - insufficient', async () => {
    const result = await orderService.checkSingleItemStock('product-1', 150);

    expect(result).toBeDefined();
    expect(result.available).toBe(false);
    expect(result.availableQuantity).toBe(100);
    expect(result.message).toContain('Insufficient stock');
  });

  it('should retrieve created orders', async () => {
    // Create a test order first
    const items = [{ productId: 'product-1', quantity: 5 }];
    const order = await orderService.createOrder(items);

    // Get all orders
    const orders = orderService.getAllOrders();
    expect(orders).toBeDefined();
    expect(Array.isArray(orders)).toBe(true);
    expect(orders.length).toBeGreaterThan(0);

    // Get specific order
    const retrievedOrder = orderService.getOrder(order.id);
    expect(retrievedOrder).toBeDefined();
    expect(retrievedOrder?.id).toBe(order.id);
    expect(retrievedOrder?.status).toBe(order.status);
  });

  it('should return undefined for non-existent order', () => {
    const order = orderService.getOrder('non-existent-id');
    expect(order).toBeUndefined();
  });
});