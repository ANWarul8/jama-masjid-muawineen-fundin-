import { ShopOrder } from '../types';

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Prints a clean, thermal/A5-ready Shipping Address Label Slip using a hidden iframe
 * (safe inside embedded iframes where window.open may be blocked).
 */
export function printShippingLabel(order: ShopOrder, senderName: string, senderEmail?: string): void {
  const shortId = order.id.slice(-8).toUpperCase();
  const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const localityLine = [order.areaOrPostOffice, order.cityOrDistrict, order.state]
    .filter(Boolean)
    .join(', ');

  const itemsHtml = order.items
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;font-weight:700;color:#0f172a;">
          ${idx + 1}. ${escapeHtml(item.name)}${
            item.variantLabel
              ? `<div style="font-size:11px;font-weight:600;color:#475569;margin-top:2px;">Design/Color: ${escapeHtml(item.variantLabel)}</div>`
              : ''
          }
        </td>
        <td style="padding:7px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-family:monospace;font-weight:800;white-space:nowrap;">
          Qty: ${item.quantity}
        </td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Shipping Label #${escapeHtml(shortId)}</title>
  <style>
    @page { size: A5 portrait; margin: 10mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
    }
    .label-box {
      max-width: 560px;
      margin: 0 auto;
      border: 2.5px solid #0f172a;
      border-radius: 12px;
      overflow: hidden;
    }
    .header {
      background: #0f172a;
      color: #ffffff;
      padding: 14px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .brand { font-size: 16px; font-weight: 900; letter-spacing: 0.3px; }
    .sub { font-size: 11px; color: #cbd5e1; margin-top: 2px; }
    .badge {
      border: 1.5px solid #34d399;
      color: #6ee7b7;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .meta-bar {
      display: flex;
      justify-content: space-between;
      padding: 10px 18px;
      background: #f8fafc;
      border-bottom: 1.5px solid #cbd5e1;
      font-size: 12px;
      font-weight: 700;
    }
    .to-block {
      padding: 18px;
      border-bottom: 2px dashed #94a3b8;
    }
    .section-tag {
      font-size: 10px;
      font-weight: 900;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #475569;
      margin-bottom: 6px;
    }
    .recipient {
      font-size: 22px;
      font-weight: 900;
      margin: 0 0 6px 0;
      color: #020617;
    }
    .phone {
      font-family: monospace;
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 10px;
    }
    .addr {
      font-size: 15px;
      line-height: 1.5;
      font-weight: 600;
      color: #1e293b;
      margin: 0 0 10px 0;
    }
    .pin-box {
      display: inline-block;
      border: 2px solid #0f172a;
      border-radius: 8px;
      padding: 6px 14px;
      font-family: monospace;
      font-size: 20px;
      font-weight: 900;
      letter-spacing: 2px;
      background: #f8fafc;
    }
    .items-section {
      padding: 14px 18px;
      border-bottom: 1.5px solid #cbd5e1;
    }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .footer {
      padding: 12px 18px;
      background: #f8fafc;
      font-size: 11px;
      color: #334155;
      display: flex;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    @media print {
      body { padding: 0; }
      .header { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <div class="label-box">
    <div class="header">
      <div>
        <div class="brand">${escapeHtml(senderName || 'Masjid Shopping Store')}</div>
        <div class="sub">SHIPPING &amp; DELIVERY ADDRESS LABEL</div>
      </div>
      <div class="badge">PREPAID</div>
    </div>

    <div class="meta-bar">
      <span>ORDER ID: #${escapeHtml(shortId)}</span>
      <span>DATE: ${escapeHtml(orderDate)}</span>
    </div>

    <div class="to-block">
      <div class="section-tag">DELIVER TO (RECIPIENT)</div>
      <div class="recipient">${escapeHtml(order.customerName)}</div>
      <div class="phone">MOB: ${escapeHtml(order.phone)}</div>
      <p class="addr">
        ${escapeHtml(order.streetAddress)}<br/>
        ${escapeHtml(localityLine)}
      </p>
      <div class="pin-box">PIN: ${escapeHtml(order.pincode)}</div>
    </div>

    <div class="items-section">
      <div class="section-tag">PACKAGE CONTENTS (${order.items.reduce((s, i) => s + i.quantity, 0)} ITEMS)</div>
      <table>
        <tbody>${itemsHtml}</tbody>
      </table>
    </div>

    <div class="footer">
      <div><strong>FROM:</strong> ${escapeHtml(senderName || 'Masjid Shopping Store')}${senderEmail ? ` (${escapeHtml(senderEmail)})` : ''}</div>
      ${order.trackingNumber ? `<div><strong>AWB / TRACK:</strong> ${escapeHtml(order.trackingCourier ? `${order.trackingCourier} · ` : '')}${escapeHtml(order.trackingNumber)}</div>` : ''}
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }
  };

  window.setTimeout(triggerPrint, 250);
}

/**
 * Renders a crisp high-DPI PNG Shipping Address Label Slip and triggers an immediate file download.
 */
export function downloadShippingLabelPng(
  order: ShopOrder,
  senderName: string,
  senderEmail?: string
): void {
  const width = 1000;
  const itemExtraHeight = Math.min(order.items.length, 8) * 56;
  const trackingExtraHeight = order.trackingNumber ? 44 : 0;
  const height = 900 + itemExtraHeight + trackingExtraHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const shortId = order.id.slice(-8).toUpperCase();
  const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const localityLine = [order.areaOrPostOffice, order.cityOrDistrict, order.state]
    .filter(Boolean)
    .join(', ');

  // White paper background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  // Outer crisp border
  const pad = 36;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);

  // Dark header banner
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(pad, pad, width - pad * 2, 130);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px system-ui, -apple-system, sans-serif';
  ctx.fillText((senderName || 'Masjid Shopping Store').slice(0, 34), pad + 32, pad + 58);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('SHIPPING & DELIVERY ADDRESS LABEL', pad + 32, pad + 96);

  // Prepaid badge
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3;
  ctx.strokeRect(width - pad - 185, pad + 38, 150, 50);
  ctx.fillStyle = '#6ee7b7';
  ctx.font = '900 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PREPAID', width - pad - 110, pad + 71);
  ctx.textAlign = 'left';

  // Meta strip
  let y = pad + 130;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(pad + 2, y, width - pad * 2 - 4, 60);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, y + 60);
  ctx.lineTo(width - pad, y + 60);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 21px monospace';
  ctx.fillText(`ORDER ID: #${shortId}`, pad + 32, y + 38);
  ctx.textAlign = 'right';
  ctx.fillText(`DATE: ${orderDate}`, width - pad - 32, y + 38);
  ctx.textAlign = 'left';

  // DELIVER TO block
  y += 106;
  ctx.fillStyle = '#475569';
  ctx.font = '900 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('DELIVER TO (RECIPIENT):', pad + 32, y);

  y += 50;
  ctx.fillStyle = '#020617';
  ctx.font = '900 40px system-ui, -apple-system, sans-serif';
  ctx.fillText(order.customerName.slice(0, 32), pad + 32, y);

  y += 44;
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 28px monospace';
  ctx.fillText(`MOB: ${order.phone}`, pad + 32, y);

  y += 46;
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 26px system-ui, -apple-system, sans-serif';
  const addrLines = [
    ...wrapCanvasText(ctx, order.streetAddress, width - pad * 2 - 64).slice(0, 3),
    ...wrapCanvasText(ctx, localityLine, width - pad * 2 - 64).slice(0, 2),
  ];
  addrLines.forEach((line) => {
    ctx.fillText(line, pad + 32, y);
    y += 38;
  });

  // Large PIN box
  y += 16;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(pad + 32, y, 320, 68);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(pad + 32, y, 320, 68);
  ctx.fillStyle = '#020617';
  ctx.font = '900 34px monospace';
  ctx.fillText(`PIN: ${order.pincode}`, pad + 54, y + 46);

  // Dashed divider
  y += 104;
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(width - pad, y);
  ctx.stroke();
  ctx.restore();

  // Items section
  y += 44;
  const totalQty = order.items.reduce((s, i) => s + i.quantity, 0);
  ctx.fillStyle = '#475569';
  ctx.font = '900 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(`PACKAGE CONTENTS (${totalQty} ITEMS):`, pad + 32, y);

  y += 34;
  const shownItems = order.items.slice(0, 8);
  shownItems.forEach((item, idx) => {
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 22px system-ui, -apple-system, sans-serif';
    const label = `${idx + 1}. ${item.name}`.slice(0, 52);
    ctx.fillText(label, pad + 32, y);

    ctx.textAlign = 'right';
    ctx.font = '900 22px monospace';
    ctx.fillText(`Qty: ${item.quantity}`, width - pad - 32, y);
    ctx.textAlign = 'left';

    if (item.variantLabel) {
      y += 24;
      ctx.fillStyle = '#475569';
      ctx.font = '600 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(`   Design/Color: ${item.variantLabel.slice(0, 54)}`, pad + 32, y);
      y += 30;
    } else {
      y += 42;
    }
  });

  // Footer
  const footerHeight = order.trackingNumber ? 102 : 66;
  const footerY = height - pad - footerHeight - 2;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(pad + 2, footerY, width - pad * 2 - 4, footerHeight);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, footerY);
  ctx.lineTo(width - pad, footerY);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = '700 18px system-ui, -apple-system, sans-serif';
  const fromLine = `FROM: ${senderName || 'Masjid Shopping Store'}${senderEmail ? ` (${senderEmail})` : ''}`;
  ctx.fillText(fromLine.slice(0, 74), pad + 32, footerY + 40);

  if (order.trackingNumber) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 18px monospace';
    const awbLine = `AWB / TRACK: ${order.trackingCourier ? `${order.trackingCourier} · ` : ''}${order.trackingNumber}`;
    ctx.fillText(awbLine.slice(0, 70), pad + 32, footerY + 78);
  }

  const link = document.createElement('a');
  link.download = `Shipping-Label-${shortId}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
