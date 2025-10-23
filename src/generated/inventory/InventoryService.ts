// Original file: proto/inventory.proto

import type * as grpc from '@grpc/grpc-js'
import type { MethodDefinition } from '@grpc/proto-loader'
import type { CheckMultipleStockRequest as _inventory_CheckMultipleStockRequest, CheckMultipleStockRequest__Output as _inventory_CheckMultipleStockRequest__Output } from '../inventory/CheckMultipleStockRequest';
import type { CheckMultipleStockResponse as _inventory_CheckMultipleStockResponse, CheckMultipleStockResponse__Output as _inventory_CheckMultipleStockResponse__Output } from '../inventory/CheckMultipleStockResponse';
import type { CheckStockRequest as _inventory_CheckStockRequest, CheckStockRequest__Output as _inventory_CheckStockRequest__Output } from '../inventory/CheckStockRequest';
import type { CheckStockResponse as _inventory_CheckStockResponse, CheckStockResponse__Output as _inventory_CheckStockResponse__Output } from '../inventory/CheckStockResponse';

export interface InventoryServiceClient extends grpc.Client {
  CheckMultipleStock(argument: _inventory_CheckMultipleStockRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_inventory_CheckMultipleStockResponse__Output>): grpc.ClientUnaryCall;
  CheckMultipleStock(argument: _inventory_CheckMultipleStockRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_inventory_CheckMultipleStockResponse__Output>): grpc.ClientUnaryCall;
  CheckMultipleStock(argument: _inventory_CheckMultipleStockRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_inventory_CheckMultipleStockResponse__Output>): grpc.ClientUnaryCall;
  CheckMultipleStock(argument: _inventory_CheckMultipleStockRequest, callback: grpc.requestCallback<_inventory_CheckMultipleStockResponse__Output>): grpc.ClientUnaryCall;
  checkMultipleStock(argument: _inventory_CheckMultipleStockRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_inventory_CheckMultipleStockResponse__Output>): grpc.ClientUnaryCall;
  checkMultipleStock(argument: _inventory_CheckMultipleStockRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_inventory_CheckMultipleStockResponse__Output>): grpc.ClientUnaryCall;
  checkMultipleStock(argument: _inventory_CheckMultipleStockRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_inventory_CheckMultipleStockResponse__Output>): grpc.ClientUnaryCall;
  checkMultipleStock(argument: _inventory_CheckMultipleStockRequest, callback: grpc.requestCallback<_inventory_CheckMultipleStockResponse__Output>): grpc.ClientUnaryCall;
  
  CheckStock(argument: _inventory_CheckStockRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_inventory_CheckStockResponse__Output>): grpc.ClientUnaryCall;
  CheckStock(argument: _inventory_CheckStockRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_inventory_CheckStockResponse__Output>): grpc.ClientUnaryCall;
  CheckStock(argument: _inventory_CheckStockRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_inventory_CheckStockResponse__Output>): grpc.ClientUnaryCall;
  CheckStock(argument: _inventory_CheckStockRequest, callback: grpc.requestCallback<_inventory_CheckStockResponse__Output>): grpc.ClientUnaryCall;
  checkStock(argument: _inventory_CheckStockRequest, metadata: grpc.Metadata, options: grpc.CallOptions, callback: grpc.requestCallback<_inventory_CheckStockResponse__Output>): grpc.ClientUnaryCall;
  checkStock(argument: _inventory_CheckStockRequest, metadata: grpc.Metadata, callback: grpc.requestCallback<_inventory_CheckStockResponse__Output>): grpc.ClientUnaryCall;
  checkStock(argument: _inventory_CheckStockRequest, options: grpc.CallOptions, callback: grpc.requestCallback<_inventory_CheckStockResponse__Output>): grpc.ClientUnaryCall;
  checkStock(argument: _inventory_CheckStockRequest, callback: grpc.requestCallback<_inventory_CheckStockResponse__Output>): grpc.ClientUnaryCall;
  
}

export interface InventoryServiceHandlers extends grpc.UntypedServiceImplementation {
  CheckMultipleStock: grpc.handleUnaryCall<_inventory_CheckMultipleStockRequest__Output, _inventory_CheckMultipleStockResponse>;
  
  CheckStock: grpc.handleUnaryCall<_inventory_CheckStockRequest__Output, _inventory_CheckStockResponse>;
  
}

export interface InventoryServiceDefinition extends grpc.ServiceDefinition {
  CheckMultipleStock: MethodDefinition<_inventory_CheckMultipleStockRequest, _inventory_CheckMultipleStockResponse, _inventory_CheckMultipleStockRequest__Output, _inventory_CheckMultipleStockResponse__Output>
  CheckStock: MethodDefinition<_inventory_CheckStockRequest, _inventory_CheckStockResponse, _inventory_CheckStockRequest__Output, _inventory_CheckStockResponse__Output>
}
