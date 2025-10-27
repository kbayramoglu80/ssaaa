const express = require('express');
const router = express.Router();
const Application = require('../models/Application');

// Başvuru kaydetme
router.post('/applications', async (req, res) => {
  try {
    const { name, email, phone, company, service, subject, message } = req.body;

    // Validation
    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Zorunlu alanlar eksik (Ad, E-posta, Telefon, Mesaj)'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Geçerli bir e-posta adresi giriniz'
      });
    }

    // Phone validation (Turkish phone format)
    const phoneRegex = /^(\+90|0)?[5][0-9]{9}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      return res.status(400).json({
        success: false,
        message: 'Geçerli bir telefon numarası giriniz'
      });
    }

    // Yeni başvuru oluştur
    const application = new Application({
      name,
      email,
      phone,
      company: company || '',
      service,
      subject: subject || '',
      message
    });

    await application.save();

    res.status(201).json({
      success: true,
      message: 'Başvurunuz başarıyla kaydedildi! En kısa sürede size dönüş yapacağız.',
      data: {
        id: application._id,
        name: application.name,
        service: application.service,
        createdAt: application.createdAt
      }
    });

  } catch (error) {
    console.error('Başvuru kaydetme hatası:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası. Lütfen tekrar deneyin.',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Tüm başvuruları getir (admin için)
router.get('/applications', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const applications = await Application.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Application.countDocuments();

    res.json({
      success: true,
      data: applications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Başvuruları getirme hatası:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Tek başvuru getir
router.get('/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const application = await Application.findById(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Başvuru bulunamadı'
      });
    }

    res.json({
      success: true,
      data: application
    });

  } catch (error) {
    console.error('Başvuru getirme hatası:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Başvuru güncelle (tüm alanlar)
router.put('/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, company, service, message, status } = req.body;

    // Validation
    if (!name || !email || !phone || !service || !message) {
      return res.status(400).json({
        success: false,
        message: 'Zorunlu alanlar eksik (Ad, E-posta, Telefon, Hizmet, Mesaj)'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Geçerli bir e-posta adresi giriniz'
      });
    }

    // Phone validation (Turkish phone format)
    const phoneRegex = /^(\+90|0)?[5][0-9]{9}$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
      return res.status(400).json({
        success: false,
        message: 'Geçerli bir telefon numarası giriniz'
      });
    }

    // Status validation
    if (status && !['pending', 'contacted', 'completed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Geçersiz durum değeri'
      });
    }

    const updateData = {
      name,
      email,
      phone,
      company: company || '',
      service,
      message,
      status: status || 'pending',
      updatedAt: Date.now()
    };

    const application = await Application.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Başvuru bulunamadı'
      });
    }

    res.json({
      success: true,
      message: 'Başvuru başarıyla güncellendi',
      data: application
    });

  } catch (error) {
    console.error('Başvuru güncelleme hatası:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Başvuru sil
router.delete('/applications/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const application = await Application.findByIdAndDelete(id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Başvuru bulunamadı'
      });
    }

    res.json({
      success: true,
      message: 'Başvuru silindi',
      data: application
    });

  } catch (error) {
    console.error('Başvuru silme hatası:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// İstatistikler
router.get('/stats/applications', async (req, res) => {
  try {
    const total = await Application.countDocuments();
    const pending = await Application.countDocuments({ status: 'pending' });
    const contacted = await Application.countDocuments({ status: 'contacted' });
    const completed = await Application.countDocuments({ status: 'completed' });

    // Son 30 günlük başvurular
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentApplications = await Application.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Hizmet türlerine göre dağılım
    const serviceStats = await Application.aggregate([
      {
        $group: {
          _id: '$service',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      success: true,
      data: {
        total,
        byStatus: {
          pending,
          contacted,
          completed
        },
        recentApplications,
        serviceStats
      }
    });

  } catch (error) {
    console.error('İstatistik hatası:', error);
    res.status(500).json({
      success: false,
      message: 'Sunucu hatası',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;