import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { DEFAULT_STORE_SETTINGS, INITIAL_TESTIMONIALS } from '../data/seedData';

const DEMO_SETTINGS_KEY = 'ff_demo_settings_v1';
const DEMO_TESTIMONIALS_KEY = 'ff_demo_testimonials_v1';

export async function fetchStoreSettings() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'settings', 'store'));
      if (snap.exists()) {
        return { ...DEFAULT_STORE_SETTINGS, ...snap.data() };
      }
    } catch {
      // fall through to default
    }
    return DEFAULT_STORE_SETTINGS;
  }

  try {
    const raw = localStorage.getItem(DEMO_SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_STORE_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_STORE_SETTINGS;
}

export async function saveStoreSettings(settingsData) {
  const merged = { ...DEFAULT_STORE_SETTINGS, ...settingsData };

  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, 'settings', 'store'),
      {
        ...merged,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return merged;
  }

  localStorage.setItem(DEMO_SETTINGS_KEY, JSON.stringify(merged));
  return merged;
}

export function fetchTestimonials() {
  try {
    const raw = localStorage.getItem(DEMO_TESTIMONIALS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(DEMO_TESTIMONIALS_KEY, JSON.stringify(INITIAL_TESTIMONIALS));
  return INITIAL_TESTIMONIALS;
}

export function saveTestimonials(list) {
  localStorage.setItem(DEMO_TESTIMONIALS_KEY, JSON.stringify(list));
  return list;
}
