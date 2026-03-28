const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String }, // Google ile girenlerde boş olabilir
  googleId: { type: String },
  balance: { type: Number, default: 0 },
  trustScore: { type: Number, default: 100 },
  isBanned: { type: Boolean, default: false },
  
  // 🔥 YENİ EKLENEN SaaS ÖZELLİKLERİ:
  avatar: { type: String, default: '' }, // Profil fotoğrafı dosya yolu
  notifications: {
      tradeAlerts: { type: Boolean, default: true }, // Takas bildirimleri
      systemEmails: { type: Boolean, default: true } // Sistem duyuruları
  },

  // OTP (Mail Doğrulama) ve Şifre Sıfırlama Alanları
  isVerified: { type: Boolean, default: false },
  verificationCode: { type: String },
  resetPasswordCode: { type: String },
  codeExpires: { type: Date }
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

module.exports = mongoose.model('User', userSchema);