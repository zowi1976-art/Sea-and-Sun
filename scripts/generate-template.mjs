// Generates a starter Excel template the store owner can fill in and
// upload via Admin Dashboard > Excel Import. Run with: npm run template
import ExcelJS from "exceljs";

async function main() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Products");

  const columns = [
    "SKU",
    "Product Name",
    "Description",
    "Category",
    "Collection",
    "Gender",
    "Price",
    "Sale Price",
    "Quantity Available",
    "Stock Status",
    "Material",
    "Size",
    "Color",
    "Weight",
    "Product Tags",
    "Product Images",
    "Featured Product",
    "Best Seller",
    "New Arrival",
    "Gothic Collection Flag",
    "Active / Inactive Status",
  ];

  sheet.addRow(columns);
  sheet.getRow(1).font = { bold: true };
  sheet.columns.forEach((col) => (col.width = 20));

  // One example row so the format is obvious at a glance
  sheet.addRow([
    "SS-001",
    "Golden Wave Ring",
    "A delicate gold-plated ring inspired by ocean currents.",
    "Rings",
    "Summer Collection",
    "Women",
    45,
    "",
    12,
    "In Stock",
    "Gold-plated brass",
    "Adjustable",
    "Gold",
    2.5,
    "summer, bestseller, gold",
    "https://example.com/images/golden-wave-ring.jpg",
    "Yes",
    "Yes",
    "No",
    "No",
    "Yes",
  ]);

  await workbook.xlsx.writeFile("./sea-and-sun-product-template.xlsx");
  console.log("Created sea-and-sun-product-template.xlsx");
}

main();
