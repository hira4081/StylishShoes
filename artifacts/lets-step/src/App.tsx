import { useState, useEffect, useRef, useCallback } from "react";

const PRODUCTS = [
  { id: 1, name: "Urban Runner Pro", category: "Running", price: 129, originalPrice: 179, rating: 4.8, reviews: 312, badge: "sale", icon: "👟", color: "#ff6b00" },
  { id: 2, name: "Street Flex 90", category: "Lifestyle", price: 99, originalPrice: null, rating: 4.9, reviews: 528, badge: "hot", icon: "👠", color: "#e17055" },
  { id: 3, name: "TrailBlazer X", category: "Hiking", price: 159, originalPrice: 199, rating: 4.7, reviews: 194, badge: "sale", icon: "🥾", color: "#8B4513" },
  { id: 4, name: "CloudStep Air", category: "Comfort", price: 115, originalPrice: null, rating: 4.9, reviews: 406, badge: "new", icon: "👟", color: "#6c5ce7" },
  { id: 5, name: "Classic Canvas Lo", category: "Casual", price: 79, originalPrice: 99, rating: 4.6, reviews: 287, badge: "sale", icon: "👟", color: "#00b894" },
  { id: 6, name: "Power Surge Elite", category: "Training", price: 189, originalPrice: null, rating: 4.8, reviews: 173, badge: "new", icon: "👟", color: "#fd79a8" },
];

type CartItem = typeof PRODUCTS[0] & { qty: number };

function useCart() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try { return JSON.parse(localStorage.getItem("letsstep_cart") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("letsstep_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = useCallback((product: typeof PRODUCTS[0]) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((id: number) => {
    setCart(prev => prev.filter(i => i.id !== id));
  }, []);

  const changeQty = useCallback((id: number, delta: number) => {
    setCart(prev => {
      const item = prev.find(i => i.id === id);
      if (!item) return prev;
      if (item.qty + delta <= 0) return prev.filter(i => i.id !== id);
      return prev.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i);
    });
  }, []);

  const clearCart = useCallback(() => setCart([]), []);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return { cart, addToCart, removeFromCart, changeQty, clearCart, totalItems, totalPrice };
}

function useToast() {
  const [toast, setToast] = useState<{ msg: string; show: boolean }>({ msg: "", show: false });
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const showToast = useCallback((msg: string) => {
    setToast({ msg, show: true });
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(t => ({ ...t, show: false })), 3000);
  }, []);

  return { toast, showToast };
}

