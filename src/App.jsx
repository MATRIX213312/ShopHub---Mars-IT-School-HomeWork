import { useState, useEffect } from "react";

const CATEGORIES_LABEL = { all: "Все товары" };

function SkeletonCard() {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.skeleton, height: 140 }} />
      <div style={styles.cardBody}>
        <div style={{ ...styles.skeleton, height: 12, marginBottom: 6 }} />
        <div style={{ ...styles.skeleton, height: 12, width: "60%", marginBottom: 6 }} />
        <div style={{ ...styles.skeleton, height: 12, width: "40%" }} />
      </div>
    </div>
  );
}

function ProductCard({ product, onAdd, added }) {
  return (
    <div style={styles.card}>
      <img
        src={product.thumbnail}
        alt={product.title}
        style={styles.cardImg}
      />
      <div style={styles.cardBody}>
        <p style={styles.cardTitle}>{product.title}</p>
        <p style={styles.cardBrand}>{product.brand || product.category}</p>
        <div style={styles.cardFooter}>
          <span style={styles.price}>${product.price}</span>
          <span style={styles.rating}>⭐ {product.rating.toFixed(1)}</span>
        </div>
        <button
          style={added ? styles.addedBtn : styles.addBtn}
          onClick={() => onAdd(product)}
          disabled={added}
        >
          {added ? "✓ Добавлено" : "+ В корзину"}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [cartCount, setCartCount] = useState(0);
  const [addedIds, setAddedIds] = useState(new Set());
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=30&select=id,title,price,rating,brand,category,thumbnail")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const categories = ["all", ...new Set(products.map((p) => p.category))];

  const filtered = products.filter((p) => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.brand || "").toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  function handleAdd(product) {
    if (addedIds.has(product.id)) return;
    setAddedIds((prev) => new Set([...prev, product.id]));
    setCartCount((c) => c + 1);
    setToast(`"${product.title.slice(0, 20)}..." добавлен в корзину`);
    setTimeout(() => setToast(""), 2500);
  }

  return (
    <div style={styles.app}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.h1}>🛒 ShopHub</h1>
        <div style={styles.cartBadge}>
          🛍 Корзина{" "}
          <span style={styles.cartCount}>{cartCount}</span>
        </div>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Поиск товаров..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={styles.searchBar}
      />

      {/* Filters */}
      <div style={styles.filters}>
        {loading
          ? [1, 2, 3].map((i) => (
              <div key={i} style={{ ...styles.skeleton, width: 90, height: 32, borderRadius: 20 }} />
            ))
          : categories.map((cat) => (
              <button
                key={cat}
                style={activeCategory === cat ? styles.filterActive : styles.filterBtn}
                onClick={() => setActiveCategory(cat)}
              >
                {CATEGORIES_LABEL[cat] || cat}
              </button>
            ))}
      </div>

      {/* Grid */}
      <div style={styles.grid}>
        {loading
          ? [1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)
          : filtered.length === 0
          ? <p style={styles.empty}>Товары не найдены 😔</p>
          : filtered.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAdd={handleAdd}
                added={addedIds.has(p.id)}
              />
            ))}
      </div>

      {/* Toast */}
      {toast && <div style={styles.toast}>{toast}</div>}
    </div>
  );
}

const styles = {
  app: { maxWidth: 900, margin: "0 auto", padding: "24px 16px", fontFamily: "sans-serif" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  h1: { fontSize: 22, fontWeight: 500 },
  cartBadge: { display: "flex", alignItems: "center", gap: 8, background: "#f0f0f0", padding: "6px 14px", borderRadius: 8, fontSize: 14, cursor: "pointer" },
  cartCount: { background: "#D85A30", color: "#fff", borderRadius: "50%", width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500 },
  searchBar: { width: "100%", padding: "10px 16px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginBottom: 16, outline: "none" },
  filters: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 },
  filterBtn: { padding: "6px 16px", fontSize: 13, border: "1px solid #ddd", borderRadius: 20, background: "transparent", cursor: "pointer", color: "#555" },
  filterActive: { padding: "6px 16px", fontSize: 13, border: "1px solid #533AB7", borderRadius: 20, background: "#533AB7", color: "#fff", cursor: "pointer" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 16 },
  card: { background: "#fff", border: "1px solid #eee", borderRadius: 12, overflow: "hidden" },
  cardImg: { width: "100%", height: 140, objectFit: "contain", padding: 12, background: "#fafafa" },
  cardBody: { padding: 12 },
  cardTitle: { fontSize: 13, fontWeight: 500, marginBottom: 4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: 1.4 },
  cardBrand: { fontSize: 11, color: "#999", marginBottom: 8 },
  cardFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  price: { fontSize: 15, fontWeight: 500 },
  rating: { fontSize: 12, color: "#BA7517" },
  addBtn: { width: "100%", padding: "7px 0", fontSize: 13, border: "1px solid #ddd", borderRadius: 8, background: "transparent", cursor: "pointer" },
  addedBtn: { width: "100%", padding: "7px 0", fontSize: 13, border: "1px solid #1D9E75", borderRadius: 8, background: "#E1F5EE", color: "#085041", cursor: "default" },
  skeleton: { background: "#e8e8e8", borderRadius: 6, animation: "pulse 1.2s ease-in-out infinite" },
  empty: { gridColumn: "1/-1", textAlign: "center", color: "#999", padding: "3rem 0" },
  toast: { position: "fixed", bottom: 20, right: 20, background: "#085041", color: "#E1F5EE", padding: "10px 18px", borderRadius: 8, fontSize: 13 },
};