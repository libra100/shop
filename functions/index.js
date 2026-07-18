const functions = require('firebase-functions');
const admin = require('firebase-admin');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

admin.initializeApp();

exports.stripeWebhook = functions.https.onRequest(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook Error:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    // Use metadata for userId if it's there, otherwise client_reference_id
    const userId = session.metadata?.userId || session.client_reference_id || 'anonymous';
    const amountTotal = session.amount_total;
    const paymentStatus = session.payment_status;

    try {
      await admin.firestore().collection('orders').add({
        sessionId: session.id,
        userId: userId,
        amountTotal: amountTotal,
        paymentStatus: paymentStatus,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      console.log(`Order created for session ${session.id}`);
    } catch (dbError) {
      console.error('Database Error:', dbError.message);
      res.status(500).send(`Database Error: ${dbError.message}`);
      return;
    }
  }

  res.status(200).send({ received: true });
});
