const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// 1. ÇEVRE DEĞİŞKENLERİNİ (.env) YÜKLE
dotenv.config();

// 2. EXPRESS UYGULAMASINI BAŞLAT
const app = express();

// 3. TEMEL ARA KATMANLAR (MIDDLEWARES)
app.use(cors()); // Güvenlik: Farklı kaynaklardan gelen isteklere izin ver
app.use(express.json()); // Gelen JSON formatındaki verileri okuyabilmek için
app.use(express.urlencoded({ extended: true })); // Form verilerini okuyabilmek için

// 4. YÜKLENEN GÖRSELLERİ DIŞARI AÇMA (STATIC FOLDER)
// Admin panelinde veya profilde kanıt/ilan resimlerinin gözükebilmesi için uploads klasörünü dışa açıyoruz
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 5. ROTALAR (API UÇ NOKTALARI)
// Yazdığımız tüm modüler yolları ana motora bağlıyoruz
const authRoutes = require('./routes/authRoutes');
const campaignRoutes = require('./routes/campaignRoutes');
const aiRoutes = require('./routes/aiRoutes');
const startCronJobs = require('./utils/cronJobs');
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/ai', aiRoutes);
// ... (Diğer API Rotaları)
app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/ai', aiRoutes);

// ==========================================
// 🔥 GLOBAL HATA YAKALAYICI (HTML YERİNE JSON DÖNER)
// ==========================================
app.use((err, req, res, next) => {
    console.error("🚨 Sunucu Hatası Yakalandı:", err.message);
    res.status(500).json({ 
        success: false, 
        message: 'Yükleme sırasında bir hata oluştu.', 
        error: err.message 
    });
});
// ==========================================

// 6. ÖN YÜZÜ (FRONTEND) SUNUCUYA BAĞLAMA
// ...
// 6. ÖN YÜZÜ (FRONTEND) SUNUCUYA BAĞLAMA
// Backend'den bir üst klasöre (TAKAS-APP) çıkıp frontend klasöründeki HTML/CSS/JS dosyalarını sunuyoruz
app.use(express.static(path.join(__dirname, '../frontend')));

// Admin paneline direkt erişim için özel yönlendirme
app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/admin.html'));
});

// Yukarıdaki API veya Admin rotaları haricindeki tüm girişleri Ana Sayfaya (index.html) yönlendir
app.get(/(.*)/, (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});
// 7. VERİTABANI BAĞLANTISI VE MOTORU ATEŞLEME
const PORT = process.env.PORT || 5000;

// .env dosyasındaki MONGO_URI ile veritabanına bağlan
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB Veritabanına Başarıyla Bağlanıldı!');
        
        // Veritabanı sorunsuz bağlandıysa sunucuyu dinlemeye başla
        app.listen(PORT, () => {
            console.log(`🚀 Takas-App Motoru Tıkır Tıkır Çalışıyor!`);
            console.log(`🌐 Tarayıcıdan giriş yapmak için: http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('❌ MongoDB Bağlantı Hatası:', error.message);
        process.exit(1); // Kritik hata varsa sunucuyu güvenli bir şekilde durdur
    });

    startCronJobs(); // Temizlik robotunu başlat