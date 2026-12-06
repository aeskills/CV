/**
 * Client-Side Certificate of Participation Generator (HTML5 Canvas -> PNG)
 * Produces a crisp 1600x1040 Adobe Express for Education Creative Activity
 * Certificate of Participation matching the official template design — zero external dependencies.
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
  certificateTitle = "Certificate of Participation",
  certPrefix = "CV-AE",
} = {}) {
  const width = 1600;
  const height = 1040;
  const radius = 26;
  const topBannerH = 326;
  const botBannerH = 164;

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

  // Clip entire certificate inside a clean rounded card
  ctx.save();
  drawRoundedRect(ctx, 0, 0, width, height, radius);
  ctx.clip();

  // 1. Crisp Pure White Card Base
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // =========================================================================
  // 2. TOP VIBRANT ADOBE EXPRESS SPECTRUM BANNER
  //    Magenta -> Red-Orange -> Luminous Yellow -> Electric Lime Green
  // =========================================================================
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, topBannerH);
  ctx.clip();

  const topGrad = ctx.createLinearGradient(0, 0, width, 0);
  topGrad.addColorStop(0.0, "#ff0099");
  topGrad.addColorStop(0.24, "#ff0090");
  topGrad.addColorStop(0.36, "#ff3c00");
  topGrad.addColorStop(0.54, "#ffaa00");
  topGrad.addColorStop(0.70, "#e2ff00");
  topGrad.addColorStop(0.86, "#40f000");
  topGrad.addColorStop(1.0, "#00e600");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, topBannerH);

  // Soft angled magenta-to-crimson facet on left-center (matches diagonal sweep in reference)
  const facetGrad = ctx.createLinearGradient(0, 0, width * 0.42, topBannerH);
  facetGrad.addColorStop(0, "rgba(255, 0, 145, 0.82)");
  facetGrad.addColorStop(0.65, "rgba(255, 0, 128, 0.55)");
  facetGrad.addColorStop(1, "rgba(255, 56, 0, 0)");
  ctx.fillStyle = facetGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.32, 0);
  ctx.lineTo(width * 0.39, topBannerH);
  ctx.lineTo(0, topBannerH);
  ctx.closePath();
  ctx.fill();

  // Decorative fine white line-art creative pencil / flowing ribbon flourish on right edge
  ctx.strokeStyle = "rgba(255, 255, 255, 0.48)";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Left flowing creative curve
  ctx.beginPath();
  ctx.moveTo(1205, 8);
  ctx.bezierCurveTo(1235, 92, 1320, 118, 1345, 196);
  ctx.lineTo(1366, 260);
  ctx.stroke();

  // Right flowing creative curve
  ctx.beginPath();
  ctx.moveTo(1538, 10);
  ctx.bezierCurveTo(1535, 118, 1435, 112, 1405, 198);
  ctx.lineTo(1386, 260);
  ctx.stroke();

  // Inner loop swirl above pencil nib
  ctx.beginPath();
  ctx.moveTo(1352, 8);
  ctx.bezierCurveTo(1322, 76, 1388, 120, 1425, 100);
  ctx.bezierCurveTo(1465, 78, 1468, 22, 1434, 8);
  ctx.stroke();

  // Stylized pencil tip & baseline rules
  ctx.beginPath();
  ctx.moveTo(1356, 232);
  ctx.lineTo(1396, 232);
  ctx.lineTo(1376, 286);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(1284, 304);
  ctx.lineTo(1488, 304);
  ctx.moveTo(1306, 314);
  ctx.lineTo(1468, 314);
  ctx.stroke();

  // Top-left brand text: "Adobe Express / for Education"
  ctx.textAlign = "left";
  ctx.fillStyle = "#180a26";
  ctx.font = "800 32px 'Plus Jakarta Sans', 'Inter', sans-serif";
  ctx.fillText("Adobe Express", 48, 72);
  ctx.font = "800 30px 'Plus Jakarta Sans', 'Inter', sans-serif";
  ctx.fillText("for Education", 48, 112);

  // Center white bold banner heading
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0, 0, 0, 0.14)";
  ctx.shadowBlur = 12;
  ctx.font = "800 44px 'Plus Jakarta Sans', 'Inter', sans-serif";
  ctx.fillText("Adobe Express for Education", width / 2, 174);
  ctx.font = "800 52px 'Plus Jakarta Sans', 'Inter', sans-serif";
  ctx.fillText("Creative Activity", width / 2, 240);
  ctx.shadowBlur = 0;
  ctx.restore();

  // =========================================================================
  // 3. CLEAN WHITE CENTER BODY (Exact Hierarchy from Reference)
  // =========================================================================
  ctx.textAlign = "center";

  // Main Title
  ctx.fillStyle = "#1b1035";
  ctx.font = "800 62px 'Plus Jakarta Sans', 'Inter', sans-serif";
  ctx.fillText(certificateTitle || "Certificate of Participation", width / 2, 434);

  // Subtitle
  ctx.fillStyle = "#22133d";
  ctx.font = "700 24px 'Plus Jakarta Sans', 'Inter', sans-serif";
  ctx.fillText("This is presented to", width / 2, 488);

  // Student Name (elegant bold italic serif, auto-sized for long names)
  const cleanName = String(studentName || "Student").trim();
  let nameSize = 60;
  ctx.font = `italic 700 ${nameSize}px 'Playfair Display', Georgia, serif`;
  while (ctx.measureText(cleanName).width > 1060 && nameSize > 32) {
    nameSize -= 3;
    ctx.font = `italic 700 ${nameSize}px 'Playfair Display', Georgia, serif`;
  }
  ctx.fillStyle = "#260f47";
  ctx.fillText(cleanName, width / 2, 578);

  // Crisp signature underline directly beneath the name
  ctx.strokeStyle = "#31204c";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 380, 604);
  ctx.lineTo(width / 2 + 380, 604);
  ctx.stroke();

  // School & Class-Section Line (e.g., "Chinmaya Vidyalaya, Class 10-A")
  const gradeWithSection =
    grade && section ? `${grade}-${section}` : grade || (section ? `Section ${section}` : "");
  const schoolClassLine = [schoolName, gradeWithSection].filter(Boolean).join(", ");
  ctx.fillStyle = "#3d2f54";
  ctx.font = "500 25px 'DM Sans', 'Inter', sans-serif";
  ctx.fillText(schoolClassLine, width / 2, 650);

  // Two-line Citation Text (exact wording from reference)
  ctx.fillStyle = "#33264a";
  ctx.font = "500 24px 'DM Sans', 'Inter', sans-serif";
  ctx.fillText(
    "for actively participating in the Adobe Express for Education Creative Activity",
    width / 2,
    732
  );
  ctx.fillText(
    "and demonstrating creativity and innovative use of the platform.",
    width / 2,
    772
  );

  // =========================================================================
  // 4. BOTTOM VIBRANT SPECTRUM FOOTER STRIP
  //    Sky Blue -> Electric Violet -> Vivid Purple -> Hot Magenta-Red
  // =========================================================================
  const botY = height - botBannerH;
  const botGrad = ctx.createLinearGradient(0, botY, width, botY);
  botGrad.addColorStop(0.0, "#63a6ff");
  botGrad.addColorStop(0.11, "#6c5cff");
  botGrad.addColorStop(0.24, "#8400ff");
  botGrad.addColorStop(0.48, "#b000f5");
  botGrad.addColorStop(0.76, "#e600b8");
  botGrad.addColorStop(1.0, "#ff006a");
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, botY, width, botBannerH);

  // Right-aligned award date
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 24px 'DM Sans', 'Inter', sans-serif";
  ctx.fillText(`The certificate is awarded on: ${dateStr}`, width - 56, botY + 92);

  // Subtle card border
  ctx.restore();
  ctx.strokeStyle = "rgba(27, 16, 53, 0.08)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 1, 1, width - 2, height - 2, radius);
  ctx.stroke();

  return {
    certId,
    dataUrl: canvas.toDataURL("image/png"),
    fileName: `${cleanName.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "Student"}-Certificate-of-Participation.png`,
  };
}
