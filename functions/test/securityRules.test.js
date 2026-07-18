const chai = require("chai");
const expect = chai.expect;

// Using Firebase testing modules for rules
const { initializeTestEnvironment, assertFails, assertSucceeds } = require("@firebase/rules-unit-testing");
const fs = require("fs");

let testEnv;

describe("Firestore Security Rules", () => {
  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: "shop",
      firestore: {
        rules: fs.readFileSync("../firestore.rules", "utf8"),
      },
    });
  });

  after(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  it("should allow anyone to read products", async () => {
    const unauthedDb = testEnv.unauthenticatedContext().firestore();
    const docRef = unauthedDb.collection("products").doc("test-product");
    await assertSucceeds(docRef.get());
  });

  it("should reject product creation from unauthenticated users", async () => {
    const unauthedDb = testEnv.unauthenticatedContext().firestore();
    const docRef = unauthedDb.collection("products").doc("test-product");
    await assertFails(docRef.set({ name: "Hacked Item" }));
  });

  it("should allow product creation from admin users", async () => {
    const adminDb = testEnv.authenticatedContext("alice", { admin: true }).firestore();
    const docRef = adminDb.collection("products").doc("test-product");
    await assertSucceeds(docRef.set({ name: "Valid Item", price: 100 }));
  });
});
