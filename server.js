// ✅ TÜRKİYE TREND RADAR API (20 Trend ile Sınırlı)
import express from "express";
import fetch from "node-fetch";
import * as cheerio from "cheerio";

const app = express();
const PORT = 3000;

// CORS ayarı: Her yerden erişime izin verir
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  next();
});

// Trend verilerini çeken endpoint
app.get("/trends", async (req, res) => {
  try {
    const url = "https://trends24.in/turkey/";
    
    // Trend verisini çek
    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);

    const trends = [];

    // 🔹 Sadece trend listesindeki <a> etiketlerini al
    // Trends24 sayfasındaki listeyi çeker
    $("ol.trend-card__list li a").each((i, el) => {
      const trend = $(el).text().trim();
      // Geçerli trendleri diziye ekle (URL içermeyenler)
      if (trend && !trend.startsWith("http")) {
        trends.push(trend);
      }
    });

    // 🛑 İstek üzerine, sonuçları en fazla 20 adet ile sınırla
    const limitedTrends = trends.slice(0, 20);

    const now = new Date();
    console.log(`✅ Trendler güncellendi: ${limitedTrends.length} adet (${now.toLocaleTimeString()})`);

    // API cevabını döndür
    res.json({
      trends: limitedTrends,
      lastUpdated: now.toISOString(),
    });
  } catch (err) {
    console.error("🚨 Trend çekme hatası:", err.message);
    // Hata durumunda 500 status code ile cevap ver
    res.status(500).json({ error: "Trend verileri alınamadı", details: err.message });
  }
});

app.listen(PORT, () =>
  console.log(`🚀 Trend API aktif: http://localhost:${PORT}/trends`)
);
