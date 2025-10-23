# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a proof-of-concept project demonstrating gRPC communication in TypeScript using the Elysia framework and Bun runtime. The project implements a simple order-inventory system where:

- **Inventory Service** (`src/inventory.ts`): Manages product stock checking
- **Order Service** (`src/order.ts`): Handles order creation and validation by checking inventory availability

The architecture follows a microservices pattern with gRPC communication between services. When an order is placed, the order service communicates with the inventory service to verify stock availability before creating the order.

## Development Commands

### Core Development
- `bun run dev` - Start basic Elysia server (original)
- `bun run dev:inventory` - Start inventory gRPC server with hot reloading
- `bun run dev:order` - Start order HTTP API server with hot reloading
- `bun install` - Install dependencies
- `bun run proto:gen` - Generate TypeScript types from proto files

### Production
- `bun run start:inventory` - Start inventory gRPC server
- `bun run start:order` - Start order HTTP API server

### Testing
- `bun test` - Run all tests
- `bun test:watch` - Run tests in watch mode

### Docker
- `docker-compose up` - Start both services with Docker
- Individual Dockerfiles: `Dockerfile.inventory` and `Dockerfile.order`

### Runtime
- Uses **Bun** as the JavaScript runtime (not Node.js)
- Inventory service runs on port 50051 (gRPC)
- Order service runs on port 3000 (HTTP API)

## Project Structure

```
src/
├── index.ts           # Original Elysia server entry point
├── inventory.ts       # Inventory gRPC server (standalone)
├── order.ts          # Order service with gRPC client logic
├── order-server.ts   # Order HTTP API server (standalone)
└── generated/        # Generated gRPC TypeScript types
proto/
├── inventory.proto   # gRPC service definitions
tests/
├── inventory.test.ts # Inventory gRPC service tests
├── order.test.ts     # Order service logic tests
└── order-api.test.ts # Order HTTP API tests
```

## Technical Stack

- **Runtime**: Bun
- **Framework**: Elysia (web framework)
- **Language**: TypeScript with strict mode enabled
- **gRPC**: @grpc/grpc-js with proto-loader
- **Testing**: Bun's native test runner
- **Validation**: Elysia's built-in TypeBox validation
- **Containerization**: Docker with docker-compose

## Key Configuration

- TypeScript configured with strict type checking
- gRPC proto files use `keepCase: false` for camelCase compatibility
- Elysia validation with custom error handling
- Comprehensive test coverage for all services
- Docker-ready microservices architecture

## Architecture

The system implements a microservices pattern:

1. **Inventory Service** (`src/inventory.ts`):
   - Standalone gRPC server
   - Manages stock checking operations
   - Mock inventory data with console.log operations

2. **Order Service** (`src/order-server.ts`):
   - Standalone HTTP API server using Elysia
   - gRPC client to inventory service
   - Type-safe validation and error handling
   - RESTful endpoints for order management

3. **Communication**: gRPC between services, HTTP API for external clients

## API Documentation

### OpenAPI/Swagger Documentation
- **Interactive Docs**: `GET /openapi` - Scalar UI documentation interface
- **JSON Spec**: `GET /openapi/json` - Raw OpenAPI 3.0 specification
- **Features**: Complete API documentation with request/response schemas, examples, and validation rules

### Order Service (HTTP)
- `GET /health` - Health check with service status
- `POST /orders` - Create new order with inventory validation
- `GET /orders` - List all orders in the system
- `GET /orders/:id` - Get specific order by ID
- `POST /check-stock` - Check inventory availability for single item

### Inventory Service (gRPC)
- `CheckStock` - Check single item availability
- `CheckMultipleStock` - Check multiple items for order processing

## Key Features

- **Full Type Safety**: Generated gRPC types and Elysia validation schemas
- **OpenAPI Documentation**: Auto-generated interactive API docs
- **Error Handling**: Custom error classes with proper HTTP status codes
- **Validation**: Request/response validation with detailed error messages
- **Testing**: Comprehensive test suite covering all functionality