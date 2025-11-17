const fs = require("node:fs");
const path = require("node:path");
const PDFDocument = require("pdfkit");
const { ArabicShaper } = require("arabic-persian-reshaper");
const bidiFactory = require("bidi-js");
const content = require("../data/report-content.json");

const OUTPUT_PATH = path.join(process.cwd(), "public", "inflation-report.pdf");
const FONT_PATH = path.join(process.cwd(), "public", "fonts", "NotoNaskhArabic-Regular.ttf");

const bidi = bidiFactory();
const shaper = ArabicShaper;
const arabicRegex = /[\u0600-\u06FF]/;
const diacriticsRegex = /[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED]/g;

function shapeArabicText(text) {
  const reshaped = shaper.convertArabic(text);
  const result = bidi.getEmbeddingLevels(reshaped, "rtl");
  return bidi.getReorderedString(reshaped, result);
}

function shapeIfArabic(text) {
  return arabicRegex.test(text) ? shapeArabicText(text) : text;
}

function prepareText(text) {
  return shapeIfArabic(text.replace(diacriticsRegex, ""));
}

async function fetchImageBuffer(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch image ${url}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function main() {
  await fs.promises.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  const stream = fs.createWriteStream(OUTPUT_PATH);
  const doc = new PDFDocument({ size: "A4", margin: 50 });
  doc.pipe(stream);

  doc.registerFont("NotoNaskh", FONT_PATH);
  const setFontSize = (size) => {
    doc.font("NotoNaskh", size, { features: [] });
  };
  setFontSize(12);
  doc.info.Title = content.reportMetadata.title;
  doc.info.Author = content.reportMetadata.author;
  doc.info.Subject = content.reportMetadata.subject;
  doc.info.Keywords = content.reportMetadata.keywords.join(", ");
  doc.info.Creator = "منصة الأبحاث الذكية";

  const currentYear = new Date().getFullYear();

  setFontSize(24);
  doc.fillColor("#1d4ed8").text(prepareText(content.reportMetadata.title), {
    align: "center",
  });

  doc.moveDown(0.5);
  setFontSize(12);
  doc.fillColor("#0f172a").text(prepareText(content.reportMetadata.description), {
    align: "right",
  });

  doc.moveDown();
  content.metadataItems.forEach((item) => {
    setFontSize(12);
    doc.fillColor("#0ea5e9").text(`${prepareText(item.label)}: ${prepareText(item.value)}`, {
      align: "right",
    });
  });

  doc.moveDown();

  for (const section of content.sections) {
    doc.moveDown();
    setFontSize(18);
    doc.fillColor("#0ea5e9").text(prepareText(section.title), {
      align: "right",
    });

    doc.moveDown(0.3);
    setFontSize(12);
    doc.fillColor("#0f172a");

    section.paragraphs.forEach((paragraph) => {
      doc.text(prepareText(paragraph), {
        align: "right",
        paragraphGap: 6,
      });
    });

    if (section.image) {
      try {
        const buffer = await fetchImageBuffer(section.image.src);
        doc.moveDown(0.5);
        doc.image(buffer, {
          fit: [420, 260],
          align: "center",
          valign: "center",
        });
        doc.moveDown(0.2);
        setFontSize(10);
        doc.fillColor("#475569").text(prepareText(section.image.caption), {
          align: "center",
        });
        setFontSize(12);
        doc.fillColor("#0f172a");
      } catch (error) {
        doc.moveDown(0.5);
        setFontSize(10);
        doc.fillColor("#ef4444").text(prepareText("تعذر تحميل الصورة"), { align: "center" });
        setFontSize(12);
        doc.fillColor("#0f172a");
      }
    }
  }

  doc.moveDown(1.2);
  setFontSize(16);
  doc.fillColor("#0ea5e9").text(prepareText("مراجع مختارة"), {
    align: "right",
  });

  doc.moveDown(0.3);
  setFontSize(12);
  doc.fillColor("#0f172a");
  content.references.forEach((reference) => {
    doc.text(prepareText(reference.label), { align: "right" });
    doc.moveDown(0.1);
    setFontSize(11);
    doc.fillColor("#1d4ed8").text(reference.url, {
      align: "left",
      paragraphGap: 4,
      link: reference.url,
      underline: true,
    });
    setFontSize(12);
    doc.fillColor("#0f172a");
  });

  doc.moveDown();
  setFontSize(11);
  doc.fillColor("#64748b").text(
    prepareText(`تم إعداد هذا البحث في ${currentYear} بواسطة ${content.reportMetadata.author}.`),
    {
      align: "center",
    }
  );

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on("finish", resolve);
    stream.on("error", reject);
  });

  console.log(`PDF generated at ${OUTPUT_PATH}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
