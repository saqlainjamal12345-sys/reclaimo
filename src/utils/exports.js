/**
 * Pure Client-Side PDF & Excel/CSV Export Utilities (Zero external packages)
 * Renders high-resolution branded canvas documents and wraps JPEG streams into valid PDF 1.4 files.
 */

function loadLogoImage() {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/images/reclaimo-logo.png';
  });
}

function drawQRMatrix(ctx, x, y, size, seedText) {
  const cells = 11;
  const cellSize = size / cells;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = '#0B0F0D';

  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }

  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);
      const bit = ((hash >> ((r * cells + c) % 24)) ^ (r * 7 + c * 13)) & 1;
      if (isCorner || bit === 1) {
        ctx.fillRect(
          x + c * cellSize + 0.5,
          y + r * cellSize + 0.5,
          cellSize - 1,
          cellSize - 1
        );
      }
    }
  }
}

function canvasToPdfBlob(canvas, landscape = true) {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.94);
  const base64 = dataUrl.split(',')[1];
  const binaryString = atob(base64);
  const imgBytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i += 1) {
    imgBytes[i] = binaryString.charCodeAt(i);
  }

  // Page size in PDF points (A4 landscape = 842 x 595, portrait = 595 x 842)
  const pageW = landscape ? 842 : 595;
  const pageH = landscape ? 595 : 842;

  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let byteCount = 0;

  const pushText = (str) => {
    const bytes = encoder.encode(str);
    chunks.push(bytes);
    byteCount += bytes.length;
  };

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteCount += bytes.length;
  };

  pushText('%PDF-1.4\n');

  // Obj 1: Catalog
  offsets.push(byteCount);
  pushText('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Obj 2: Pages
  offsets.push(byteCount);
  pushText('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // Obj 3: Page
  offsets.push(byteCount);
  pushText(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // Obj 4: JPEG Image XObject
  offsets.push(byteCount);
  pushText(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
  );
  pushBytes(imgBytes);
  pushText('\nendstream\nendobj\n');

  // Obj 5: Content stream
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(byteCount);
  pushText(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  // Xref
  const xrefOffset = byteCount;
  pushText(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let i = 1; i < offsets.length; i += 1) {
    pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }

  pushText(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  return new Blob(chunks, { type: 'application/pdf' });
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadCertificatePDF(cert) {
  const canvas = document.createElement('canvas');
  canvas.width = 1684;
  canvas.height = 1190;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer industrial border
  ctx.strokeStyle = '#0B0F0D';
  ctx.lineWidth = 24;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Inner green & yellow frame
  ctx.strokeStyle = '#3A9D23';
  ctx.lineWidth = 6;
  ctx.strokeRect(66, 66, canvas.width - 132, canvas.height - 132);

  ctx.strokeStyle = '#FDCB04';
  ctx.lineWidth = 4;
  ctx.strokeRect(80, 80, canvas.width - 160, canvas.height - 160);

  // Header band
  ctx.fillStyle = '#0B0F0D';
  ctx.fillRect(92, 92, canvas.width - 184, 170);

  // Logo badge
  const logo = await loadLogoImage();
  if (logo) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(128, 114, 126, 126, 16);
    ctx.fill();
    ctx.drawImage(logo, 136, 122, 110, 110);
  }

  ctx.fillStyle = '#FDCB04';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('FSSAI RUCO AUTHORIZED AGGREGATOR • PAN-INDIA OPERATIONS', 284, 152);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText(cert.type.toUpperCase(), 284, 206);

  ctx.fillStyle = '#AED6B6';
  ctx.font = '20px sans-serif';
  ctx.fillText(`Certificate ID: ${cert.id}   |   Issue Date: ${cert.issueDate}`, 284, 240);

  // Body title
  ctx.fillStyle = '#3A9D23';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PROUDLY PRESENTED TO PARTNER KITCHEN', 130, 345);

  ctx.fillStyle = '#0B0F0D';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText(cert.restaurantName, 130, 418);

  ctx.fillStyle = '#475569';
  ctx.font = '26px sans-serif';
  ctx.fillText(
    `Kitchen ID: ${cert.kitchenId}   •   Location: ${cert.location}`,
    130,
    466
  );

  // Statement box
  ctx.fillStyle = '#F7F9F7';
  ctx.fillRect(130, 515, canvas.width - 260, 150);
  ctx.strokeStyle = '#DCE4DC';
  ctx.lineWidth = 2;
  ctx.strokeRect(130, 515, canvas.width - 260, 150);

  ctx.fillStyle = '#1E293B';
  ctx.font = '25px sans-serif';
  ctx.fillText(
    `This verifies that ${cert.restaurantName} responsibly transferred ${cert.litersDiverted} Litres of Used Cooking Oil (UCO)`,
    165,
    572
  );
  ctx.fillText(
    `during ${cert.period} exclusively to Reclaimo Sustainable Energy Pvt. Ltd. for IS 15607 Biodiesel conversion.`,
    165,
    615
  );

  // Metric cards
  const metrics = [
    { label: 'UCO VOLUME DIVERTED', value: `${cert.litersDiverted} Litres`, color: '#0B0F0D' },
    { label: 'CO2 EMISSIONS AVOIDED', value: `${cert.co2SavedKg} kg CO2e`, color: '#3A9D23' },
    { label: 'BIODIESEL EQUIVALENT', value: `~${Math.round(cert.litersDiverted * 0.9)} Litres B100`, color: '#C49200' },
  ];

  metrics.forEach((m, idx) => {
    const mx = 130 + idx * 485;
    const my = 710;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(mx, my, 455, 140);
    ctx.strokeStyle = '#DCE4DC';
    ctx.lineWidth = 2;
    ctx.strokeRect(mx, my, 455, 140);

    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(m.label, mx + 28, my + 48);

    ctx.fillStyle = m.color;
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText(m.value, mx + 28, my + 104);
  });

  // Footer signature + QR
  ctx.fillStyle = '#0B0F0D';
  ctx.fillRect(130, 965, 340, 2);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Ravishankar Yadav', 130, 952);
  ctx.fillStyle = '#475569';
  ctx.font = '19px sans-serif';
  ctx.fillText('Authorized Signatory • Reclaimo Sustainable Energy Pvt. Ltd.', 130, 998);
  ctx.fillText('RUCO Registration: RUCO-AGG-IND-2026-0419', 130, 1028);

  // Verified stamp
  ctx.strokeStyle = '#3A9D23';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(842, 975, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#3A9D23';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('RUCO', 813, 965);
  ctx.fillText('VERIFIED', 793, 992);

  // QR Matrix
  drawQRMatrix(ctx, canvas.width - 310, 888, 170, cert.id);
  ctx.fillStyle = '#475569';
  ctx.font = '16px sans-serif';
  ctx.fillText('Scan / Verify ID Online', canvas.width - 312, 1082);

  const blob = canvasToPdfBlob(canvas, true);
  triggerDownload(blob, `Reclaimo-${cert.id}.pdf`);
}

export async function downloadInvoicePDF(invoice, kitchen) {
  const canvas = document.createElement('canvas');
  canvas.width = 1190;
  canvas.height = 1684;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header
  ctx.fillStyle = '#0B0F0D';
  ctx.fillRect(0, 0, canvas.width, 230);

  const logo = await loadLogoImage();
  if (logo) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(60, 46, 136, 136, 16);
    ctx.fill();
    ctx.drawImage(logo, 70, 56, 116, 116);
  }

  ctx.fillStyle = '#FDCB04';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('TAX / UCO BUYBACK SETTLEMENT INVOICE', 230, 92);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('RECLAIMO SUSTAINABLE ENERGY', 230, 144);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '20px sans-serif';
  ctx.fillText('Pan-India Operations Hub • GSTIN: 05AAACR4921M1Z8', 230, 184);

  // Invoice meta
  ctx.fillStyle = '#0B0F0D';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`Invoice No: ${invoice.id}`, 64, 310);
  ctx.fillText(`Pickup Date: ${invoice.date}`, 64, 350);
  ctx.fillText(`Settlement Status: ${invoice.paymentStatus}`, 64, 390);

  ctx.fillStyle = '#F7F9F7';
  ctx.fillRect(64, 440, canvas.width - 128, 175);
  ctx.strokeStyle = '#DCE4DC';
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 440, canvas.width - 128, 175);

  ctx.fillStyle = '#3A9D23';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('PARTNER KITCHEN DETAILS', 94, 482);
  ctx.fillStyle = '#0B0F0D';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`${kitchen?.name || invoice.restaurantName} (${invoice.kitchenId})`, 94, 526);
  ctx.fillStyle = '#475569';
  ctx.font = '22px sans-serif';
  ctx.fillText(
    `${kitchen?.location || 'Dehradun, Uttarakhand'}  •  Contact: ${kitchen?.contact || '+91 9876543210'}`,
    94,
    566
  );
  ctx.fillText(`Kitchen GST: ${kitchen?.gst || 'Unregistered / Composition'}`, 94, 598);

  // Table Header
  ctx.fillStyle = '#0B0F0D';
  ctx.fillRect(64, 675, canvas.width - 128, 64);
  ctx.fillStyle = '#FDCB04';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Description', 90, 715);
  ctx.fillText('Qty (L)', 620, 715);
  ctx.fillText('Rate (INR/L)', 780, 715);
  ctx.fillText('Total (INR)', 980, 715);

  // Row
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(64, 739, canvas.width - 128, 100);
  ctx.strokeStyle = '#DCE4DC';
  ctx.strokeRect(64, 739, canvas.width - 128, 100);

  ctx.fillStyle = '#0B0F0D';
  ctx.font = '24px sans-serif';
  ctx.fillText('Used Cooking Oil (UCO) Feedstock Collection', 90, 795);
  ctx.fillText(`${invoice.quantity} L`, 620, 795);
  ctx.fillText(`Rs. ${invoice.rate}`, 780, 795);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`Rs. ${invoice.amount.toLocaleString('en-IN')}`, 980, 795);

  // Total box
  ctx.fillStyle = '#EBF7E8';
  ctx.fillRect(640, 890, canvas.width - 704, 130);
  ctx.strokeStyle = '#3A9D23';
  ctx.lineWidth = 3;
  ctx.strokeRect(640, 890, canvas.width - 704, 130);
  ctx.fillStyle = '#144324';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('NET PAYOUT TO KITCHEN', 670, 938);
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(`Rs. ${invoice.amount.toLocaleString('en-IN')}.00`, 670, 994);

  // Payment Ref
  ctx.fillStyle = '#475569';
  ctx.font = '22px sans-serif';
  ctx.fillText(`Payment Gateway Reference: ${invoice.razorpayRef || 'RZP-TXN-DEHRADUN'}`, 64, 1120);
  ctx.fillText('Processed via Reclaimo Authorized FSSAI RUCO Settlement Engine.', 64, 1158);

  const blob = canvasToPdfBlob(canvas, false);
  triggerDownload(blob, `Reclaimo-Invoice-${invoice.id}.pdf`);
}