function Navbar({ cartCount, onCartOpen }: { cartCount: number; onCartOpen: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    }
    setMenuOpen(false);
  };

  return (
    <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-container">
        <div className="logo" onClick={() => scrollTo("home")}>
          <span className="logo-lets">Lets</span><span className="logo-step">Step</span>
        </div>
        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          {[["home","Home"],["products","Shop"],["about","About"],["contact","Contact"]].map(([id, label]) => (
            <a key={id} onClick={() => scrollTo(id)}>{label}</a>
          ))}
        </nav>
        <div className="nav-right">
          <button className="cart-btn" onClick={onCartOpen} aria-label="View cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span className="cart-count">{cartCount}</span>
          </button>
          <button className={`hamburger ${menuOpen ? "active" : ""}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
            <span style={{ transform: menuOpen ? "rotate(45deg) translate(5px,5px)" : "" }}></span>
            <span style={{ opacity: menuOpen ? 0 : 1 }}></span>
            <span style={{ transform: menuOpen ? "rotate(-45deg) translate(5px,-5px)" : "" }}></span>
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({ onShopClick }: { onShopClick: () => void }) {
  return (
    <section className="hero" id="home">
      <div className="hero-inner">
        <div>
          <p className="hero-tagline">New Collection 2026</p>
          <h1 className="hero-title">Lets Step<br /><span>Walk in Style</span></h1>
          <p className="hero-sub">Premium footwear crafted for every step of your journey. Discover shoes that move with you.</p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={onShopClick}>Shop Now</button>
            <a className="btn btn-outline" onClick={() => { const el = document.getElementById("about"); if (el) { const top = el.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top, behavior: "smooth" }); }}}>Our Story</a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-shoe-wrap">
            <div className="hero-shoe-bg"></div>
            <svg className="hero-shoe-svg" viewBox="0 0 400 260" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="200" cy="230" rx="170" ry="18" fill="#ff6b00" opacity="0.18"/>
              <path d="M60 200 C60 200 80 160 120 150 L200 140 L280 130 C310 125 340 140 355 160 C365 175 360 195 340 200 Z" fill="#1a1a1a"/>
              <path d="M60 200 C60 200 80 165 120 155 L200 145 L270 138 C295 134 320 145 330 160 C338 172 335 190 320 197 Z" fill="#2a2a2a"/>
              <path d="M60 200 L340 200 C355 200 360 190 355 180 C340 155 305 140 270 138 L200 145 L120 155 C85 163 65 190 60 200 Z" fill="#ff6b00"/>
              <path d="M60 200 L340 200 C350 200 358 196 355 190 L60 190 Z" fill="#cc5500"/>
              <path d="M130 155 L180 50 C185 38 195 35 205 40 L260 130" fill="#f0f0f0" stroke="#ddd" strokeWidth="1"/>
              <path d="M155 145 L195 60 L230 130" fill="#e0e0e0"/>
              <path d="M145 148 L185 65" stroke="#ccc" strokeWidth="2" strokeDasharray="6 4"/>
              <path d="M160 145 L200 62" stroke="#ccc" strokeWidth="2" strokeDasharray="6 4"/>
              <path d="M175 143 L215 62" stroke="#ccc" strokeWidth="2" strokeDasharray="6 4"/>
              <path d="M190 141 L228 65" stroke="#ccc" strokeWidth="2" strokeDasharray="6 4"/>
              <ellipse cx="90" cy="198" rx="30" ry="10" fill="#111" opacity="0.7"/>
              <path d="M62 197 C62 197 70 194 85 193 C100 192 115 195 125 197" stroke="#ff6b00" strokeWidth="2" fill="none"/>
            </svg>
          </div>
        </div>
      </div>
      <div className="hero-scroll-indicator">
        <span>Scroll</span>
        <div className="scroll-line"></div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="stats">
      <div className="stats-container">
        {[["12K+","Happy Customers"],["200+","Shoe Styles"],["50+","Brands"],["4.9★","Avg Rating"]].map(([num,label]) => (
          <div className="stat-item" key={label}>
            <span className="stat-number">{num}</span>
            <span className="stat-label">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProductCard({ product, onAdd }: { product: typeof PRODUCTS[0]; onAdd: () => void }) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const badgeClass = product.badge === "new" ? "badge-new" : product.badge === "hot" ? "badge-hot" : "badge-sale";

  return (
    <div className="product-card">
      <div className="product-img-wrap" style={{ background: `linear-gradient(135deg, ${product.color}18 0%, ${product.color}08 100%)` }}>
        <span className={`product-badge ${badgeClass}`}>{product.badge}</span>
        <div className="product-shoe-icon">{product.icon}</div>
      </div>
      <div className="product-info">
        <p className="product-category">{product.category}</p>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-rating">
          <span className="stars">{"★".repeat(Math.floor(product.rating))}</span>
          <span className="rating-count">{product.rating} ({product.reviews})</span>
        </div>
        <div className="product-footer">
          <div className="product-price">
            <span className="price-current">${product.price}</span>
            {product.originalPrice && <span className="price-original">${product.originalPrice}</span>}
          </div>
          <button className={`add-to-cart-btn ${added ? "added" : ""}`} onClick={handleAdd}>
            {added ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Added!
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function Products({ onAdd, onShowToast }: { onAdd: (p: typeof PRODUCTS[0]) => void; onShowToast: (msg: string) => void }) {
  return (
    <section className="products" id="products">
      <div className="section-header">
        <p className="section-label">Our Collection</p>
        <h2 className="section-title">Featured Shoes</h2>
        <p className="section-desc">Handpicked styles for every occasion — from the street to the summit.</p>
      </div>
      <div className="products-grid">
        {PRODUCTS.map(p => (
          <ProductCard key={p.id} product={p} onAdd={() => { onAdd(p); onShowToast(`${p.name} added to cart!`); }} />
        ))}
      </div>
    </section>
  );
}

function About() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) { const top = el.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top, behavior: "smooth" }); }
  };

  return (
    <section className="about" id="about">
      <div className="about-container">
        <div className="about-text">
          <p className="section-label">Our Story</p>
          <h2 className="section-title">Born on the Streets.<br />Built for Everyone.</h2>
          <p>Lets Step started with a simple idea: great shoes should be accessible to everyone. We partner with premium manufacturers to bring you quality footwear at honest prices.</p>
          <p>Every pair is designed to make you feel confident — whether you're hitting the gym, the office, or the open road.</p>
          <button className="btn btn-primary" onClick={() => scrollTo("products")}>Explore Collection</button>
        </div>
        <div className="about-visual">
          {[
            { icon: "👟", title: "Premium Materials", desc: "Only the finest leathers, meshes, and rubber compounds make the cut." },
            { icon: "🌍", title: "Globally Sourced", desc: "Ethically sourced from trusted factories across the world." },
            { icon: "🔄", title: "Free Returns", desc: "Not the right fit? Return for free within 30 days — no questions asked." },
          ].map(c => (
            <div className="about-card" key={c.title}>
              <span className="about-card-icon">{c.icon}</span>
              <strong className="about-card-title">{c.title}</strong>
              <p className="about-card-desc">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CartDrawer({ cart, totalPrice, onClose, onRemove, onChangeQty, onCheckout, isOpen }: {
  cart: CartItem[];
  totalPrice: number;
  onClose: () => void;
  onRemove: (id: number) => void;
  onChangeQty: (id: number, d: number) => void;
  onCheckout: () => void;
  isOpen: boolean;
}) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) { const top = el.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top, behavior: "smooth" }); }
    onClose();
  };

  return (
    <>
      <div className={`cart-overlay ${isOpen ? "active" : ""}`} onClick={onClose} />
      <aside className={`cart-drawer ${isOpen ? "open" : ""}`}>
        <div className="cart-header">
          <h3>Your Cart</h3>
          <button className="cart-close" onClick={onClose}>&times;</button>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
                <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
              </svg>
              <p>Your cart is empty</p>
              <button className="btn btn-primary" onClick={() => scrollTo("products")}>Start Shopping</button>
            </div>
          ) : cart.map(item => (
            <div className="cart-item" key={item.id}>
              <div className="cart-item-icon">{item.icon}</div>
              <div className="cart-item-info">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-price">${(item.price * item.qty).toFixed(2)}</div>
                <div className="cart-item-controls">
                  <button className="qty-btn" onClick={() => onChangeQty(item.id, -1)}>−</button>
                  <span className="qty-value">{item.qty}</span>
                  <button className="qty-btn" onClick={() => onChangeQty(item.id, 1)}>+</button>
                </div>
              </div>
              <button className="cart-item-remove" onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`}>✕</button>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total</span>
              <span className="cart-total-price">${totalPrice.toFixed(2)}</span>
            </div>
            <button className="btn btn-primary w-full" onClick={onCheckout}>Checkout</button>
          </div>
        )}
      </aside>
    </>
  );
}

