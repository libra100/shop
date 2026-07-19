const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.createCheckoutSession = functions.https.onCall(async (data, context) => {
  // Ensure the user is authenticated (optional depending on shop setup, but recommended)
  // if (!context.auth) {
  //   throw new functions.https.HttpsError("unauthenticated", "User must be logged in.");
  // }

  const stripeSecret = process.env.STRIPE_SECRET_KEY || (functions.config().stripe && functions.config().stripe.secret);
  if (!stripeSecret) {
    throw new functions.https.HttpsError("internal", "Stripe secret key is not configured.");
  }
  const stripe = require("stripe")(stripeSecret);

  const { lineItems, successUrl, cancelUrl } = data;

  if (!lineItems || !successUrl || !cancelUrl) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Missing required fields: lineItems, successUrl, or cancelUrl."
    );
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: lineItems,
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return { id: session.id, url: session.url };
  } catch (error) {
    console.error("Stripe Error:", error);
    throw new functions.https.HttpsError("internal", error.message);
  }
});