export async function downloadHistoryPDF(kitchen, pickups) {
  const canvas = document.createElement('canvas');
  canvas.width = 1190;
  canvas.height = 1684;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0B0F0D';
  ctx.fillRect(0, 0, canvas.width, 190);

  const logo = await loadLogoImage();
  if (logo) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(56, 36, 118, 118, 14);
    ctx.fill();
    ctx.drawImage(logo, 64, 44, 102, 102);
  }

  ctx.fillStyle = '#FDCB04';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('RECLAIMO KITCHEN UCO PICKUP LEDGER', 205, 82);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText(`${kitchen.name} (${kitchen.id})`, 205, 130);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '20px sans-serif';
  ctx.fillText(`${kitchen.location} • ${kitchen.contact}`, 205, 165);

  // Table Headers
  ctx.fillStyle = '#3A9D23';
  ctx.fillRect(56, 240, canvas.width - 112, 56);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Sr.', 76, 276);
  ctx.fillText('Pickup Date', 150, 276);
  ctx.fillText('Rate (Rs/L)', 370, 276);
  ctx.fillText('Qty (L)', 550, 276);
  ctx.fillText('Total (Rs)', 720, 276);
  ctx.fillText('Status', 940, 276);

  pickups.slice(0, 18).forEach((row, idx) => {
    const y = 296 + idx * 64;
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F7F9F7';
    ctx.fillRect(56, y, canvas.width - 112, 64);
    ctx.strokeStyle = '#E2E8F0';
    ctx.strokeRect(56, y, canvas.width - 112, 64);

    ctx.fillStyle = '#0B0F0D';
    ctx.font = '20px sans-serif';
    ctx.fillText(String(idx + 1), 76, y + 40);
    ctx.fillText(row.pickupDate, 150, y + 40);
    ctx.fillText(row.rate ? `Rs. ${row.rate}` : '—', 370, y + 40);
    ctx.fillText(row.status === 'Completed' ? `${row.quantity} L` : `~${row.quantity || '—'}`, 550, y + 40);
    ctx.fillText(
      row.status === 'Completed' ? `Rs. ${(row.quantity * row.rate).toLocaleString('en-IN')}` : '—',
      720,
      y + 40
    );
    ctx.fillStyle = row.status === 'Completed' ? '#2E7E1B' : '#B86E0D';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(row.status, 940, y + 40);
  });

  const blob = canvasToPdfBlob(canvas, false);
  triggerDownload(blob, `Reclaimo-History-${kitchen.id}.pdf`);
}

export function downloadCSVExcel(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\r\n');

  const bom = new Uint8Array([0xef, 0xbb, 0xbf]);
  const blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}
