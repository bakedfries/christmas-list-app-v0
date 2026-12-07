import React, { useEffect, useRef, useState } from 'react';
import { GiftItem, User } from '../types';
import {
  addGiftItemToDB,
  deleteGiftItemFromDB,
  setGiftClaimInDB,
  updateGiftTitleInDB,
} from '../services/firebase';
import Note from './Note';
import Ornaments from './Ornaments';

const MAX_LEN = 200;

type Props = {
  me: User;
  users: User[];
  items: GiftItem[];
  onSignOut: () => void;
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase();
}

const ListScreen: React.FC<Props> = ({ me, users, items, onSignOut }) => {
  const [ownerId, setOwnerId] = useState(me.id);
  const [editMode, setEditMode] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  const isMine = ownerId === me.id;
  const owner = users.find((u) => u.id === ownerId);
  const others = users.filter((u) => u.id !== me.id);

  // If the list we're viewing disappears (profile removed), go back to ours.
  useEffect(() => {
    if (!users.some((u) => u.id === ownerId)) setOwnerId(me.id);
  }, [users, ownerId, me.id]);

  // Edit mode is per list.
  useEffect(() => setEditMode(false), [ownerId]);

  const onList = items.filter((i) => i.ownerId === ownerId && !i.isSurprise);
  const surprises = isMine ? [] : items.filter((i) => i.ownerId === ownerId && i.isSurprise);

  // You can edit everything on your own list; on someone else's list only the surprises you added.
  const canEdit = (i: GiftItem) => (isMine ? !i.isSurprise : i.isSurprise && i.addedBy === me.id);

  function run(p: Promise<unknown>) {
    setError('');
    p.catch((e) => {
      console.error(e);
      setError("That didn't save. Check your connection and try again.");
    });
  }

  function autosize() {
    const el = boxRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 130) + 'px';
  }

  function add() {
    const title = text.trim().replace(/\s+/g, ' ').slice(0, MAX_LEN);
    if (!title) return;
    run(
      addGiftItemToDB({
        ownerId,
        title,
        addedBy: me.id,
        isSurprise: !isMine,
        claimedBy: isMine ? null : me.id, // a surprise is automatically yours
        createdAt: Date.now(),
      }),
    );
    setText('');
    requestAnimationFrame(() => {
      autosize();
      listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
  }

  function remove(i: GiftItem) {
    if (window.confirm(`Remove "${i.title}"?`)) run(deleteGiftItemFromDB(i.id));
  }

  const ownerName = owner?.name ?? '';
  const title = isMine ? 'My List' : `${ownerName}'s List`;
  const hasEditable = (isMine ? onList : surprises).some(canEdit);

  return (
    <div className="screen list">
      <div className="scroll">
        <Ornaments />
        <header className="topbar">
          <span className="brand">{me.name}</span>
          <span className="dot" aria-hidden="true">&middot;</span>
          <button type="button" className="text-link" onClick={onSignOut}>
            Sign out
          </button>
        </header>

        <nav className="people" aria-label="Family lists">
          {[me, ...others].map((u) => {
            const active = u.id === ownerId;
            const label = u.id === me.id ? 'You' : u.name;
            return (
              <button
                key={u.id}
                type="button"
                className={`person${active ? ' active' : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={() => setOwnerId(u.id)}
              >
                <span className="circle" aria-hidden="true">
                  {u.id === me.id ? 'You' : initials(u.name)}
                </span>
                <span className="person-name">{label}</span>
              </button>
            );
          })}
        </nav>

        <h1 className="title list-title">{title}</h1>
        <p className="kicker-note">
          {editMode
            ? isMine
              ? 'Editing: tap a note to fix it, × to remove'
              : 'Editing your surprises'
            : isMine
              ? "No peeking: you won't see what's claimed"
              : ''}
        </p>

        <ul className="notes">
          {onList.map((i) => (
            <Row key={i.id} item={i} me={me} isMine={isMine} editing={editMode && canEdit(i)} onRemove={remove} run={run} />
          ))}
          {onList.length === 0 && (
            <li className="empty">{isMine ? 'Nothing yet. Add your first idea below.' : `${ownerName} hasn't added anything yet.`}</li>
          )}
        </ul>

        {!isMine && (
          <>
            <h2 className="title sub">Surprises</h2>
            <p className="kicker-note">{ownerName} can't see these</p>
            <ul className="notes">
              {surprises.map((i) => (
                <Row key={i.id} item={i} me={me} isMine={false} editing={editMode && canEdit(i)} onRemove={remove} run={run} />
              ))}
              {surprises.length === 0 && <li className="empty">No surprises yet.</li>}
            </ul>
          </>
        )}
        <div ref={listEndRef} />
      </div>

      <div className="composer">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="composer-row">
          <label htmlFor="add" className="sr-only">
            {isMine ? 'Add something to your list' : `Add a surprise for ${ownerName}`}
          </label>
          <textarea
            id="add"
            ref={boxRef}
            rows={1}
            maxLength={MAX_LEN}
            enterKeyHint="done"
            className="field-74 composer-box"
            placeholder={isMine ? 'Add a wish...' : 'Add a surprise...'}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              autosize();
            }}
            onFocus={() => setTimeout(() => boxRef.current?.scrollIntoView({ block: 'nearest' }), 300)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                add();
              }
            }}
          />
          <button type="button" className="button-74" onClick={add} disabled={!text.trim()}>
            Add
          </button>
          <button
            type="button"
            className={`button-74 icon${editMode ? ' red' : ''}`}
            aria-label={editMode ? 'Done editing' : 'Edit mode'}
            aria-pressed={editMode}
            onClick={() => setEditMode((v) => !v)}
            disabled={!hasEditable && !editMode}
            title={hasEditable ? undefined : 'Nothing here you can edit'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20h4L19 9l-4-4L4 16v4z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

type RowProps = {
  item: GiftItem;
  me: User;
  isMine: boolean;
  editing: boolean;
  onRemove: (i: GiftItem) => void;
  run: (p: Promise<unknown>) => void;
};

const Row: React.FC<RowProps> = ({ item, me, isMine, editing, onRemove, run }) => {
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) setDraft(null);
  }, [editing]);

  function save() {
    const t = (draft ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_LEN);
    if (t && t !== item.title) run(updateGiftTitleInDB(item.id, t));
    setDraft(null);
  }

  // Never show claim info on your own list.
  const claimedByMe = !isMine && !item.isSurprise && item.claimedBy === me.id;
  const claimedByOther = !isMine && !!item.claimedBy && item.claimedBy !== me.id;

  return (
    <Note id={item.id} editing={editing}>
      {draft !== null ? (
        <>
          <label htmlFor={`edit-${item.id}`} className="sr-only">
            Edit item
          </label>
          <textarea
            id={`edit-${item.id}`}
            className="inline-edit"
            autoFocus
            rows={2}
            maxLength={MAX_LEN}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                save();
              }
              if (e.key === 'Escape') setDraft(null);
            }}
          />
          <button type="button" className="button-74 sm" onClick={save}>
            Save
          </button>
        </>
      ) : (
        <>
          {editing ? (
            <button type="button" className="note-text as-button" onClick={() => setDraft(item.title)} aria-label={`Edit ${item.title}`}>
              {item.title}
            </button>
          ) : (
            <span className={`note-text${claimedByMe ? ' struck mine' : claimedByOther ? ' struck' : ''}`}>{item.title}</span>
          )}

          {editing ? (
            <button type="button" className="round-x" aria-label={`Delete ${item.title}`} onClick={() => onRemove(item)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          ) : item.isSurprise ? (
            <span className="note-tag">Santa's surprise</span>
          ) : isMine ? null : claimedByMe ? (
            <button type="button" className="button-74 sm red" onClick={() => run(setGiftClaimInDB(item.id, null))} aria-label={`Unclaim ${item.title}`}>
              You've got it
            </button>
          ) : claimedByOther ? (
            <span className="note-tag">Santa's got it</span>
          ) : (
            <button type="button" className="button-74 sm" onClick={() => run(setGiftClaimInDB(item.id, me.id))}>
              Claim
            </button>
          )}
        </>
      )}
    </Note>
  );
};

export default ListScreen;
