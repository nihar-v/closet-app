import React, { useEffect, useState } from 'react';
import './OutfitBuilder.css';

const SLOTS = ['Tops', 'Bottoms']; // item categories shown in the two panels, top to bottom
const STAGE_W = 1280;
const STAGE_H = 800;

// Scales the fixed 1280x800 design so it fits whatever size the window is
function useFitScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () =>
      setScale(Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return scale;
}

export default function OutfitBuilder({ items, picks, onPicksChange, onConfirm, onManage }) {
  const scale = useFitScale();
  const [justSet, setJustSet] = useState(false);

  // Hide the "OUTFIT SET!" message after a moment
  useEffect(() => {
    if (!justSet) return;
    const timer = setTimeout(() => setJustSet(false), 1800);
    return () => clearTimeout(timer);
  }, [justSet]);

  // One list of items per slot
  const lists = {};
  SLOTS.forEach((slot) => {
    lists[slot] = items.filter((i) => i.category === slot);
  });

  // Position in a slot's list (kept in range in case items were deleted)
  const indexOf = (slot) =>
    Math.min(picks[slot] ?? 0, Math.max(lists[slot].length - 1, 0));
  const currentItem = (slot) => lists[slot][indexOf(slot)] ?? null;

  // step = -1 for the left button, +1 for the right button (wraps around)
  function move(slot, step) {
    const list = lists[slot];
    if (list.length === 0) return;
    const next = (indexOf(slot) + step + list.length) % list.length;
    onPicksChange({ ...picks, [slot]: next });
  }

  // Play button: confirm the outfit made of the items currently showing
  function confirm() {
    const outfit = {};
    SLOTS.forEach((slot) => {
      outfit[slot] = currentItem(slot);
    });
    onConfirm(outfit);
    setJustSet(true);
  }

  return (
    <div className="fit">
      <div
        className="stage"
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <header className="topbar">
          <h1>MY CLOSET</h1>
          <div className="topbar-right">
            {justSet && <span className="status">OUTFIT SET!</span>}
            <button className="link" onClick={onManage}>MANAGE ITEMS</button>
          </div>
        </header>

        <main className="panel">
          {SLOTS.map((slot) => {
            const item = currentItem(slot);
            return (
              <section className="slot" key={slot}>
                <div className="slot-view">
                  {item ? (
                    <img src={`closet-img://images/${item.image}`} alt={item.name} />
                  ) : (
                    <p className="slot-empty">NO {slot.toUpperCase()} YET</p>
                  )}
                </div>

                <div className="controls">
                  <button
                    className="btn btn-left"
                    aria-label={`Previous ${slot}`}
                    onClick={() => move(slot, -1)}
                  />
                  <div className="filler" />
                  <button
                    className="btn btn-play"
                    aria-label="Confirm outfit"
                    onClick={confirm}
                  />
                  <div className="filler" />
                  <button
                    className="btn btn-right"
                    aria-label={`Next ${slot}`}
                    onClick={() => move(slot, 1)}
                  />
                </div>
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}