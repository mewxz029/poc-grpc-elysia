import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import { ProtoGrpcType } from './generated/inventory';
import type { InventoryServiceHandlers } from './generated/inventory/InventoryService';
import type { CheckStockRequest__Output } from './generated/inventory/CheckStockRequest';
import type { CheckStockResponse } from './generated/inventory/CheckStockResponse';
import type { CheckMultipleStockRequest__Output } from './generated/inventory/CheckMultipleStockRequest';
import type { CheckMultipleStockResponse } from './generated/inventory/CheckMultipleStockResponse';
import type { OrderItem__Output } from './generated/inventory/OrderItem';
import type { StockResult } from './generated/inventory/StockResult';

// Mock inventory data
const inventory: Record<string, number> = {
  'product-1': 100,
  'product-2': 50,
  'product-3': 25,
  'product-4': 0,
  'product-5': 200,
};

const PROTO_PATH = path.join(__dirname, '..', 'proto', 'inventory.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: false, // Convert to camelCase to match generated types
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const inventoryProto = grpc.loadPackageDefinition(packageDefinition) as unknown as ProtoGrpcType;

// Implement the inventory service with proper types
const inventoryService: InventoryServiceHandlers = {
  CheckStock: (
    call: grpc.ServerUnaryCall<CheckStockRequest__Output, CheckStockResponse>,
    callback: grpc.sendUnaryData<CheckStockResponse>
  ) => {
    const { productId, quantity } = call.request;
    console.log(`📦 Inventory: Checking stock for ${productId}, requested quantity: ${quantity}`);

    const availableQuantity = inventory[productId || ''] || 0;
    const available = availableQuantity >= (quantity || 0);

    console.log(`📦 Inventory: Product ${productId} - Available: ${availableQuantity}, Requested: ${quantity}, Can fulfill: ${available}`);

    const response: CheckStockResponse = {
      available,
      availableQuantity,
      message: available
        ? `Stock available for ${productId}`
        : `Insufficient stock for ${productId}. Available: ${availableQuantity}, Requested: ${quantity}`
    };

    callback(null, response);
  },

  CheckMultipleStock: (
    call: grpc.ServerUnaryCall<CheckMultipleStockRequest__Output, CheckMultipleStockResponse>,
    callback: grpc.sendUnaryData<CheckMultipleStockResponse>
  ) => {
    const { items } = call.request;
    console.log(`📦 Inventory: Checking stock for multiple items:`, items);

    const results: StockResult[] = (items || []).map((item: OrderItem__Output) => {
      const { productId, quantity } = item;
      const availableQuantity = inventory[productId || ''] || 0;
      const available = availableQuantity >= (quantity || 0);

      console.log(`📦 Inventory: Product ${productId} - Available: ${availableQuantity}, Requested: ${quantity}, Can fulfill: ${available}`);

      return {
        productId,
        available,
        availableQuantity,
        requestedQuantity: quantity
      };
    });

    const allAvailable = results.every(result => result.available);
    const unavailableItems = results.filter(result => !result.available);

    const response: CheckMultipleStockResponse = {
      allAvailable,
      results,
      message: allAvailable
        ? 'All items are available'
        : `Some items are not available: ${unavailableItems.map(item => item.productId).join(', ')}`
    };

    console.log(`📦 Inventory: Multiple stock check result - All available: ${allAvailable}`);
    callback(null, response);
  }
};

export function startInventoryServer(port: number = 50051) {
  const server = new grpc.Server();

  server.addService(inventoryProto.inventory.InventoryService.service, inventoryService);

  server.bindAsync(
    `localhost:${port}`,
    grpc.ServerCredentials.createInsecure(),
    (err, boundPort) => {
      if (err) {
        console.error('📦 Inventory Server failed to start:', err);
        return;
      }

      console.log(`📦 Inventory gRPC Server running on port ${boundPort}`);
      // server.start() is no longer needed and deprecated
    }
  );

  return server;
}

// Start the server if this file is run directly
if (import.meta.main) {
  const port = parseInt(process.env.INVENTORY_PORT || '50051');
  console.log(`📦 Starting Inventory gRPC Server on port ${port}`);

  const server = startInventoryServer(port);

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('📦 Inventory Server: Shutting down...');
    server.forceShutdown();
    process.exit(0);
  });

  process.on('SIGINT', () => {
    console.log('📦 Inventory Server: Shutting down...');
    server.forceShutdown();
    process.exit(0);
  });
}