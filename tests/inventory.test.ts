import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import { startInventoryServer } from '../src/inventory';
import { ProtoGrpcType } from '../src/generated/inventory';

describe('Inventory gRPC Service', () => {
  let server: grpc.Server;
  let client: any;
  const testPort = 50052; // Use different port for testing

  beforeAll(async () => {
    // Start inventory server
    server = startInventoryServer(testPort);

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 500));

    // Create client
    const PROTO_PATH = path.join(__dirname, '..', 'proto', 'inventory.proto');
    const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
      keepCase: false, // Convert to camelCase to match generated types
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true,
    });

    const inventoryProto = grpc.loadPackageDefinition(packageDefinition) as unknown as ProtoGrpcType;
    client = new inventoryProto.inventory.InventoryService(
      `localhost:${testPort}`,
      grpc.credentials.createInsecure()
    );
  });

  afterAll(async () => {
    if (client) {
      client.close();
    }
    if (server) {
      server.forceShutdown();
    }
  });

  it('should check stock for available product', (done) => {
    const request = {
      productId: 'product-1',
      quantity: 10
    };

    client.checkStock(request, (error: any, response: any) => {
      expect(error).toBeNull();
      expect(response).toBeDefined();
      expect(response.available).toBe(true);
      expect(response.availableQuantity).toBe(100);
      expect(response.message).toContain('Stock available');
      done();
    });
  });

  it('should check stock for unavailable quantity', (done) => {
    const request = {
      productId: 'product-1',
      quantity: 150 // More than available (100)
    };

    client.checkStock(request, (error: any, response: any) => {
      expect(error).toBeNull();
      expect(response).toBeDefined();
      expect(response.available).toBe(false);
      expect(response.availableQuantity).toBe(100);
      expect(response.message).toContain('Insufficient stock');
      done();
    });
  });

  it('should check stock for non-existent product', (done) => {
    const request = {
      productId: 'non-existent',
      quantity: 1
    };

    client.checkStock(request, (error: any, response: any) => {
      expect(error).toBeNull();
      expect(response).toBeDefined();
      expect(response.available).toBe(false);
      expect(response.availableQuantity).toBe(0);
      done();
    });
  });

  it('should check multiple stock items', (done) => {
    const request = {
      items: [
        { productId: 'product-1', quantity: 10 },
        { productId: 'product-2', quantity: 20 },
        { productId: 'product-4', quantity: 1 } // This one has 0 stock
      ]
    };

    client.checkMultipleStock(request, (error: any, response: any) => {
      expect(error).toBeNull();
      expect(response).toBeDefined();
      expect(response.allAvailable).toBe(false);
      expect(response.results).toHaveLength(3);

      // Check first item (available)
      expect(response.results[0].available).toBe(true);
      expect(response.results[0].productId).toBe('product-1');

      // Check third item (unavailable)
      expect(response.results[2].available).toBe(false);
      expect(response.results[2].productId).toBe('product-4');

      done();
    });
  });

  it('should check multiple stock items - all available', (done) => {
    const request = {
      items: [
        { productId: 'product-1', quantity: 10 },
        { productId: 'product-2', quantity: 20 }
      ]
    };

    client.checkMultipleStock(request, (error: any, response: any) => {
      expect(error).toBeNull();
      expect(response).toBeDefined();
      expect(response.allAvailable).toBe(true);
      expect(response.results).toHaveLength(2);
      expect(response.message).toBe('All items are available');
      done();
    });
  });
});