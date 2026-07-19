import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

initializeApp({
  credential: applicationDefault(),
  projectId: 'wanxin'
});

const db = getFirestore();

async function verify() {
  const snapshot = await db.collection('products').get();
  
  if (snapshot.empty) {
    throw new Error('Verification failed: Collection "products" is empty.');
  }

  const count = snapshot.size;
  if (count < 5) {
    throw new Error(`Verification failed: Expected at least 5 products, found ${count}.`);
  }

  let valid = 0;
  snapshot.forEach(doc => {
    const data = doc.data();
    if (typeof data.name !== 'string') {
      throw new Error(`Verification failed for doc ${doc.id}: "name" is missing or not a string.`);
    }
    if (typeof data.price !== 'number') {
      throw new Error(`Verification failed for doc ${doc.id}: "price" is missing or not a number.`);
    }
    if (typeof data.imageUrl !== 'string') {
      throw new Error(`Verification failed for doc ${doc.id}: "imageUrl" is missing or not a string.`);
    }
    valid++;
  });

  console.log(`Verification passed: Found ${count} valid products.`);
}

verify().catch(err => {
  console.error(err.message);
  process.exit(1);
});
