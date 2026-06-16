# Product Management Guide

This guide describes how products are stored, managed, and updated in the Dardir Pharmacy VIP Platform.

## 1. Product model overview

Products are represented by the `Product` model in Prisma.

Fields:

- `id` — UUID
- `name` — product title
- `activeIngredient` — active drug substance
- `category` — product category
- `manufacturer` — company name
- `price` — unit price
- `stock` — inventory quantity
- `createdAt` — creation timestamp

## 2. How products are displayed

Products are loaded in the VIP portal and admin dashboard from the endpoint:

```text
GET /api/products
```

The VIP portal shows products for browsing and ordering.
The admin dashboard shows products for management and inventory checks.

## 3. Creating and updating products

### Add a new product via admin panel

To add a product, OWNER fills the admin management form with:

- name
- active ingredient
- category
- manufacturer
- price
- stock

Then submits the form, which calls:

```text
POST /api/products
```

### Update product price and stock

OWNER can edit product rows in the admin panel.
This sends:

```text
PUT /api/products/:id
```

The request body must include full product data, including updated price and stock.

## 4. Product search and filtering

The VIP portal supports search and filtering by:

- `search` — product name
- `activeIngredient`
- `category`
- `manufacturer`

These query parameters are appended to `/api/products`.

Example:

```text
GET /api/products?search=pain&category=Analgesic
```

## 5. Out-of-stock handling

In `ProductCard`, stock is displayed as:

- `Available` when `stock > 0`
- `Out of Stock` when `stock === 0`

The add button is disabled for out-of-stock products.

## 6. Inventory logic during checkout

When a VIP client places an order:

1. Backend checks each product exists.
2. It verifies requested quantity is available.
3. It decrements `Product.stock` for each ordered item.
4. If stock is insufficient, the order is rejected.

This ensures inventory remains accurate and orders cannot be placed for unavailable items.

## 7. Recommended product lifecycle

### Product creation

Use admin dashboard or API.

### Product update

Adjust price and inventory based on supply and demand.

### Product deletion

Remove products only when no longer available or outdated.

## 8. API payload examples

### Create product

```json
{
  "name": "Cold Relief",
  "activeIngredient": "Acetaminophen",
  "category": "Cold & Flu",
  "manufacturer": "Dardir Pharma",
  "price": 39.99,
  "stock": 200
}
```

### Update product

```json
{
  "name": "Cold Relief",
  "activeIngredient": "Acetaminophen",
  "category": "Cold & Flu",
  "manufacturer": "Dardir Pharma",
  "price": 34.99,
  "stock": 180
}
```

## 9. Adding new product fields

If you need new product attributes, follow these steps:

1. Add new fields to `server/prisma/schema.prisma`.
2. Run `npm run prisma:migrate` and `npm run prisma:generate`.
3. Update `server/src/controllers/productController.ts` to accept and validate the new fields.
4. Update frontend types in `client/src/types.d.ts`.
5. Update admin and VIP UI forms to display or submit the new fields.

## 10. Product management best practices

- Keep product categories consistent.
- Track stock carefully.
- Use descriptive active ingredients for search.
- Avoid duplicate usernames or product names by validating data.
- Use audit logs to monitor product changes in future iterations.
