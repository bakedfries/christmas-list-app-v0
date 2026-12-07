import React, { useState } from 'react';
import { User } from '../types';
import Note from './Note';
import Ornaments from './Ornaments';
import { ORGANIZER } from '../settings';

type Props = {
  users: User[];
  loading: boolean;
  onLogin: (user: User, remember: boolean) => void;
  onCreate: () => void;
};

const LoginScreen: React.FC<Props> = ({ users, loading, onLogin, onCreate }) => {
  const [selected, setSelected] = useState<User | null>(null);
  const [code, setCode] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [showForgot, setShowForgot] = useState(false);

  function open() {
    if (!selected) {
      setError('Tap your name first.');
      return;
    }
    if (code === selected.pin) {
      onLogin(selected, remember);
    } else {
      setError("That's not it. Try again.");
      setCode('');
    }
  }

  return (
    <div className="screen login">
      <Ornaments />
      <h1 className="title big">NORTH POLE LISTS!</h1>
      <p className="kicker">Who's here?</p>

      {loading ? (
        <p className="muted center">Loading...</p>
      ) : (
        <div className="name-grid">
          {users.map((u) => (
            <Note key={u.id} id={u.id} as="div" className={selected?.id === u.id ? 'picked' : ''}>
              <button
                type="button"
                className="pick"
                aria-pressed={selected?.id === u.id}
                onClick={() => {
                  setSelected(u);
                  setError('');
                }}
              >
                {u.name}
              </button>
            </Note>
          ))}
          <Note id="create-card" as="div" className="create-card">
            <button type="button" className="pick" onClick={onCreate}>
              + Create a profile
            </button>
          </Note>
        </div>
      )}

      {users.length > 0 && (
        <div className="login-form">
          <label htmlFor="pin" className="kicker small">
            {selected ? `${selected.name}'s secret code` : 'Secret code'}
          </label>
          <input
            id="pin"
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={4}
            className="field-74 pin"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, '').slice(0, 4));
              setError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && open()}
          />
          <label className="remember">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Remember me on this device
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="button" className="button-74 wide" onClick={open}>
            Open list
          </button>
          <button type="button" className="text-link" onClick={() => setShowForgot((v) => !v)}>
            Forgot your code?
          </button>
          {showForgot && <p className="muted center">Oops tell Aaku asap, she won't shame you!</p>}
        </div>
      )}
    </div>
  );
};

export default LoginScreen;
