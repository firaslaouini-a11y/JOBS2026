const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const db = require('../models');

// Configure email transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'demo@example.com',
    pass: process.env.SMTP_PASS || 'demo'
  }
});

// Create HTML email template
async function createEmailHTML(user, tasks, transitions) {
  const tasksByDate = {};
  tasks.forEach(task => {
    if (!tasksByDate[task.date]) {
      tasksByDate[task.date] = [];
    }
    tasksByDate[task.date].push(task);
  });

  // Group transitions by date as well
  const transitionsByDate = {};
  transitions.forEach(transition => {
    if (!transitionsByDate[transition.date]) {
      transitionsByDate[transition.date] = [];
    }
    transitionsByDate[transition.date].push(transition);
  });

  let tasksHTML = '';
  Object.keys(tasksByDate).sort().forEach(date => {
    const dateObj = new Date(date);
    const formattedDate = dateObj.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    tasksHTML += `<h4 class="date-header">📅 ${formattedDate}</h4>`;
    
    // Add transitions for this date
    if (transitionsByDate[date]) {
      transitionsByDate[date].sort((a, b) => a.time.localeCompare(b.time)).forEach(transition => {
        tasksHTML += `
          <div style="background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); margin: 15px 0; padding: 15px; border-left: 4px solid #4caf50; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="font-size: 16px; font-weight: 700; color: #2e7d32; margin-bottom: 10px; font-family: 'Montserrat', sans-serif;">🔄 TRANSITION: ${transition.title}</div>
            <div style="margin: 5px 0; color: #555; font-weight: 500;"><strong>🕐 Horaire:</strong> ${transition.time}</div>
            <div style="margin: 5px 0; color: #555; font-weight: 500;"><strong>⏱️ Durée:</strong> ${transition.duration} minutes</div>
            ${transition.location ? `<div style="margin: 5px 0; color: #555; font-weight: 500;"><strong>📍 Emplacement:</strong> ${transition.location.name}</div>` : ''}
            <div style="margin: 5px 0; color: #555; font-weight: 500;"><strong>📝 Description:</strong> ${transition.description || 'Aucune description'}</div>
          </div>
        `;
      });
    }
    
    tasksByDate[date].sort((a, b) => a.time.localeCompare(b.time)).forEach(task => {
      // Afficher la transition associée à cette tâche (si elle existe)
      if (task.transition) {
        tasksHTML += `
          <div style="background: linear-gradient(135deg, #fff9e6 0%, #ffe0b2 100%); margin: 15px 0 5px 0; padding: 12px; border-left: 4px solid #D4AF37; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.08);">
            <div style="font-size: 14px; font-weight: 700; color: #6d5d0f; margin-bottom: 8px; font-family: 'Montserrat', sans-serif;">🔄 TRANSITION AVANT LA TÂCHE: ${task.transition.title}</div>
            <div style="margin: 4px 0; color: #666; font-size: 13px; font-weight: 500;"><strong>🕐 Horaire:</strong> ${task.transition.time} <span style="color: #999;">(Durée: ${task.transition.duration} min)</span></div>
            ${task.transition.location ? `<div style="margin: 4px 0; color: #666; font-size: 13px; font-weight: 500;"><strong>📍 Lieu:</strong> ${task.transition.location.name}</div>` : ''}
            ${task.transition.description ? `<div style="margin: 4px 0; color: #666; font-size: 13px; font-weight: 500;"><strong>📝 Description:</strong> ${task.transition.description}</div>` : ''}
          </div>
        `;
      }
      
      tasksHTML += `
        <div style="background-color: white; margin: ${task.transition ? '5px' : '15px'} 0 15px 0; padding: 18px; border-left: 4px solid #7D1F29; border-radius: 6px; box-shadow: 0 3px 6px rgba(125, 31, 41, 0.15);">
          <div style="font-size: 18px; font-weight: 700; color: #7D1F29; margin-bottom: 10px; font-family: 'Montserrat', sans-serif;">✓ ${task.title}</div>
          <div style="margin: 6px 0; color: #555; font-weight: 500;"><strong>🕐 Horaire:</strong> ${task.time}</div>
          <div style="margin: 6px 0; color: #555; font-weight: 500;"><strong>📍 Emplacement:</strong> ${task.location.name}${task.location.address ? ' - ' + task.location.address : ''}</div>
          <div style="margin: 6px 0; color: #555; font-weight: 500;"><strong>📝 Description:</strong> ${task.description || 'Aucune description'}</div>
        </div>
      `;
    });
  });

  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <style>
        body { 
          font-family: 'Montserrat', Arial, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          max-width: 800px; 
          margin: 0 auto; 
          padding: 20px;
          background-color: #f4f4f4;
        }
        .header { 
          background: linear-gradient(135deg, #7D1F29 0%, #5A1520 100%);
          color: white; 
          padding: 30px; 
          text-align: center; 
          border-radius: 8px 8px 0 0;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .logo { 
          max-height: 80px; 
          margin-bottom: 15px;
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
        }
        .header h1 {
          font-weight: 700;
          font-size: 28px;
          margin: 10px 0;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
        }
        .tagline {
          font-size: 14px;
          font-weight: 300;
          opacity: 0.95;
          margin-top: 10px;
        }
        .content { 
          background-color: #ffffff; 
          padding: 30px; 
          border-left: 4px solid #7D1F29;
          border-right: 4px solid #7D1F29;
        }
        .content h2 {
          color: #7D1F29;
          font-weight: 600;
          font-size: 22px;
        }
        .content p {
          font-size: 15px;
          color: #555;
        }
        .summary { 
          background: linear-gradient(135deg, #7D1F29 0%, #5A1520 100%);
          color: white; 
          padding: 18px; 
          margin-bottom: 25px; 
          border-radius: 6px;
          box-shadow: 0 2px 4px rgba(125, 31, 41, 0.3);
        }
        .summary strong {
          font-weight: 700;
        }
        .footer { 
          background-color: #2c2c2c; 
          color: white; 
          padding: 20px; 
          text-align: center; 
          border-radius: 0 0 8px 8px; 
          font-size: 12px;
          box-shadow: 0 -4px 6px rgba(0,0,0,0.1);
        }
        .footer p {
          margin: 5px 0;
          font-weight: 500;
        }
        .date-header {
          color: #7D1F29;
          font-weight: 700;
          margin-top: 25px;
          font-size: 20px;
          border-bottom: 2px solid #7D1F29;
          padding-bottom: 8px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <img src="cid:logo" alt="JOBS 2026" class="logo" />
        <h1>🎯 JOBS 2026 - Votre Planning</h1>
        <div class="tagline">United by Hope, Defined by Legacy</div>
        <div class="tagline">📅 7 et 8 Février 2026 | 📍 Diar Lemdina Hammamet</div>
      </div>
      <div class="content">
        <h2>Bonjour ${user.name},</h2>
        <p>Voici votre planning des tâches pour l'événement <strong>JOBS 2026</strong>.</p>
        <div class="summary">
          <strong>📊 Résumé:</strong> Vous avez <strong>${tasks.length}</strong> tâche(s) assignée(s)
        </div>
        <h3 style="color: #7D1F29; font-weight: 600;">📋 Détail de vos tâches:</h3>
        ${tasksHTML}
        <p style="margin-top: 30px; color: #555;">
          Cordialement,<br>
          <strong style="color: #7D1F29;">L'équipe JOBS 2026</strong>
        </p>
      </div>
      <div class="footer">
        <p style="font-weight: 700; font-size: 14px;">JOBS 2026 - Événement d'Excellence</p>
        <p style="opacity: 0.8;">United by Hope, Defined by Legacy</p>
      </div>
    </body>
    </html>
  `;
}

// Send email to specific user
router.post('/send/:userId', async (req, res) => {
  try {
    const user = await db.User.findByPk(req.params.userId, {
      include: [
        {
          model: db.Task,
          as: 'tasks',
          include: [
            { model: db.Location, as: 'location' },
            { 
              model: db.Transition, 
              as: 'transition',
              include: [{ model: db.Location, as: 'location' }]
            }
          ],
          order: [['date', 'ASC'], ['time', 'ASC']]
        },
        {
          model: db.Transition,
          as: 'transitions',
          include: [{ model: db.Location, as: 'location' }]
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const transitions = user.transitions || [];
    const totalItems = (user.tasks?.length || 0) + transitions.length;

    if (totalItems === 0) {
      return res.status(400).json({ error: 'No tasks or transitions assigned to this user' });
    }

    // For development, just return success
    if (process.env.SMTP_USER === 'demo@example.com') {
      console.log(`📧 [SIMULATION] Email sent to ${user.email} with ${user.tasks.length} tasks and ${transitions.length} transitions`);
      return res.json({ message: 'Email simulé (mode développement)', user: user.email });
    }

    const mailOptions = {
      from: `"JOBS 2026" <${process.env.SMTP_USER}>`,
      to: user.email,
      subject: `JOBS 2026 - Votre planning (${totalItems} élément(s))`,
      html: await createEmailHTML(user, user.tasks, transitions),
      attachments: [
        {
          filename: 'logo.jpg',
          path: './uploads/logo.jpg',
          cid: 'logo'
        }
      ]
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: 'Email envoyé avec succès', user: user.email });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send emails to all users
router.post('/send-all', async (req, res) => {
  try {
    const users = await db.User.findAll({
      include: [
        {
          model: db.Task,
          as: 'tasks',
          include: [
            { model: db.Location, as: 'location' },
            { 
              model: db.Transition, 
              as: 'transition',
              include: [{ model: db.Location, as: 'location' }]
            }
          ],
          order: [['date', 'ASC'], ['time', 'ASC']]
        },
        {
          model: db.Transition,
          as: 'transitions',
          include: [{ model: db.Location, as: 'location' }]
        }
      ]
    });

    const results = { sent: 0, failed: 0 };
    
    for (const user of users) {
      const transitions = user.transitions || [];
      const totalItems = (user.tasks?.length || 0) + transitions.length;
      
      if (totalItems > 0) {
        try {
          if (process.env.SMTP_USER === 'demo@example.com') {
            console.log(`📧 [SIMULATION] Email sent to ${user.email}`);
            results.sent++;
          } else {
            const mailOptions = {
              from: `"JOBS 2026" <${process.env.SMTP_USER}>`,
              to: user.email,
              subject: `JOBS 2026 - Votre planning (${totalItems} élément(s))`,
              html: await createEmailHTML(user, user.tasks, transitions),
              attachments: [
                {
                  filename: 'logo.jpg',
                  path: './uploads/logo.jpg',
                  cid: 'logo'
                }
              ]
            };
            await transporter.sendMail(mailOptions);
            results.sent++;
          }
        } catch (error) {
          console.error(`Error sending to ${user.email}:`, error.message);
          results.failed++;
        }
      }
    }

    res.json({ 
      message: `${results.sent} email(s) envoyé(s), ${results.failed} échec(s)`,
      ...results 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
