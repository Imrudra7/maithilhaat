import { OrderResponse } from "@/lib/services/order-service";

function escapeHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(val: string | number | undefined): string {
  const n = Number(val ?? 0);
  return `₹${(Number.isFinite(n) ? n : 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function printOrderInvoice(order: OrderResponse): boolean {
  if (typeof window === "undefined") return false;
  const win = window.open("", "_blank", "width=880,height=920");
  if (!win) return false;

  const shortId = `#${(order.orderId || "").replace(/-/g, "").slice(0, 8).toUpperCase()}`;
  const orderDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "-";

  const rowsHtml = (order.items ?? [])
    .map((item, idx) => {
      const unit = Number(item.unitPrice ?? 0);
      const lineTotal = unit * item.quantity;
      return `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;">${idx + 1}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;">
            <strong>${escapeHtml(item.productName || "MaithilHaat Artwork")}</strong>
            ${item.variantLabel ? `<div style="font-size:11px;color:#6b7280;">${escapeHtml(item.variantLabel)}</div>` : ""}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:center;">${item.quantity}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">${money(unit)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e5e7eb;text-align:right;">${money(lineTotal)}</td>
        </tr>`;
    })
    .join("");

  const addr = order.address;
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>MaithilHaat Invoice ${escapeHtml(shortId)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #18181b; margin: 0; padding: 32px; background: #fff; }
    .container { max-width: 780px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #25140d; padding-bottom: 18px; margin-bottom: 22px; }
    .brand { font-size: 22px; font-weight: 700; color: #25140d; letter-spacing: -0.02em; }
    .sub { font-size: 12px; color: #6b7280; margin-top: 4px; }
    .meta { text-align: right; font-size: 12px; line-height: 1.6; }
    .grid { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 24px; font-size: 13px; }
    .box { flex: 1; background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 8px; padding: 14px; }
    .box-title { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #78716c; margin-bottom: 6px; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    th { text-align: left; background: #f4f4f5; padding: 10px 8px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #52525b; }
    .totals { margin-left: auto; width: 290px; font-size: 13px; }
    .totals-row { display: flex; justify-content: space-between; padding: 5px 0; }
    .totals-grand { border-top: 2px solid #18181b; margin-top: 8px; padding-top: 10px; font-size: 16px; font-weight: 700; }
    .footer { margin-top: 28px; padding-top: 14px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #71717a; text-align: center; }
    @media print { body { padding: 0; } .container { border: none; padding: 12px; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <div class="brand">MaithilHaat Atelier</div>
        <div class="sub">Authentic Mithila Art &amp; Handloom · Darbhanga &amp; Madhubani, Bihar</div>
        <div class="sub">support@maithilart.in · https://maithilart.in</div>
      </div>
      <div class="meta">
        <div><strong>TAX / ORDER INVOICE</strong></div>
        <div>Invoice Ref: <strong>${escapeHtml(shortId)}</strong></div>
        <div>Order ID: ${escapeHtml(order.orderId)}</div>
        <div>Date: ${escapeHtml(orderDate)}</div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="box-title">Ship To</div>
        <div><strong>${escapeHtml(addr?.fullName || "Collector")}</strong></div>
        <div>${escapeHtml(addr?.addressLine1 || "")}</div>
        ${addr?.addressLine2 ? `<div>${escapeHtml(addr.addressLine2)}</div>` : ""}
        <div>${escapeHtml([addr?.city, addr?.state, addr?.postalCode].filter(Boolean).join(", "))}</div>
        ${addr?.phoneNumber ? `<div>Phone: ${escapeHtml(addr.phoneNumber)}</div>` : ""}
      </div>
      <div class="box">
        <div class="box-title">Order &amp; Payment Status</div>
        <div>Order Status: <strong>${escapeHtml(order.status)}</strong></div>
        <div>Payment Status: <strong>${escapeHtml(order.paymentStatus || "PENDING")}</strong></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:40px;">#</th>
          <th>Item</th>
          <th style="width:60px;text-align:center;">Qty</th>
          <th style="width:110px;text-align:right;">Unit Price</th>
          <th style="width:120px;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="totals">
      <div class="totals-row"><span>Item Subtotal</span><span>${money(order.itemTotalAmount)}</span></div>
      <div class="totals-row"><span>Discounted Subtotal</span><span>${money(order.discountedItemTotalAmount)}</span></div>
      <div class="totals-row"><span>Handling Fee</span><span>${money(order.handlingFee)}</span></div>
      <div class="totals-row"><span>Delivery Fee</span><span>${money(order.deliveryPartnerFee)}</span></div>
      <div class="totals-row"><span>Platform Fee</span><span>${money(order.platformFee)}</span></div>
      <div class="totals-row totals-grand"><span>Total Payable</span><span>${money(order.toPay)}</span></div>
    </div>

    <div class="footer">
      Thank you for supporting independent artisans of Mithila. This is a computer-generated invoice and does not require a physical signature.
    </div>
  </div>
  <script>window.onload = function() { setTimeout(function() { window.print(); }, 250); };</script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
