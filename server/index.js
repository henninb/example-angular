import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Stripe from 'stripe';

dotenv.config();

const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

const stripeSecret = process.env.STRIPE_SECRET_KEY;
if (!stripeSecret) {
  console.warn('STRIPE_SECRET_KEY not set. Set it in server/.env before running.');
}
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

app.get('/', (_req, res) => res.json({ status: 'ok' }));

app.post('/create-checkout-session', async (req, res) => {
  try {
    if (!stripe) throw new Error('Stripe not configured');
    const { amount = 500 } = req.body || {};
    if (typeof amount !== 'number' || amount < 50) {
      throw new Error('Invalid amount (min 50 cents).');
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: 'Test Product' },
            unit_amount: amount
          },
          quantity: 1
        }
      ],
      success_url: 'http://localhost:4200/success',
      cancel_url: 'http://localhost:4200/cancel'
    });

    res.json({ id: session.id });
  } catch (err) {
    const message = err && typeof err === 'object' && 'message' in err ? err.message : 'Failed to create session';
    res.status(400).json({ error: message });
  }
});

const port = process.env.PORT || 4242;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});

