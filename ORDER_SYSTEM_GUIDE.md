# Order System Guide

This guide explains how orders are created, managed, and processed in the Dardir Pharmacy VIP Platform.

## 1. Order system overview

The order system supports:

- VIP client order placement
- order history retrieval
- order reordering
- administrative order monitoring
- staff order processing and status updates

Orders are stored in the `Order` model with related `OrderItem` details.

## 2. Order model details

The Prisma `Order` model contains:

- `id` — UUID identifier
- `userId` — owner of the order
- `totalPrice` — calculated total cost
- `status` — order lifecycle state
- `createdAt` — creation timestamp

The related `OrderItem` model contains:

- `productId` — product ordered
- `quantity` — amount ordered
- `price` — item price at time of purchase

## 3. Order statuses

The system uses these statuses:

- `PENDING`
- `CONFIRMED`
- `PREPARING`
- `OUT_FOR_DELIVERY`
- `COMPLETED`
- `CANCELED`

These statuses represent the lifecycle of an order.

## 4. Placing an order

VIP clients place orders from the VIP portal.
The UI sends:

```text
POST /api/orders
```

### Request body

```json
{
  "address": "Customer address",
  "items": [{ "productId": "...", "quantity": 2 }]
}
```

### Backend validation

The backend:

- validates the order payload
- verifies each product exists
- ensures requested quantity is available
- builds order item objects
- calculates the total price
- creates the order record with nested items
- decrements product stock
- logs the order creation
- emits `orderCreated` via Socket.IO

### Response

Successful response returns the saved order with items.

## 5. Order history for VIP clients

VIP clients can view past orders using:

```text
GET /api/orders/history
```

The response includes the user’s own order records and item details.

## 6. Reordering

VIP clients may reorder a previous order using:

```text
POST /api/orders/:id/reorder
```

This endpoint:

- loads the original order by ID
- verifies the current user owns the original order
- checks stock availability
- creates a new order with the same items
- deducts stock again

## 7. Order access and restrictions

### `GET /api/orders/:id`

- authenticated users may access order details
- VIP clients are restricted to their own orders
- the API returns `403` for forbidden access

### `GET /api/orders`

- accessible by `OWNER` and `STAFF`
- returns enriched order data with related user and product details

## 8. Order status management

### `PATCH /api/orders/:id/status`

Used by owner or staff to update order progress.

Request body:

```json
{
  "status": "CONFIRMED"
}
```

The endpoint verifies the status is valid and updates the order record.
It also logs the update and emits `orderUpdated`.

## 9. Staff order workflow

Staff use the order queue page to:

- select an order
- view customer details
- review ordered items and totals
- update order status through the lifecycle

Realtime updates keep the queue synchronized when changes occur.

## 10. Order creation and stock impact

When an order is created:

- the backend subtracts ordered quantity from `Product.stock`
- if any stock is insufficient, the order fails with `400`

This ensures the inventory remains consistent with sales.

## 11. Data flow for order operations

### Create order

```text
VIP portal -> POST /api/orders -> product validation -> order creation -> stock decrement -> emit orderCreated
```

### Update status

```text
Staff panel -> PATCH /api/orders/:id/status -> order status update -> emit orderUpdated
```

### Reorder

```text
VIP portal -> POST /api/orders/:id/reorder -> original order lookup -> stock validation -> new order creation
```

## 12. Troubleshooting the order system

- If `POST /api/orders` fails, verify the order payload and product stock.
- If reordering fails, inspect stock for all items in the previous order.
- If status update fails, confirm the user has `OWNER` or `STAFF` role.
- If orders do not refresh in the UI, verify the Socket.IO connection and backend event emission.

## 13. Future enhancements

Possible order system improvements:

- add payment integration
- add order cancellation by VIP clients
- add invoice generation
- add fulfillment assignment to staff
- add a shipment tracking page
