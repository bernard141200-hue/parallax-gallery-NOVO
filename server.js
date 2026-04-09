const express = require("express");
const cors = require("cors");

const { MercadoPagoConfig, Preference } = require("mercadopago");
const { createClient } = require("@supabase/supabase-js");

const app = express();
app.use(cors());
app.use(express.json());

// 🔑 MERCADO PAGO
const client = new MercadoPagoConfig({
  accessToken: "SEU_ACCESS_TOKEN_AQUI"
});

const preference = new Preference(client);

// 🔥 SUPABASE
const supabase = createClient(
  "https://fpdxmqvigruuzqlxxiac.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZwZHhtcXZpZ3J1dXpxbHh4aWFjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NTYwODk5MSwiZXhwIjoyMDkxMTg0OTkxfQ.GTQWwl5uQNd382Ljjv3ky1w22s-jATvXythfjhD_Fr0"
);

// 💳 CRIAR PAGAMENTO
app.post("/create-payment", async (req, res) => {
  try {
    const { total, orderId } = req.body;

    const result = await preference.create({
      body: {
        items: [
          {
            title: "Fotos Parallax",
            quantity: 1,
            unit_price: Number(total)
          }
        ],
        external_reference: String(orderId),

        back_urls: {
          success: `http://127.0.0.1:5500/success.html?order_id=${orderId}`,
          failure: `http://127.0.0.1:5500`,
          pending: `http://127.0.0.1:5500`
        },

        auto_return: "approved"
      }
    });

    res.json({ url: result.init_point });

  } catch (err) {
    console.log("ERRO CHECKOUT:", err);
    res.status(500).json({ error: "erro pagamento" });
  }
});

// 🔓 CONFIRMAR MANUAL (mantive)
app.post("/confirm-payment", async (req, res) => {
  const { orderId } = req.body;

  await supabase
    .from("orders")
    .update({ paid: true })
    .eq("id", orderId);

  res.sendStatus(200);
});

app.listen(3001, () => {
  console.log("🔥 Server rodando em http://localhost:3001");
});