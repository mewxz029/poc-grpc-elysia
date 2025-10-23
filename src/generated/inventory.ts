import type * as grpc from '@grpc/grpc-js';
import type { MessageTypeDefinition } from '@grpc/proto-loader';

import type { CheckMultipleStockRequest as _inventory_CheckMultipleStockRequest, CheckMultipleStockRequest__Output as _inventory_CheckMultipleStockRequest__Output } from './inventory/CheckMultipleStockRequest';
import type { CheckMultipleStockResponse as _inventory_CheckMultipleStockResponse, CheckMultipleStockResponse__Output as _inventory_CheckMultipleStockResponse__Output } from './inventory/CheckMultipleStockResponse';
import type { CheckStockRequest as _inventory_CheckStockRequest, CheckStockRequest__Output as _inventory_CheckStockRequest__Output } from './inventory/CheckStockRequest';
import type { CheckStockResponse as _inventory_CheckStockResponse, CheckStockResponse__Output as _inventory_CheckStockResponse__Output } from './inventory/CheckStockResponse';
import type { InventoryServiceClient as _inventory_InventoryServiceClient, InventoryServiceDefinition as _inventory_InventoryServiceDefinition } from './inventory/InventoryService';
import type { OrderItem as _inventory_OrderItem, OrderItem__Output as _inventory_OrderItem__Output } from './inventory/OrderItem';
import type { StockResult as _inventory_StockResult, StockResult__Output as _inventory_StockResult__Output } from './inventory/StockResult';

type SubtypeConstructor<Constructor extends new (...args: any) => any, Subtype> = {
  new(...args: ConstructorParameters<Constructor>): Subtype;
};

export interface ProtoGrpcType {
  inventory: {
    CheckMultipleStockRequest: MessageTypeDefinition<_inventory_CheckMultipleStockRequest, _inventory_CheckMultipleStockRequest__Output>
    CheckMultipleStockResponse: MessageTypeDefinition<_inventory_CheckMultipleStockResponse, _inventory_CheckMultipleStockResponse__Output>
    CheckStockRequest: MessageTypeDefinition<_inventory_CheckStockRequest, _inventory_CheckStockRequest__Output>
    CheckStockResponse: MessageTypeDefinition<_inventory_CheckStockResponse, _inventory_CheckStockResponse__Output>
    InventoryService: SubtypeConstructor<typeof grpc.Client, _inventory_InventoryServiceClient> & { service: _inventory_InventoryServiceDefinition }
    OrderItem: MessageTypeDefinition<_inventory_OrderItem, _inventory_OrderItem__Output>
    StockResult: MessageTypeDefinition<_inventory_StockResult, _inventory_StockResult__Output>
  }
}

