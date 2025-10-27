require('dotenv').config();
const mongoose = require('mongoose');
const Application = require('./models/Application');

// MongoDB'ye bağlan
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB bağlantısı kuruldu');
    clearApplications();
  })
  .catch((error) => {
    console.error('❌ MongoDB bağlantı hatası:', error);
    process.exit(1);
  });

async function clearApplications() {
  try {
    // Tüm başvuruları say
    const count = await Application.countDocuments();
    console.log(`📊 Veritabanında ${count} başvuru bulundu`);

    if (count === 0) {
      console.log('✅ Veritabanı zaten temiz!');
      process.exit(0);
    }

    // Kullanıcıdan onay al
    const readline = require('readline');
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    rl.question(`⚠️  ${count} başvuruyu silmek istediğinize emin misiniz? (y/N): `, async (answer) => {
      if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
        // Tüm başvuruları sil
        const result = await Application.deleteMany({});
        console.log(`🗑️  ${result.deletedCount} başvuru silindi`);
        console.log('✅ Veritabanı temizlendi!');
        console.log('');
        console.log('🔄 Artık sadece ana sayfadan gelen gerçek başvurular görünecek.');
      } else {
        console.log('❌ İşlem iptal edildi');
      }
      
      rl.close();
      mongoose.connection.close();
    });

  } catch (error) {
    console.error('❌ Temizleme hatası:', error);
    mongoose.connection.close();
  }
}