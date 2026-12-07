export interface User {
  id: string;
  name: string;
  pin: string; // 4-digit secret code
}

export interface GiftItem {
  id: string;
  ownerId: string; // whose list it's on
  title: string;
  addedBy: string; // userId
  claimedBy?: string | null; // userId or null
  isSurprise: boolean; // true = added by someone else, hidden from the owner
  createdAt: number;
}
