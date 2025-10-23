import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import { ProtoGrpcType } from './generated/inventory';
import type { InventoryServiceClient } from './generated/inventory/InventoryService';
import type { CheckStockRequest } from './generated/inventory/CheckStockRequest';
import type { CheckStockResponse__Output } from './generated/inventory/CheckStockResponse';
import type { CheckMultipleStockRequest } from './generated/inventory/CheckMultipleStockRequest';
import type { CheckMultipleStockResponse__Output } from './generated/inventory/CheckMultipleStockResponse';
import type { OrderItem } from './generated/inventory/OrderItem';

const PROTO_PATH = path.join(__dirname, '..', 'proto', 'inventory.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: false, // Convert to camelCase to match generated types
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const inventoryProto = grpc.loadPackageDefinition(packageDefinition) as unknown as ProtoGrpcType;

export interface Order {
  id: string;
  items: OrderItem[];
  status: 'pending' | 'confirmed' | 'failed';
  createdAt: Date;
  message?: string;
}

export class OrderService {
  private inventoryClient: InventoryServiceClient;
  private orders: Map<string, Order> = new Map();

  constructor(inventoryServerUrl: string = 'localhost:50051') {
    this.inventoryClient = new inventoryProto.inventory.InventoryService(
      inventoryServerUrl,
      grpc.credentials.createInsecure()
    ) as InventoryServiceClient;
  }

  async createOrder(items: OrderItem[]): Promise<Order> {
    const orderId = `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`🛒 Order Service: Creating order ${orderId} with items:`, items);

    const order: Order = {
      id: orderId,
      items,
      status: 'pending',
      createdAt: new Date()
    };

    this.orders.set(orderId, order);

    try {
      // Check inventory for all items
      const stockCheckResult = await this.checkInventoryForOrder(items);

      if (stockCheckResult.allAvailable) {
        order.status = 'confirmed';
        order.message = 'Order confirmed - all items available';
        console.log(`🛒 Order Service: Order ${orderId} confirmed - all items available`);

        // Simulate inventory reduction (in real implementation, you'd call an inventory update service)
        console.log(`🛒 Order Service: Simulating inventory reduction for order ${orderId}`);
        this.simulateInventoryReduction(items);
      } else {
        order.status = 'failed';
        order.message = stockCheckResult.message;
        console.log(`🛒 Order Service: Order ${orderId} failed - insufficient inventory:`, stockCheckResult.message);
      }

      return order;
    } catch (error) {
      order.status = 'failed';
      order.message = `Error processing order: ${error instanceof Error ? error.message : 'Unknown error'}`;
      console.error(`🛒 Order Service: Error processing order ${orderId}:`, error);
      return order;
    }
  }

  private checkInventoryForOrder(items: OrderItem[]): Promise<CheckMultipleStockResponse__Output> {
    return new Promise((resolve, reject) => {
      const request: CheckMultipleStockRequest = { items };

      console.log(`🛒 Order Service: Checking inventory for order items via gRPC`);

      this.inventoryClient.checkMultipleStock(
        request,
        (error: grpc.ServiceError | null, response?: CheckMultipleStockResponse__Output) => {
          if (error) {
            console.error(`🛒 Order Service: gRPC error checking inventory:`, error);
            reject(error);
          } else if (response) {
            console.log(`🛒 Order Service: Inventory check response:`, response);
            resolve(response);
          } else {
            reject(new Error('No response received from inventory service'));
          }
        }
      );
    });
  }

  private simulateInventoryReduction(items: OrderItem[]) {
    items.forEach(item => {
      console.log(`🛒 Order Service: Reducing inventory for ${item.productId} by ${item.quantity} units`);
    });
  }

  getOrder(orderId: string): Order | undefined {
    return this.orders.get(orderId);
  }

  getAllOrders(): Order[] {
    return Array.from(this.orders.values());
  }

  async checkSingleItemStock(productId: string, quantity: number): Promise<CheckStockResponse__Output> {
    return new Promise((resolve, reject) => {
      const request: CheckStockRequest = { productId, quantity };

      console.log(`🛒 Order Service: Checking single item stock for ${productId} (qty: ${quantity})`);

      this.inventoryClient.checkStock(
        request,
        (error: grpc.ServiceError | null, response?: CheckStockResponse__Output) => {
          if (error) {
            console.error(`🛒 Order Service: gRPC error checking single item:`, error);
            reject(error);
          } else if (response) {
            console.log(`🛒 Order Service: Single item check response:`, response);
            resolve(response);
          } else {
            reject(new Error('No response received from inventory service'));
          }
        }
      );
    });
  }

  disconnect(): void {
    if (this.inventoryClient) {
      this.inventoryClient.close();
      console.log(`🛒 Order Service: Disconnected from inventory service`);
    }
  }
}

// Export a default instance
export const orderService = new OrderService();