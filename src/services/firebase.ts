import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  Firestore,
} from 'firebase/firestore';
import { GiftItem, User } from '../types';

// Firebase web config. These values are meant to be public; the Firestore
// rules (firestore.rules) are what limit what can be written.
const firebaseConfig = {
  apiKey: 'AIzaSyBGWp79xsM3k-iM_TJl_rk02HznweqHz0k',
  authDomain: 'christmas-list-fa446.firebaseapp.com',
  projectId: 'christmas-list-fa446',
  storageBucket: 'christmas-list-fa446.firebasestorage.app',
  messagingSenderId: '783572371512',
  appId: '1:783572371512:web:855bd1b384eab2a90d3ecd',
  measurementId: 'G-KBSD1VZE8Q',
};

// Demo mode keeps everything in memory (nothing shared). Only used when the
// config is a placeholder or when running locally with REACT_APP_DEMO=1.
export const isDemoMode =
  !firebaseConfig.apiKey ||
  firebaseConfig.apiKey.startsWith('YOUR_') ||
  process.env.REACT_APP_DEMO === '1';

let db: Firestore | null = null;
if (!isDemoMode) {
  try {
    db = getFirestore(initializeApp(firebaseConfig));
  } catch (e) {
    console.warn('Firebase init failed:', e);
  }
}

// ---------- Demo store ----------
let mockUsers: User[] = [];
let mockItems: GiftItem[] = [];
let userListeners: ((u: User[]) => void)[] = [];
let itemListeners: ((i: GiftItem[]) => void)[] = [];
const emitUsers = () => userListeners.forEach((cb) => cb([...mockUsers]));
const emitItems = () => itemListeners.forEach((cb) => cb([...mockItems]));

if (isDemoMode && process.env.REACT_APP_DEMO_SEED === '1') {
  const now = Date.now();
  mockUsers = [
    { id: 'u1', name: 'Aakriti', pin: '1111' },
    { id: 'u2', name: 'Mom', pin: '2222' },
    { id: 'u3', name: 'Dad', pin: '3333' },
  ];
  mockItems = [
    { id: 'g1', ownerId: 'u2', title: 'Reading glasses chain', addedBy: 'u2', claimedBy: null, isSurprise: false, createdAt: now - 5000 },
    { id: 'g2', ownerId: 'u2', title: 'Herb garden kit', addedBy: 'u2', claimedBy: 'u1', isSurprise: false, createdAt: now - 4000 },
    { id: 'g3', ownerId: 'u2', title: 'Cozy slippers, size 8, the fuzzy kind from the market downtown', addedBy: 'u2', claimedBy: 'u3', isSurprise: false, createdAt: now - 3000 },
    { id: 'g4', ownerId: 'u2', title: 'Framed family photo', addedBy: 'u1', claimedBy: 'u1', isSurprise: true, createdAt: now - 2000 },
    { id: 'g5', ownerId: 'u1', title: 'Wool socks', addedBy: 'u1', claimedBy: 'u3', isSurprise: false, createdAt: now - 1000 },
    { id: 'g6', ownerId: 'u1', title: 'Cast iron pan', addedBy: 'u1', claimedBy: null, isSurprise: false, createdAt: now - 500 },
  ];
}

// ---------- Users ----------
export const subscribeToUsers = (onUpdate: (users: User[]) => void) => {
  if (!db) {
    userListeners.push(onUpdate);
    setTimeout(() => onUpdate([...mockUsers]), 50);
    return () => {
      userListeners = userListeners.filter((l) => l !== onUpdate);
    };
  }
  const q = query(collection(db, 'users'), orderBy('name', 'asc'));
  return onSnapshot(
    q,
    (snap) => onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() } as User))),
    (err) => console.error('User sync error:', err),
  );
};

export const addUserToDB = async (user: Omit<User, 'id'>): Promise<string> => {
  if (!db) {
    const id = 'mock_user_' + Date.now();
    mockUsers.push({ ...user, id });
    emitUsers();
    return id;
  }
  const ref = await addDoc(collection(db, 'users'), user);
  return ref.id;
};

// ---------- Gifts ----------
export const subscribeToGiftItems = (onUpdate: (items: GiftItem[]) => void) => {
  if (!db) {
    itemListeners.push(onUpdate);
    setTimeout(() => onUpdate([...mockItems]), 50);
    return () => {
      itemListeners = itemListeners.filter((l) => l !== onUpdate);
    };
  }
  const q = query(collection(db, 'gifts'), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snap) => onUpdate(snap.docs.map((d) => ({ id: d.id, ...d.data() } as GiftItem))),
    (err) => console.error('Gifts sync error:', err),
  );
};

export const addGiftItemToDB = async (item: Omit<GiftItem, 'id'>) => {
  if (!db) {
    mockItems.push({ ...item, id: 'mock_item_' + Date.now() });
    emitItems();
    return;
  }
  await addDoc(collection(db, 'gifts'), item);
};

export const setGiftClaimInDB = async (itemId: string, claimedBy: string | null) => {
  if (!db) {
    mockItems = mockItems.map((i) => (i.id === itemId ? { ...i, claimedBy } : i));
    emitItems();
    return;
  }
  await updateDoc(doc(db, 'gifts', itemId), { claimedBy });
};

export const updateGiftTitleInDB = async (itemId: string, title: string) => {
  if (!db) {
    mockItems = mockItems.map((i) => (i.id === itemId ? { ...i, title } : i));
    emitItems();
    return;
  }
  await updateDoc(doc(db, 'gifts', itemId), { title });
};

export const deleteGiftItemFromDB = async (itemId: string) => {
  if (!db) {
    mockItems = mockItems.filter((i) => i.id !== itemId);
    emitItems();
    return;
  }
  await deleteDoc(doc(db, 'gifts', itemId));
};
