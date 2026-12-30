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
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const DEMO_INQUIRIES_KEY = 'ff_demo_inquiries_v1';

const SEED_DEMO_INQUIRIES = [
  {
    id: 'inq-demo-1',
    customerName: 'Siddharth Nair',
    phone: '9845012345',
    city: 'Indiranagar, Bengaluru',
    items: [
      {
        id: 'ff-sage-linen-shirt',
        name: 'Udaipur Sage Linen Shirt',
        size: 'L',
        quantity: 1,
        price: 2199,
      },
    ],
    totalPrice: 2199,
    status: 'New',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'inq-demo-2',
    customerName: 'Kabir Malhotra',
    phone: '9820198765',
    city: 'Bandra West, Mumbai',
    items: [
      {
        id: 'ff-festive-sage-bandhgala',
        name: 'Nizam Raw Silk Bandhgala',
        size: 'M',
        quantity: 1,
        price: 5499,
      },
      {
        id: 'ff-ivory-handloom-kurta',
        name: 'Jaipur Ivory Handloom Kurta',
        size: 'M',
        quantity: 1,
        price: 2499,
      },
    ],
    totalPrice: 7998,
    status: 'Contacted',
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
];

function getDemoInquiries() {
  try {
    const raw = localStorage.getItem(DEMO_INQUIRIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  localStorage.setItem(DEMO_INQUIRIES_KEY, JSON.stringify(SEED_DEMO_INQUIRIES));
  return SEED_DEMO_INQUIRIES;
}

function saveDemoInquiries(inquiries) {
  localStorage.setItem(DEMO_INQUIRIES_KEY, JSON.stringify(inquiries));
}

export async function createInquiry({ customerName, phone, city, items, totalPrice }) {
  const cleanPayload = {
    customerName: customerName.trim(),
    phone: phone.trim(),
    city: (city || '').trim(),
    items: items.map((item) => ({
      id: item.id,
      name: item.name,
      size: item.size,
      quantity: Number(item.quantity),
      price: Number(item.price),
    })),
    totalPrice: Number(totalPrice),
    status: 'New',
  };

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'inquiries'), {
      ...cleanPayload,
      createdAt: serverTimestamp(),
    });

    // Also upsert customer record for admin CRM stats
    try {
      await setDoc(
        doc(db, 'customers', cleanPayload.phone),
        {
          name: cleanPayload.customerName,
          phone: cleanPayload.phone,
          city: cleanPayload.city,
          lastInquiryAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch {
      // Non-blocking: inquiry is the primary record
    }

    return {
      id: docRef.id,
      ...cleanPayload,
      createdAt: new Date().toISOString(),
      mode: 'firebase',
    };
  }

  const inquiries = getDemoInquiries();
  const newInquiry = {
    id: `inq-${Date.now()}`,
    ...cleanPayload,
    createdAt: new Date().toISOString(),
    mode: 'demo',
  };
  saveDemoInquiries([newInquiry, ...inquiries]);
  return newInquiry;
}

export async function fetchInquiries() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return getDemoInquiries();
}

export async function updateInquiryStatus(id, status) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
    return true;
  }

  const inquiries = getDemoInquiries();
  const updated = inquiries.map((inq) => (inq.id === id ? { ...inq, status } : inq));
  saveDemoInquiries(updated);
  return true;
}

export async function deleteInquiry(id) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'inquiries', id));
    return true;
  }
  const inquiries = getDemoInquiries();
  saveDemoInquiries(inquiries.filter((inq) => inq.id !== id));
  return true;
}
