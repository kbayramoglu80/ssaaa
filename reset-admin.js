require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');

// MongoDB'ye bağlan
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB bağlantısı kuruldu');
    resetAdmin();
  })
  .catch((error) => {
    console.error('❌ MongoDB bağlantı hatası:', error);
    process.exit(1);
  });

async function resetAdmin() {
  try {
    // Mevcut admin hesabını sil
    const deleteResult = await Admin.deleteMany({ username: 'admin' });
    console.log(`🗑️  ${deleteResult.deletedCount} admin hesabı silindi`);

    // Güvenli şifre oluştur
    const securePassword = 'Paron2024!Tech@Admin';

    // Yeni admin oluştur
    const admin = new Admin({
      username: 'admin',
      email: 'admin@paronteknoloji.com',
      password: securePassword, // Bu otomatik olarak hash'lenecek
      role: 'superadmin'
    });

    await admin.save();

    console.log('🎉 Admin hesabı başarıyla yeniden oluşturuldu!');
    console.log('📋 Giriş Bilgileri:');
    console.log('   🔑 Admin Şifresi: Paron2024!Tech@Admin');
    console.log('');
    console.log('🔐 Bu şifre ile giriş yapabilirsiniz!');
    console.log('🌐 Admin paneli: http://localhost:3000/admin.html');

  } catch (error) {
    console.error('❌ Admin sıfırlanırken hata:', error);
  } finally {
    mongoose.connection.close();
  }
}