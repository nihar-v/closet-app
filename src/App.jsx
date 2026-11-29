import React, { useEffect, useState } from 'react';

const CATEGORIES = ['All', 'Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Accessories'];

export default function App() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    window.closet.getItems().then(setItems);
  }, []);

  const visible =
    category === 'All' ? items : items.filter((i) => i.category === category);

  return (
    <div className="layout">
      <aside className="sidebar">
        <h1>my closet</h1>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={c === category ? 'active' : ''}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </aside>

      <main className="grid">
        {visible.length === 0 && (
          <p className="empty">Your closet is empty. Let's add some clothes.</p>
        )}
        {visible.map((item) => (
          <div className="card" key={item.id}>
            <div className="card-img">{item.name}</div>
            <span>{item.category}</span>
          </div>
        ))}
      </main>
    </div>
  );
}