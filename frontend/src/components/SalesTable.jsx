import React from "react";
import * as api from "../api.js";
import { rm } from "../format.js";

// Columns to include in the CSV export
const CSV_COLUMNS = [
  { label: "Date", key: "sale_date", text: true },
  { label: "Product", key: "product", text: true },
  { label: "Category", key: "category", text: true },
  { label: "Channel", key: "channel", text: true },
  { label: "Quantity", key: "quantity" },
  { label: "Unit Price (RM)", key: "unit_price" },
  { label: "Discount (%)", key: "discount_pct" },
  { label: "Status", key: "status", text: true },
];

// Escape a CSV cell and protect text values from spreadsheet formulas
function escapeCsv(value, isText = false) {
  let cell = value == null ? "" : String(value);

  // Prevent formula injection in text fields
  if (isText && /^[\t\r\n ]*[=+\-@]/.test(cell)) {
    cell = `'${cell}`;
  }

  // Escape double quotes and wrap the value in quotes
  return `"${cell.replace(/"/g, '""')}"`;
}

// Generate a filename based on the active filters
function createFilename(filters = {}) {
  const parts = [
    filters.month,
    filters.category,
    filters.channel,
  ]
    .filter(Boolean)
    .map((value) =>
      String(value)
        .trim()
        .replace(/[^a-z0-9_-]+/gi, "-")
        .replace(/^-+|-+$/g, "")
    )
    .filter(Boolean);

  return `sales-${parts.length ? parts.join("-") : "all-data"}.csv`;
}

// Export the currently displayed sales records
function exportSalesToCsv(sales, filters) {
  if (!sales.length) return;

  const headers = CSV_COLUMNS.map((column) =>
    escapeCsv(column.label)
  );

  const rows = sales.map((sale) =>
    CSV_COLUMNS.map((column) =>
      escapeCsv(sale[column.key], column.text)
    ).join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\r\n");

  // BOM helps Excel recognize UTF-8 correctly
  const blob = new Blob(["\uFEFF", csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = createFilename(filters);

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);
}

export default function SalesTable({
  sales,
  onDeleted,
  filters = {},
}) {
  const remove = async (id) => {
    if (!confirm("Delete this sale?")) return;
    await api.deleteSale(id);
    onDeleted();
  };

  return (
    <div className="panel">
      <div className="sales-table-heading">
        <h2>Sales ({sales.length})</h2>

        <button
          type="button"
          className="export-btn"
          disabled={sales.length === 0}
          onClick={() => exportSalesToCsv(sales, filters)}
        >
          Export CSV ({sales.length})
        </button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Product</th>
              <th>Category</th>
              <th>Channel</th>
              <th className="num">Qty</th>
              <th className="num">Unit</th>
              <th className="num">Disc %</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {sales.map((s) => (
              <tr
                key={s.id}
                className={s.status === "refunded" ? "refunded" : ""}
              >
                <td>{s.sale_date}</td>
                <td>{s.product}</td>
                <td>{s.category}</td>
                <td>{s.channel}</td>
                <td className="num">{s.quantity}</td>
                <td className="num">{rm(s.unit_price)}</td>
                <td className="num">{s.discount_pct}</td>
                <td>
                  <span className={`badge ${s.status}`}>
                    {s.status}
                  </span>
                </td>
                <td>
                  <button
                    className="link-btn"
                    onClick={() => remove(s.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}