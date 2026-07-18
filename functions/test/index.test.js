const chai = require('chai');
const expect = chai.expect;
const sinon = require('sinon');
const admin = require('firebase-admin');

let test;

describe('stripeWebhook function', () => {
  let req;
  let res;
  let constructEventStub;
  let adminAddStub;
  let myFunctions;

  before(() => {
    test = require('firebase-functions-test')();
    // Set some dummy environment variables for tests
    process.env.STRIPE_SECRET_KEY = 'test_secret_key';
    process.env.STRIPE_WEBHOOK_SECRET = 'test_webhook_secret';

    // Stub the entire constructEvent method directly on the instantiated stripe object
    // before we require our index.js
    const stripeModule = require('stripe');
    const OriginalStripe = stripeModule;

    const fakeConstructEvent = sinon.stub();
    const fakeStripe = (key) => {
       const instance = OriginalStripe(key);
       instance.webhooks = { constructEvent: fakeConstructEvent };
       return instance;
    };
    require.cache[require.resolve('stripe')].exports = fakeStripe;

    constructEventStub = fakeConstructEvent;

    // Require our functions after overriding stripe
    myFunctions = require('../index.js');
  });

  after(() => {
    sinon.restore();
    test.cleanup();
    delete require.cache[require.resolve('stripe')];
  });

  beforeEach(() => {
    sinon.stub(console, 'log');
    sinon.stub(console, 'error');

    req = {
      headers: {
        'stripe-signature': 'dummy_signature',
      },
      rawBody: Buffer.from('dummy_body'),
    };

    res = {
      status: sinon.stub().returnsThis(),
      send: sinon.stub(),
    };

    adminAddStub = sinon.stub();
    const collectionStub = sinon.stub().returns({ add: adminAddStub });

    // admin.firestore is a getter, so we need to use .get()
    sinon.stub(admin, 'firestore').get(() => {
      const func = () => ({ collection: collectionStub });
      func.FieldValue = { serverTimestamp: sinon.stub().returns('mockTimestamp') };
      return func;
    });
  });

  afterEach(() => {
    sinon.restore();
    constructEventStub.resetHistory();
  });

  it('should return 400 if Stripe signature verification fails', async () => {
    constructEventStub.throws(new Error('Invalid signature'));

    await myFunctions.stripeWebhook(req, res);

    expect(constructEventStub.calledOnce).to.be.true;
    expect(res.status.calledWith(400)).to.be.true;
    expect(res.send.calledWith('Webhook Error: Invalid signature')).to.be.true;
    expect(adminAddStub.called).to.be.false;
  });

  it('should process checkout.session.completed event and add order to Firestore', async () => {
    const mockSession = {
      id: 'cs_test_123',
      metadata: { userId: 'user_123' },
      amount_total: 1000,
      payment_status: 'paid'
    };

    constructEventStub.returns({
      type: 'checkout.session.completed',
      data: {
        object: mockSession
      }
    });

    adminAddStub.resolves();

    await myFunctions.stripeWebhook(req, res);

    expect(constructEventStub.calledOnce).to.be.true;
    expect(adminAddStub.calledOnce).to.be.true;

    const addedDoc = adminAddStub.firstCall.args[0];
    expect(addedDoc.sessionId).to.equal('cs_test_123');
    expect(addedDoc.userId).to.equal('user_123');
    expect(addedDoc.amountTotal).to.equal(1000);
    expect(addedDoc.paymentStatus).to.equal('paid');

    expect(res.status.calledWith(200)).to.be.true;
    expect(res.send.calledWith({ received: true })).to.be.true;
  });

  it('should use client_reference_id or anonymous if userId metadata is missing', async () => {
      const mockSession = {
        id: 'cs_test_124',
        client_reference_id: 'client_123',
        amount_total: 2000,
        payment_status: 'paid'
      };

      constructEventStub.returns({
        type: 'checkout.session.completed',
        data: {
          object: mockSession
        }
      });

      adminAddStub.resolves();

      await myFunctions.stripeWebhook(req, res);

      const addedDoc = adminAddStub.firstCall.args[0];
      expect(addedDoc.userId).to.equal('client_123');
  });

  it('should ignore other event types and return 200', async () => {
    constructEventStub.returns({
      type: 'payment_intent.succeeded',
      data: {}
    });

    await myFunctions.stripeWebhook(req, res);

    expect(constructEventStub.calledOnce).to.be.true;
    expect(adminAddStub.called).to.be.false;
    expect(res.status.calledWith(200)).to.be.true;
    expect(res.send.calledWith({ received: true })).to.be.true;
  });
});