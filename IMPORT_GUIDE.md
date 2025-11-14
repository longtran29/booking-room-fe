# Product Import Guide

This guide explains how to import products from your JSON data into the database.

## Updated Schema

The database schema now matches your JSON structure and includes:

### Products Table
- `url`: Source URL
- `sku`: Product SKU
- `title`: Product title
- `slug`: URL-friendly slug (auto-generated)
- `description`: Full description
- `shortDescription`: Short description
- `price`: Base price
- `compareAtPrice`: Original price (for discounts)
- `priceRange`: Price range string (e.g., "199,000 ₫ - 750,000 ₫")
- `images`: Array of full-size images
- `thumbnails`: Array of thumbnail images
- `tags`: Product tags array
- `categories`: Categories list array
- `soldCount`: Number of items sold
- `featured`: Featured product flag
- `inStock`: Stock availability
- SEO fields: metaTitle, metaDescription, metaKeywords

### Product Variants Table
- `productId`: Link to parent product
- `name`: Variant name (e.g., "1 Month", "3 Months")
- `regularPrice`: Regular price
- `salePrice`: Sale price
- `discount`: Discount percentage
- `inStock`: Stock status
- `stockQuantity`: Available quantity

## Step 1: Push Database Schema

First, push the updated schema to your database:

```bash
npm run db:push
```

When prompted, type **Yes** to confirm the changes.

## Step 2: Prepare Your JSON File

Your JSON file should be an array of products in this format:

```json
[
  {
    "url": "https://...",
    "title": "Product Name",
    "short_description": "Short desc",
    "full_description": "Full description...",
    "variants": [
      {
        "name": "1 Month",
        "regular_price": "300,000 ₫",
        "sale_price": "199,000 ₫",
        "discount": "34%"
      }
    ],
    "price_range": "",
    "sold_count": "3",
    "sku": "SKU123",
    "categories": ["Category 1", "Category 2"],
    "tags": ["tag1", "tag2"],
    "images": ["url1", "url2"],
    "thumbnails": ["thumb1", "thumb2"]
  }
]
```

## Step 3: Import Data

Run the import script with your JSON file:

```bash
npm run import /path/to/your/data.json
```

For your file:
```bash
npm run import /home/long29/Downloads/taikhoangiare-do-hoa-products.json
```

The script will:
- ✓ Create categories automatically (from the first category in the array)
- ✓ Generate SEO-friendly slugs
- ✓ Convert Vietnamese prices to decimal format
- ✓ Import all product data
- ✓ Import all product variants
- ✓ Show progress and results

## Step 4: Verify Import

After importing, you can:

1. **Check the database** using Drizzle Studio:
   ```bash
   npm run db:studio
   ```

2. **Run the dev server** to see your products:
   ```bash
   npm run dev
   ```

3. Visit `http://localhost:3000` to see the store

## Import Script Features

The import script automatically:
- Converts Vietnamese price format (300,000 ₫) to decimal (300000)
- Generates URL-friendly slugs from product titles
- Creates categories if they don't exist
- Handles "N/A" values appropriately
- Shows detailed progress and error messages
- Provides summary of success/failed imports

## Troubleshooting

### Error: "Database connection failed"
- Check your `.env` file has the correct `DATABASE_URL`
- Make sure your Supabase database is accessible

### Error: "Duplicate slug"
- Products with the same title will generate the same slug
- Edit the product title to make it unique

### Some products failed to import
- Check the error messages for details
- Common issues: missing required fields, invalid price format

## Example Output

```
Starting import from: /path/to/data.json

✓ Imported: Phần mềm thiết kế Adobe Full App bản quyền
✓ Imported: Another Product
✓ Imported: Third Product

=== Import Results ===
✓ Success: 50
✗ Failed: 0
```

## Database Commands

- `npm run db:generate` - Generate migrations from schema
- `npm run db:push` - Push schema to database
- `npm run db:studio` - Open Drizzle Studio (database GUI)
- `npm run import <file>` - Import products from JSON

## Product Display

After import, products will show:
- ✓ Product listing on homepage
- ✓ Category filtering
- ✓ Product detail pages with variants
- ✓ Variant selection with prices
- ✓ SKU and sold count display
- ✓ SEO optimization (meta tags, structured data)
- ✓ Related products section

## Vietnamese Currency Handling

The import script automatically converts:
- `300,000 ₫` → `300000.00`
- `1,000,000 ₫` → `1000000.00`

Prices are stored as decimal in the database and can be formatted as needed in the UI.
