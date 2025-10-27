require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');

// MongoDB'ye bağlan
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB bağlantısı kuruldu');
    createAdmin();
  })
  .catch((error) => {
    console.error('❌ MongoDB bağlantı hatası:', error);
    process.exit(1);
  });

async function createAdmin() {
  try {
    // Mevcut admin var mı kontrol et
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    
    if (existingAdmin) {
      console.log('⚠️  Admin kullanıcısı zaten mevcut!');
      console.log('📧 Email:', existingAdmin.email);
      console.log('👤 Kullanıcı adı:', existingAdmin.username);
      process.exit(0);
    }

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

    console.log('🎉 Admin hesabı başarıyla oluşturuldu!');
    console.log('📋 Giriş Bilgileri:');
    console.log('   🔑 Admin Şifresi: Paron2024!Tech@Admin');
    console.log('');
    console.log('🔐 Bu şifre güvenli bir şekilde saklanmalıdır!');
    console.log('🌐 Admin paneli: http://localhost:3000/admin.html');
    console.log('💡 Sadece şifre ile giriş yapabilirsiniz.');

  } catch (error) {
    console.error('❌ Admin oluşturulurken hata:', error);
  } finally {
    mongoose.connection.close();
  }
}