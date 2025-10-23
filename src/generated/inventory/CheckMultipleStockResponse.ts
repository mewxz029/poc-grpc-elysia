// Original file: proto/inventory.proto

import type { StockResult as _inventory_StockResult, StockResult__Output as _inventory_StockResult__Output } from '../inventory/StockResult';

export interface CheckMultipleStockResponse {
  'allAvailable'?: (boolean);
  'results'?: (_inventory_StockResult)[];
  'message'?: (string);
}

export interface CheckMultipleStockResponse__Output {
  'allAvailable'?: (boolean);
  'results'?: (_inventory_StockResult__Output)[];
  'message'?: (string);
}
