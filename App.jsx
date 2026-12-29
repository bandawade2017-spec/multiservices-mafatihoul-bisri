import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import { ShoppingBag, Search, Menu, X, Plus, Minus, Trash2, ShieldCheck, Package, LayoutDashboard, LogOut, Phone, MapPin, Heart, ArrowRight, CheckCircle, AlertCircle } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./supabase";

const STORE = "Multiservices Proximité Mafatihoul Bisri";
const whatsapp = import.meta.env.VITE_WHATSAPP_NUMBER || "221772091183";
const demoProducts = [
  { id:"demo-1", name:"Chaussures hommes", category:"Chaussures hommes", description:"Chaussures élégantes et confortables pour tous les jours.", price:15000, old_price:18000, stock:8, image_url:"https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=900&q=85", featured:true, active:true },
  { id:"demo-2", name:"Chaussures femmes", category:"Chaussures femmes", description:"Une collection chic et confortable.", price:12000, old_price:null, stock:6, image_url:"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85", featured:true, active:true },
  { id:"demo-3", name:"Ceinture classique", category:"Ceintures", description:"Ceinture élégante pour compléter votre tenue.", price:5000, old_price:null, stock:15, image_url:"https://images.unsplash.com/photo-1624222247344-550fb8e9bb8a?auto=format&fit=crop&w=900&q=85", featured:false, active:true },
  { id:"demo-4", name:"Écouteurs sans fil", category:"Accessoires téléphoniques", description:"Accessoire audio pratique pour vos déplacements.", price:7500, old_price:null, stock:10, image_url:"https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=85", featured:true, active:true },
  { id:"demo-5", name:"Montre moderne", category:"Montres", description:"Montre au style moderne et polyvalent.", price:10000, old_price:null, stock:4, image_url:"https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=85", featured:false, active:true },
  { id:"demo-6", name:"Parfum", category:"Parfums", description:"Un parfum à découvrir en boutique.", price:8500, old_price:null, stock:7, image_url:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85", featured:true, active:true }
];
const categories = ["Tout voir","Chaussures hommes","Chaussures femmes","Chaussures policiers","Ceintures","Accessoires téléphoniques","Vêtements","Sous-vêtements","Montres","Parfums","Décoration"];
const money = n => new Intl.NumberFormat("fr-FR").format(Number(n || 0)) + " FCFA";

function App() {
  const [products,setProducts] = useState(demoProducts);
  const [cart,setCart] = useState([]);
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("Tout voir");
  const [menuOpen,setMenuOpen] = useState(false);
  const [notice,setNotice] = useState("");
  const [session,setSession] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.from("products").select("*").eq("active",true).order("created_at",{ascending:false})
      .then(({data,error}) => { if (!error && data?.length) setProducts(data); });
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const filtered = useMemo(() => products.filter(p =>
    p.active !== false &&
    (category === "Tout voir" || p.category === category || p.category_name === category) &&
    `${p.name} ${p.description || ""} ${p.category || ""}`.toLowerCase().includes(query.toLowerCase())
  ),[products,category,query]);

  const add = p => {
    setCart(old => {
      const found = old.find(x => x.id === p.id);
      return found ? old.map(x => x.id === p.id ? {...x,qty:Math.min(x.qty+1,Number(p.stock || 99))} : x) : [...old,{...p,qty:1}];
    });
    setNotice("Produit ajouté au panier.");
    setTimeout(() => setNotice(""),2400);
  };
  const changeQty = (id,delta) => setCart(old => old.map(x => x.id===id ? {...x,qty:Math.max(1,Math.min(x.qty+delta,Number(x.stock || 99)))} : x));
  const total = cart.reduce((s,x)=>s+x.price*x.qty,0);
  const checkout = () => {
    if (!cart.length) return;
    const lines = cart.map(x=>`• ${x.name} x${x.qty} — ${money(x.price*x.qty)}`).join("\n");
    const msg = `Bonjour ${STORE}, je souhaite commander :\n${lines}\nTotal produits : ${money(total)}\nMerci de me confirmer les frais et modalités de livraison.`;
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`,"_blank","noopener,noreferrer");
  };

  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark">MP</span><span><b>Multiservices</b><small>Proximité Mafatihoul Bisri</small></span></Link>
      <nav className="desktop-nav"><NavLink to="/">Accueil</NavLink><a href="#boutique">Boutique</a><a href="#categories">Catégories</a><a href="#contact">Contact</a></nav>
      <div className="header-actions"><a className="admin-link" href="#admin">Administration</a><a className="cart-pill" href="#panier"><ShoppingBag size={17}/> Panier <b>{cart.reduce((s,x)=>s+x.qty,0)}</b></a><button className="icon-btn mobile-menu" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Menu">{menuOpen?<X/>:<Menu/>}</button></div>
    </header>
    {menuOpen && <div className="mobile-nav"><a href="#boutique" onClick={()=>setMenuOpen(false)}>Boutique</a><a href="#categories" onClick={()=>setMenuOpen(false)}>Catégories</a><a href="#contact" onClick={()=>setMenuOpen(false)}>Contact</a><a href="#admin" onClick={()=>setMenuOpen(false)}>Administration</a></div>}
    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">VOTRE BOUTIQUE DE PROXIMITÉ</span><h1>Tous vos essentiels,<br/><em>au même endroit.</em></h1><p>Chaussures, accessoires, vêtements, parfums et bien plus. Découvrez nos articles et commandez facilement.</p><div className="hero-buttons"><a className="btn btn-gold" href="#boutique">Découvrir la boutique <ArrowRight size={17}/></a><a className="btn btn-outline" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">Nous contacter</a></div><div className="trust-row"><span><ShieldCheck size={16}/> Service de proximité</span><span><Package size={16}/> Retrait en boutique</span></div></div>
        <div className="hero-visual"><div className="hero-image"></div><div className="hero-sticker"><b>Bienvenue</b><span>La qualité au quotidien</span></div></div>
      </section>

      <section className="benefits"><div><ShieldCheck/><span><b>Achat en confiance</b><small>Service client disponible</small></span></div><div><Package/><span><b>Retrait en boutique</b><small>À Cité Senghor, Tableau Khar Yalla</small></span></div><div><ShoppingBag/><span><b>Commande simple</b><small>Depuis votre téléphone</small></span></div></section>

      <section id="categories" className="section"><div className="section-heading"><div><span className="eyebrow">EXPLOREZ</span><h2>Nos catégories</h2></div><p>Des produits utiles pour tous les jours.</p></div><div className="category-grid">{categories.slice(1).map((c,i)=><button key={c} className={`category-chip ${category===c?"selected":""}`} onClick={()=>{setCategory(c);document.getElementById("boutique")?.scrollIntoView({behavior:"smooth"});}}><span>{["👞","👠","🥾","🧷","📱","👕","🩲","⌚","🌸","🏠"][i]}</span>{c}<ArrowRight size={15}/></button>)}</div></section>

      <section id="boutique" className="section shop-section"><div className="section-heading"><div><span className="eyebrow">NOTRE SÉLECTION</span><h2>La boutique</h2></div><label className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher un produit..."/></label></div><div className="filter-row">{categories.slice(0,7).map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"filter active":"filter"}>{c}</button>)}</div><div className="product-grid">{filtered.map(p=><article className="product-card" key={p.id}><div className="product-photo"><img src={p.image_url || p.images?.[0] || "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=900&q=80"} alt={p.name}/>{p.old_price && <span className="sale-tag">Promo</span>}<button className="favorite" aria-label="Ajouter aux favoris"><Heart size={17}/></button></div><div className="product-info"><small>{p.category || p.category_name || "Sélection"}</small><h3>{p.name}</h3><p>{p.description}</p><div className="product-bottom"><div><b>{money(p.price)}</b>{p.old_price && <del>{money(p.old_price)}</del>}</div><button className="add-btn" disabled={Number(p.stock)===0} onClick={()=>add(p)}>{Number(p.stock)===0?"Rupture":<><Plus size={16}/> Ajouter</>}</button></div></div></article>)}</div>{!filtered.length && <div className="empty-state">Aucun produit trouvé. Essayez une autre recherche.</div>}</section>

      <section id="panier" className="section cart-section"><div className="section-heading"><div><span className="eyebrow">VOTRE SÉLECTION</span><h2>Mon panier</h2></div><span className="muted">{cart.reduce((s,x)=>s+x.qty,0)} article(s)</span></div>{!cart.length?<div className="cart-empty"><ShoppingBag size={28}/><p>Votre panier est vide pour le moment.</p><a href="#boutique" className="text-link">Voir les produits <ArrowRight size={15}/></a></div>:<div className="cart-layout"><div className="cart-items">{cart.map(x=><div className="cart-item" key={x.id}><img src={x.image_url || x.images?.[0]} alt=""/><div className="cart-item-main"><b>{x.name}</b><small>{money(x.price)}</small><div className="qty"><button onClick={()=>changeQty(x.id,-1)}><Minus size={13}/></button><span>{x.qty}</span><button onClick={()=>changeQty(x.id,1)}><Plus size={13}/></button></div></div><b>{money(x.price*x.qty)}</b><button className="remove" onClick={()=>setCart(old=>old.filter(y=>y.id!==x.id))}><Trash2 size={16}/></button></div>)}</div><aside className="summary"><h3>Résumé de commande</h3><div><span>Sous-total</span><b>{money(total)}</b></div><div><span>Livraison</span><span>À confirmer</span></div><hr/><div className="summary-total"><span>Total produits</span><b>{money(total)}</b></div><button className="btn btn-green full" onClick={checkout}>Commander sur WhatsApp <ArrowRight size={17}/></button><small>Le paiement et les frais de livraison seront confirmés avec la boutique.</small></aside></div>}</section>

      <section id="admin" className="section admin-preview"><div><span className="eyebrow">ESPACE DE GESTION</span><h2>Votre boutique, sous contrôle.</h2><p>Gérez les produits, les stocks et les commandes depuis un tableau de bord sécurisé.</p><Link to="/admin" className="btn btn-green">Ouvrir l'administration <ArrowRight size={17}/></Link></div><div className="admin-preview-card"><div className="fake-top"><span></span><span></span><span></span></div><div className="fake-stat"><small>APERÇU DU TABLEAU DE BORD</small><b>Gestion commerciale</b><div className="fake-bars"><i/><i/><i/><i/><i/><i/></div></div></div></section>
    </main>
    <footer id="contact"><div className="footer-main"><div><Link to="/" className="brand footer-brand"><span className="brand-mark">MP</span><span><b>Multiservices</b><small>Proximité Mafatihoul Bisri</small></span></Link><p>Votre boutique de proximité pour vos besoins du quotidien.</p></div><div><b>Contact</b><p><Phone size={15}/> +221 77 209 11 88</p><p><MapPin size={15}/> Cité Senghor, Tableau Khar Yalla</p></div><div><b>Service client</b><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">Écrire sur WhatsApp</a><a href="#boutique">Voir les produits</a></div></div><div className="copyright">© {new Date().getFullYear()} {STORE}. Tous droits réservés.</div></footer>
    {notice && <div className="toast"><CheckCircle size={17}/>{notice}</div>}
    <Routes><Route path="/admin" element={<Admin session={session} onSession={setSession} products={products} setProducts={setProducts}/>}/></Routes>
  </div>;
}

function Admin({session,onSession,products,setProducts}) {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [tab,setTab]=useState("overview"); const [orders,setOrders]=useState([]); const [busy,setBusy]=useState(false); const [message,setMessage]=useState("");
  const [form,setForm]=useState({name:"",category:"Chaussures hommes",description:"",price:"",stock:"",image_url:""});
  useEffect(()=>{ if(session && supabase) supabase.from("orders").select("*").order("created_at",{ascending:false}).limit(100).then(({data})=>setOrders(data||[])); },[session]);
  const signIn=async e=>{e.preventDefault();if(!supabase){setMessage("Configurez d'abord les variables Supabase dans le fichier .env.");return;}setBusy(true);const {data,error}=await supabase.auth.signInWithPassword({email,password});setBusy(false);if(error)setMessage(error.message);else onSession(data.session);};
  const signOut=async()=>{await supabase?.auth.signOut();onSession(null);};
  const saveProduct=async e=>{e.preventDefault();setMessage("");if(!supabase){setMessage("Supabase n'est pas encore configuré.");return;}const payload={name:form.name,category:form.category,description:form.description,price:Number(form.price),stock:Number(form.stock),image_url:form.image_url,active:true};const {data,error}=await supabase.from("products").insert(payload).select().single();if(error){setMessage(error.message);return;}setProducts(p=>[data,...p]);setForm({name:"",category:"Chaussures hommes",description:"",price:"",stock:"",image_url:""});setMessage("Produit ajouté.");};
  const updateOrder=async(id,status)=>{const {error}=await supabase.from("orders").update({status}).eq("id",id);if(!error)setOrders(o=>o.map(x=>x.id===id?{...x,status}:x));};
  if(!session) return <div className="admin-page"><div className="admin-login"><Link to="/" className="back-link">← Retour à la boutique</Link><div className="login-icon"><ShieldCheck/></div><span className="eyebrow">ESPACE SÉCURISÉ</span><h1>Administration</h1><p>Connectez-vous pour gérer votre boutique.</p><form onSubmit={signIn}><label>Email administrateur<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@boutique.sn"/></label><label>Mot de passe<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Votre mot de passe"/></label><button className="btn btn-green full" disabled={busy}>{busy?"Connexion...":"Se connecter"}</button></form>{message&&<p className="notice"><AlertCircle size={15}/>{message}</p>}<small>Créez le compte administrateur dans Supabase Authentication.</small></div></div>;
  return <div className="admin-page"><div className="admin-wrap"><div className="admin-head"><div><Link to="/" className="back-link">← Voir la boutique</Link><h1>Tableau de bord</h1><p>Bienvenue dans la gestion de {STORE}.</p></div><button className="btn btn-outline dark" onClick={signOut}><LogOut size={16}/> Déconnexion</button></div><div className="admin-tabs"><button className={tab==="overview"?"active":""} onClick={()=>setTab("overview")}><LayoutDashboard size={16}/> Vue générale</button><button className={tab==="products"?"active":""} onClick={()=>setTab("products")}><Package size={16}/> Produits</button><button className={tab==="orders"?"active":""} onClick={()=>setTab("orders")}><ShoppingBag size={16}/> Commandes ({orders.length})</button></div>
    {tab==="overview"&&<><div className="stats-grid"><div><small>Produits enregistrés</small><b>{products.length}</b><Package/></div><div><small>Commandes</small><b>{orders.length}</b><ShoppingBag/></div><div><small>Commandes à traiter</small><b>{orders.filter(o=>["pending","en_attente"].includes(o.status)).length}</b><AlertCircle/></div></div><div className="admin-panel"><h2>À faire pour lancer la boutique</h2><ul><li>Configurer les variables Supabase.</li><li>Créer votre compte administrateur.</li><li>Ajouter les vrais produits, prix, photos et stocks.</li><li>Connecter un prestataire de paiement agréé.</li></ul></div></>}
    {tab==="products"&&<div className="admin-panel"><h2>Ajouter un produit</h2><form className="product-form" onSubmit={saveProduct}><label>Nom du produit<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Catégorie<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label>Prix (FCFA)<input type="number" min="0" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label>Stock<input type="number" min="0" required value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label><label className="wide">URL de la photo<input value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})} placeholder="https://..."/></label><label className="wide">Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><button className="btn btn-green">Enregistrer le produit</button></form>{message&&<p className="notice">{message}</p>}<h3>Catalogue ({products.length})</h3>{products.map(p=><div className="admin-product" key={p.id}><span>{p.name}</span><b>{money(p.price)}</b><small>Stock : {p.stock}</small></div>)}</div>}
    {tab==="orders"&&<div className="admin-panel"><h2>Commandes récentes</h2>{!orders.length?<p>Aucune commande enregistrée dans Supabase.</p>:orders.map(o=><div className="order-row" key={o.id}><div><b>Commande #{String(o.id).slice(0,8)}</b><small>{o.customer_name || o.customer_phone || "Client"} · {money(o.total)}</small></div><select value={o.status} onChange={e=>updateOrder(o.id,e.target.value)}>{["pending","paid","preparing","shipped","delivered","cancelled"].map(s=><option value={s}>{s}</option>)}</select></div>)}</div>}
  </div></div>;
}
export default App;
