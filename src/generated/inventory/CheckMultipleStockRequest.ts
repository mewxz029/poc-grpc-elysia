// Original file: proto/inventory.proto

import type { OrderItem as _inventory_OrderItem, OrderItem__Output as _inventory_OrderItem__Output } from '../inventory/OrderItem';

export interface CheckMultipleStockRequest {
  'items'?: (_inventory_OrderItem)[];
}

export interface CheckMultipleStockRequest__Output {
  'items'?: (_inventory_OrderItem__Output)[];
}
