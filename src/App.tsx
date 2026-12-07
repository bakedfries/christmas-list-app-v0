import React, { useEffect, useState } from 'react';
import Snowfall from './components/Snowfall';
import LoginScreen from './components/LoginScreen';
import CreateProfile from './components/CreateProfile';
import ListScreen from './components/ListScreen';
import { GiftItem, User } from './types';
import { isDemoMode, subscribeToGiftItems, subscribeToUsers } from './services/firebase';

const KEY = 'npl_user_id';

// "Remember me" uses localStorage (stays signed in); otherwise sessionStorage (until the tab closes).
function readSaved(): string | null {
  try {
    return localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function save(id: string, remember: boolean) {
  try {
    (remember ? localStorage : sessionStorage).setItem(KEY, id);
  } catch {
    /* private browsing: stay signed in for this visit only */
  }
}
function clearSaved() {
  try {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
    localStorage.removeItem('north_pole_current_user'); // last year's key
  } catch {
    /* ignore */
  }
}

// Keep the app exactly as tall as the visible screen, so the add box stays
// above the phone keyboard instead of hiding behind it.
function useVisibleHeight() {
  useEffect(() => {
    const vv = window.visualViewport;
    const set = () => {
      const h = vv ? vv.height : window.innerHeight;
      document.documentElement.style.setProperty('--app-h', `${h}px`);
      if (vv) window.scrollTo(0, 0);
    };
    set();
    vv?.addEventListener('resize', set);
    window.addEventListener('resize', set);
    return () => {
      vv?.removeEventListener('resize', set);
      window.removeEventListener('resize', set);
    };
  }, []);
}

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [items, setItems] = useState<GiftItem[]>([]);
  const [meId, setMeId] = useState<string | null>(readSaved);
  const [screen, setScreen] = useState<'login' | 'create'>('login');
  // A brand-new profile may take a moment to show up in the synced list.
  const [pending, setPending] = useState<User | null>(null);

  useVisibleHeight();

  useEffect(
    () =>
      subscribeToUsers((u) => {
        setUsers(u);
        setUsersLoaded(true);
      }),
    [],
  );
  useEffect(() => subscribeToGiftItems(setItems), []);

  const me = users.find((u) => u.id === meId) ?? (pending && pending.id === meId ? pending : null);

  // A saved profile that no longer exists (for example, wiped for the new year) signs you out.
  useEffect(() => {
    if (pending && users.some((u) => u.id === pending.id)) setPending(null);
    if (usersLoaded && meId && !me) {
      clearSaved();
      setMeId(null);
    }
  }, [usersLoaded, meId, me, pending, users]);

  function signIn(user: User, remember: boolean) {
    clearSaved();
    save(user.id, remember);
    setPending(user);
    setMeId(user.id);
    setScreen('login');
  }

  function signOut() {
    clearSaved();
    setPending(null);
    setMeId(null);
  }

  return (
    <>
      <Snowfall />
      <div className="app">
        {isDemoMode && <div className="demo-banner">Demo mode: nothing is saved or shared.</div>}
        {me ? (
          <ListScreen me={me} users={users} items={items} onSignOut={signOut} />
        ) : screen === 'create' ? (
          <CreateProfile users={users} onCreated={signIn} onBack={() => setScreen('login')} />
        ) : (
          <LoginScreen users={users} loading={!usersLoaded} onLogin={signIn} onCreate={() => setScreen('create')} />
        )}
      </div>
    </>
  );
}

export default App;
