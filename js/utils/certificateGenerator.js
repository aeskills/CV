/**
 * Client-Side Certificate of Participation Generator (HTML5 Canvas -> PNG)
 * Produces a high-resolution (1600x1130) Kesariya, Gold & Warm Off-White certificate
 * branded to the active tenant config — zero external dependencies.
 */

function makeCertId(prefix = "CV-AE") {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${y}${m}${d}-${rand}`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function generateCertificate({
  studentName = "",
  schoolName = "",
  grade = "",
  section = "",
  brandName = "Chinmaya Vidyalaya X Adobe Express for Education",
  regionName = "Chinmaya Vidyalaya",
  certificateTitle = "Certificate of Participation",
  certificateSubtitle = "has successfully completed all three creative classroom activities using Adobe Express for Education — Comic Strip Creation, Generative AI Design, and Character Animation.",
  certPrefix = "CV-AE",
} = {}) {
  const width = 1600;
  const height = 1130;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const certId = makeCertId(certPrefix);
  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // 1. Warm Off-White Pearl Base
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, "#fffdf9");
  bgGrad.addColorStop(0.5, "#fcf6ec");
  bgGrad.addColorStop(1, "#fff4e4");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle sunlit corner halos
  const halo1 = ctx.createRadialGradient(140, 140, 20, 140, 140, 460);
  halo1.addColorStop(0, "rgba(255, 107, 0, 0.14)");
  halo1.addColorStop(1, "rgba(255, 107, 0, 0)");
  ctx.fillStyle = halo1;
  ctx.fillRect(0, 0, width, height);

  const halo2 = ctx.createRadialGradient(width - 140, height - 140, 20, width - 140, height - 140, 520);
  halo2.addColorStop(0, "rgba(244, 161, 0, 0.16)");
  halo2.addColorStop(1, "rgba(244, 161, 0, 0)");
  ctx.fillStyle = halo2;
  ctx.fillRect(0, 0, width, height);

  // 2. Top & Bottom Kesariya-Gold Ribbons
  const ribbonGrad = ctx.createLinearGradient(0, 0, width, 0);
  ribbonGrad.addColorStop(0, "#d93800");
  ribbonGrad.addColorStop(0.32, "#ff6b00");
  ribbonGrad.addColorStop(0.65, "#ffb703");
  ribbonGrad.addColorStop(1, "#e85d04");
  ctx.fillStyle = ribbonGrad;
  ctx.fillRect(0, 0, width, 18);
  ctx.fillRect(0, height - 18, width, 18);

  // 3. Double Decorative Frame
  ctx.strokeStyle = "rgba(232, 93, 4, 0.32)";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 44, 44, width - 88, height - 88, 28);
  ctx.stroke();

  ctx.strokeStyle = "rgba(244, 161, 0, 0.45)";
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 62, 62, width - 124, height - 124, 20);
  ctx.stroke();

  // 4. Top Brand Pill
  ctx.fillStyle = "#ffebd6";
  drawRoundedRect(ctx, width / 2 - 330, 108, 660, 50, 25);
  ctx.fill();
  ctx.strokeStyle = "rgba(232, 93, 4, 0.32)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#9a3412";
  ctx.font = "800 20px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText(brandName.toUpperCase(), width / 2, 140);

  // 5. Main Certificate Title
  const titleGrad = ctx.createLinearGradient(width / 2 - 360, 0, width / 2 + 360, 0);
  titleGrad.addColorStop(0, "#2a1508");
  titleGrad.addColorStop(0.45, "#c84300");
  titleGrad.addColorStop(1, "#e85d04");
  ctx.fillStyle = titleGrad;
  ctx.font = "700 66px 'Playfair Display', Georgia, serif";
  ctx.fillText(certificateTitle, width / 2, 258);

  // Accent divider line
  ctx.fillStyle = ribbonGrad;
  drawRoundedRect(ctx, width / 2 - 110, 284, 220, 5, 3);
  ctx.fill();

  // 6. "This certificate is proudly presented to"
  ctx.fillStyle = "#7c5a43";
  ctx.font = "600 24px 'DM Sans', Inter, sans-serif";
  ctx.fillText("THIS CERTIFICATE IS PROUDLY PRESENTED TO", width / 2, 355);

  // 7. Student Name (auto-sized if long)
  const cleanName = String(studentName || "Student").trim();
  let nameSize = 68;
  ctx.font = `800 ${nameSize}px 'Plus Jakarta Sans', Inter, sans-serif`;
  while (ctx.measureText(cleanName).width > 1220 && nameSize > 34) {
    nameSize -= 4;
    ctx.font = `800 ${nameSize}px 'Plus Jakarta Sans', Inter, sans-serif`;
  }
  ctx.fillStyle = "#2a1508";
  ctx.fillText(cleanName, width / 2, 448);

  // Underline under name
  ctx.strokeStyle = "rgba(232, 93, 4, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 360, 474);
  ctx.lineTo(width / 2 + 360, 474);
  ctx.stroke();

  // 8. Class, Section & School Line
  const classPart = [grade, section ? `Section ${section}` : ""].filter(Boolean).join(" • ");
  const metaLine = [classPart, schoolName].filter(Boolean).join("  |  ");
  ctx.fillStyle = "#9a3412";
  ctx.font = "700 26px 'DM Sans', Inter, sans-serif";
  ctx.fillText(metaLine, width / 2, 532);

  // 9. Body Copy (wrapped cleanly)
  ctx.fillStyle = "#4e311e";
  ctx.font = "500 24px 'DM Sans', Inter, sans-serif";
  const words = certificateSubtitle.split(/\s+/);
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 1140) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((l, idx) => {
    ctx.fillText(l, width / 2, 608 + idx * 38);
  });

  // 10. 3 Activity Badges Row
  const pills = [
    "✓ Activity 1: Comic Strip",
    "✓ Activity 2: Generate Image",
    "✓ Activity 3: Animate a Character",
  ];
  const pillW = 340;
  const pillGap = 28;
  const startX = width / 2 - (pills.length * pillW + (pills.length - 1) * pillGap) / 2;
  const pillY = 748;

  pills.forEach((label, idx) => {
    const x = startX + idx * (pillW + pillGap);
    ctx.fillStyle = "#fff6ea";
    drawRoundedRect(ctx, x, pillY, pillW, 50, 25);
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 93, 4, 0.3)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#9a3412";
    ctx.font = "700 19px 'DM Sans', Inter, sans-serif";
    ctx.fillText(label, x + pillW / 2, pillY + 32);
  });

  // 11. Bottom Signature / Seal / Metadata Row
  const footY = 930;

  // Left: Date
  ctx.textAlign = "left";
  ctx.fillStyle = "#2a1508";
  ctx.font = "700 22px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText(dateStr, 150, footY);
  ctx.strokeStyle = "rgba(180, 83, 9, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, footY + 14);
  ctx.lineTo(430, footY + 14);
  ctx.stroke();
  ctx.fillStyle = "#86634b";
  ctx.font = "600 16px 'DM Sans', Inter, sans-serif";
  ctx.fillText("DATE OF ISSUE", 150, footY + 42);

  // Center: Gold-Kesariya Seal
  const sealX = width / 2;
  const sealY = footY + 4;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 54, 0, Math.PI * 2);
  const sealGrad = ctx.createLinearGradient(sealX - 54, sealY - 54, sealX + 54, sealY + 54);
  sealGrad.addColorStop(0, "#ff6b00");
  sealGrad.addColorStop(1, "#f4a100");
  ctx.fillStyle = sealGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sealX, sealY, 44, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 253, 249, 0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 16px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText("ADOBE", sealX, sealY - 4);
  ctx.font = "700 14px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText("EXPRESS", sealX, sealY + 16);

  // Right: Program Attribution
  ctx.textAlign = "right";
  ctx.fillStyle = "#2a1508";
  ctx.font = "700 22px 'Plus Jakarta Sans', Inter, sans-serif";
  ctx.fillText(regionName, width - 150, footY);
  ctx.beginPath();
  ctx.moveTo(width - 430, footY + 14);
  ctx.lineTo(width - 150, footY + 14);
  ctx.stroke();
  ctx.fillStyle = "#86634b";
  ctx.font = "600 16px 'DM Sans', Inter, sans-serif";
  ctx.fillText("ADOBE EXPRESS FOR EDUCATION", width - 150, footY + 42);

  // Bottom Certificate Ref ID
  ctx.textAlign = "center";
  ctx.fillStyle = "#916d55";
  ctx.font = "600 15px ui-monospace, Menlo, Consolas, monospace";
  ctx.fillText(`Certificate ID: ${certId}`, width / 2, height - 52);

  return {
    certId,
    dataUrl: canvas.toDataURL("image/png"),
    fileName: `${cleanName.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "Student"}-Adobe-Express-Certificate.png`,
  };
}
