import React, { useState } from 'react';
import { User } from '../types';
import { addUserToDB } from '../services/firebase';
import Ornaments from './Ornaments';
import { ORGANIZER } from '../settings';

type Props = {
  users: User[];
  onCreated: (user: User, remember: boolean) => void;
  onBack: () => void;
};

const CreateProfile: React.FC<Props> = ({ users, onCreated, onBack }) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [code2, setCode2] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 4);

  async function create() {
    const clean = name.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!clean) return setError('Type your name.');
    if (users.some((u) => u.name.trim().toLowerCase() === clean.toLowerCase())) {
      return setError('Someone already has that name. Try adding an initial.');
    }
    if (code.length !== 4) return setError('Your secret code needs 4 numbers.');
    if (code !== code2) return setError("The two codes don't match.");

    setBusy(true);
    setError('');
    try {
      const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 10000));
      const id = await Promise.race([addUserToDB({ name: clean, pin: code }), timeout]);
      onCreated({ id, name: clean, pin: code }, remember);
    } catch (e) {
      console.error(e);
      setError("Couldn't save. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <div className="screen create">
      <Ornaments />
      <button type="button" className="text-link back" onClick={onBack}>
        &larr; Back
      </button>
      <h1 className="title mid">
        Make your
        <br />
        profile
      </h1>
      <p className="muted center">Just a name and a secret code. That's it.</p>

      <div className="note gold form-card" style={{ transform: 'rotate(-0.6deg)' }}>
        <div className="toptape" />
        <label htmlFor="name" className="form-label">
          Your name
        </label>
        <input
          id="name"
          type="text"
          maxLength={30}
          autoComplete="off"
          className="field-74 name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
        />
        <label htmlFor="code" className="form-label">
          Secret code (4 numbers)
        </label>
        <input
          id="code"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="new-password"
          maxLength={4}
          className="field-74 pin"
          value={code}
          onChange={(e) => {
            setCode(digits(e.target.value));
            setError('');
          }}
        />
        <label htmlFor="code2" className="form-label">
          Type it again
        </label>
        <input
          id="code2"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="new-password"
          maxLength={4}
          className="field-74 pin"
          value={code2}
          onChange={(e) => {
            setCode2(digits(e.target.value));
            setError('');
          }}
          onKeyDown={(e) => e.key === 'Enter' && create()}
        />
      </div>

      <label className="remember">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        Remember me on this device
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="button" className="button-74 wide" onClick={create} disabled={busy}>
        {busy ? 'Saving...' : 'Make my profile!!!!!'}
      </button>
      <p className="muted center small">Forget your code later? Ask {ORGANIZER} and she'll reset it.</p>
    </div>
  );
};

export default CreateProfile;
