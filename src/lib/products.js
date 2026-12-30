import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { SEED_PRODUCTS } from '../data/seedData';

const DEMO_PRODUCTS_KEY = 'ff_demo_products_v1';

function getDemoProducts() {
  try {
    const raw = localStorage.getItem(DEMO_PRODUCTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(SEED_PRODUCTS));
  return SEED_PRODUCTS;
}

function saveDemoProducts(products) {
  localStorage.setItem(DEMO_PRODUCTS_KEY, JSON.stringify(products));
}

export async function fetchProducts() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return getDemoProducts();
}

export async function createProduct(productData) {
  if (isFirebaseConfigured && db) {
    const payload = {
      ...productData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'products'), payload);
    return { id: docRef.id, ...productData, createdAt: new Date().toISOString() };
  }

  const products = getDemoProducts();
  const newProduct = {
    ...productData,
    id: `ff-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [newProduct, ...products];
  saveDemoProducts(updated);
  return newProduct;
}

export async function updateProduct(id, updates) {
  if (isFirebaseConfigured && db) {
    const docRef = doc(db, 'products', id);
    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    return { id, ...updates };
  }

  const products = getDemoProducts();
  const updated = products.map((p) => (p.id === id ? { ...p, ...updates } : p));
  saveDemoProducts(updated);
  return { id, ...updates };
}

export async function deleteProduct(id) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'products', id));
    return true;
  }

  const products = getDemoProducts();
  const updated = products.filter((p) => p.id !== id);
  saveDemoProducts(updated);
  return true;
}
