require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_ID = process.env.PHONE_ID;

// Verificação do webhook (Meta)
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Receber mensagens
app.post('/webhook', async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const message = entry?.changes?.[0]?.value?.messages?.[0];

    if (!message) return res.sendStatus(200);

    const from = message.from;
    const text = message.text?.body?.toLowerCase();

    let reply =
      'Olá! 👋\n\n' +
      '1️⃣ Perguntas frequentes\n' +
      '2️⃣ Agendar atendimento';

    if (text === '1') {
      reply =
        '📌 *Perguntas Frequentes*\n' +
        '• Horário: 8h às 17h\n' +
        '• Localização: Centro da cidade\n' +
        '• Contacto: 9xx xxx xxx';
    } else if (text === '2') {
      reply =
        '📅 *Agendamento*\n' +
        'Envie por favor:\n' +
        'Nome completo\n' +
        'Data desejada\n' +
        'Hora';
    }

    await axios.post(
      `https://graph.facebook.com/v19.0/${PHONE_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        to: from,
        text: { body: reply }
      },
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.sendStatus(200);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.sendStatus(500);
  }
});

// Rota de teste
app.get('/', (req, res) => {
  res.send('WhatsApp Bot running 🚀');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`Bot running on port ${PORT}`)
);