function Footer() {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) { const top = el.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top, behavior: "smooth" }); }
  };

  return (
    <footer className="footer" id="contact">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="logo" onClick={() => scrollTo("home")}>
            <span className="logo-lets">Lets</span><span className="logo-step">Step</span>
          </div>
          <p>Walk in style, walk with confidence. Your perfect pair is waiting.</p>
          <div className="social-links">
            {[
              <svg key="ig" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>,
              <svg key="tw" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>,
              <svg key="fb" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>,
            ].map((icon, i) => <a key={i} href="#">{icon}</a>)}
          </div>
        </div>
        <div className="footer-links">
          <h4>Quick Links</h4>
          <ul>
            {[["home","Home"],["products","Shop"],["about","About Us"],["contact","Contact"]].map(([id, label]) => (
              <li key={id}><a onClick={() => scrollTo(id)}>{label}</a></li>
            ))}
          </ul>
        </div>
        <div className="footer-links">
          <h4>Support</h4>
          <ul>
            {["Size Guide","Returns Policy","Shipping Info","FAQ"].map(l => <li key={l}><a href="#">{l}</a></li>)}
          </ul>
        </div>
        <div className="footer-contact">
          <h4>Contact Us</h4>
          <ul>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              123 Style Ave, New York, NY 10001
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.43 2 2 0 0 1 3.58 1.26h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.81a16 16 0 0 0 6.29 6.29l1.61-1.62a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              +1 (800) 537-8377
            </li>
            <li>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              hello@letsstep.com
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2026 Lets Step. All rights reserved.</p>
        <p>Made with love for shoe lovers everywhere.</p>
      </div>
    </footer>
  );
}

export default function App() {
  const { cart, addToCart, removeFromCart, changeQty, clearCart, totalItems, totalPrice } = useCart();
  const { toast, showToast } = useToast();
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    if (cartOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [cartOpen]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const summary = cart.map(i => `• ${i.name} × ${i.qty} — $${(i.price * i.qty).toFixed(2)}`).join("\n");
    alert(`Thank you for shopping with Lets Step!\n\nOrder Summary:\n${summary}\n\nTotal: $${totalPrice.toFixed(2)}\n\n(This is a demo — no real payment is processed.)`);
    clearCart();
    setCartOpen(false);
    showToast("Order placed! Thank you!");
  };

  const scrollToProducts = () => {
    const el = document.getElementById("products");
    if (el) { const top = el.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo({ top, behavior: "smooth" }); }
  };

  return (
    <>
      <Navbar cartCount={totalItems} onCartOpen={() => setCartOpen(true)} />
      <Hero onShopClick={scrollToProducts} />
      <Stats />
      <Products onAdd={addToCart} onShowToast={showToast} />
      <About />
      <Footer />
      <CartDrawer
        cart={cart}
        totalPrice={totalPrice}
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onRemove={id => { removeFromCart(id); showToast("Item removed from cart"); }}
        onChangeQty={changeQty}
        onCheckout={handleCheckout}
      />
      <div className={`toast ${toast.show ? "show" : ""}`}>{toast.msg}</div>
    </>
  );
}
