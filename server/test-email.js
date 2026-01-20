const nodemailer = require('nodemailer');
require('dotenv').config();

async function testEmail() {
  console.log('🧪 Test d\'envoi d\'email...\n');
  
  console.log('Configuration:');
  console.log(`SMTP_HOST: ${process.env.SMTP_HOST}`);
  console.log(`SMTP_PORT: ${process.env.SMTP_PORT}`);
  console.log(`SMTP_USER: ${process.env.SMTP_USER}`);
  console.log(`SMTP_PASS: ${process.env.SMTP_PASS ? '***' + process.env.SMTP_PASS.slice(-4) : 'NON CONFIGURÉ'}\n`);

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    },
    debug: true,
    logger: true
  });

  try {
    console.log('📧 Tentative d\'envoi d\'email de test...\n');
    
    const info = await transporter.sendMail({
      from: `"JOBS 2026 TEST" <${process.env.SMTP_USER}>`,
      to: 'aouinifiras78@gmail.com',
      subject: 'Test JOBS 2026 - Email de test',
      html: `
        <h1>Test d'envoi d'email</h1>
        <p>Si vous recevez cet email, la configuration fonctionne correctement !</p>
        <p>Envoyé le: ${new Date().toLocaleString('fr-FR')}</p>
      `
    });

    console.log('\n✅ Email envoyé avec succès !');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
  } catch (error) {
    console.error('\n❌ ERREUR lors de l\'envoi:');
    console.error('Code:', error.code);
    console.error('Message:', error.message);
    if (error.response) {
      console.error('Response:', error.response);
    }
  }
}

testEmail();
