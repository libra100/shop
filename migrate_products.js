import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';

const data = JSON.parse(fs.readFileSync(new URL('./src/data/products.json', import.meta.url)));

initializeApp({
  credential: applicationDefault(),
  projectId: 'wanxin'
});

const db = getFirestore();

async function migrate() {
  let count = 0;
  for (const category of data) {
    for (const item of category.items) {
      await db.collection('products').doc(item.id).set({
        name: item.name,
        price: item.price,
        imageUrl: item.image,
        category: category.category
      });
      console.log(`Migrated ${item.name}`);
      count++;
    }
  }
  console.log(`Successfully migrated ${count} products.`);
}

migrate().catch(console.error);
