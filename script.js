// eYuMi storefront interactions. WhatsApp orders go to the existing business contact.
const BUSINESS_WHATSAPP="256753125985";
const AIRTEL_MONEY_NUMBER="0753125985";
const products=[
{id:1,name:"Everyday T-shirt",cat:"Clothes",price:25000,emoji:"👕",tag:"Fashion"},
{id:2,name:"Classic sneakers",cat:"Shoes",price:85000,emoji:"👟",tag:"Shoes"},
{id:3,name:"Wireless headphones",cat:"Electronics",price:65000,emoji:"🎧",tag:"Electronics"},
{id:4,name:"Smartphone",cat:"Electronics",price:420000,emoji:"📱",tag:"Electronics"},
{id:5,name:"Kitchen cookware set",cat:"Home",price:120000,emoji:"🍳",tag:"Home & Kitchen"},
{id:6,name:"Ladies handbag",cat:"Bags",price:55000,emoji:"👜",tag:"Bags"},
{id:7,name:"Casual sandals",cat:"Shoes",price:40000,emoji:"🩴",tag:"Shoes"},
{id:8,name:"Electric kettle",cat:"Home",price:48000,emoji:"🫖",tag:"Home & Kitchen"},
{id:9,name:"Grocery essentials pack",cat:"Groceries",price:45000,emoji:"🥑",tag:"Groceries"},
{id:10,name:"Phone accessories set",cat:"Electronics",price:30000,emoji:"🔌",tag:"Electronics"},
{id:11,name:"Women's casual dress",cat:"Clothes",price:75000,emoji:"👗",tag:"Fashion"},
{id:12,name:"Travel handbag",cat:"Bags",price:68000,emoji:"🎒",tag:"Bags"},
{id:13,name:"Smart Watch",cat:"Electronics",price:85000,image:"assets/6254d04c39ea3f16799202f649a0fb59fb9787dc306c3670f19cdee17301e2a1 (1).png",tag:"New"}];
let cart=[],wishlist=[],activeCategory="All";
const money=n=>"UGX "+Number(n).toLocaleString("en-US");
const grid=document.getElementById("productGrid");
const overlay=document.getElementById("overlay"),drawer=document.getElementById("drawer");
function toast(message){const el=document.getElementById("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2200)}
function setCategory(cat){activeCategory=cat;document.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("selected",b.dataset.filter===cat));document.getElementById("searchCategory").value=cat;document.getElementById("productHeading").textContent=cat==="All"?"Popular Products":cat+" Products";renderProducts();document.getElementById("products").scrollIntoView({behavior:"smooth"})}
function renderProducts(){
 const q=document.getElementById("searchInput").value.trim().toLowerCase();
 const cat=document.getElementById("searchCategory").value;
 const selected=cat!=="All"?cat:activeCategory;
 const shown=products.filter(p=>(selected==="All"||p.cat===selected)&&(p.name+" "+p.cat+" "+p.tag).toLowerCase().includes(q));
 document.getElementById("resultCount").textContent=shown.length+" items";
 grid.innerHTML=shown.map(p=>`<article class="product-card"><div class="product-picture">${p.image?`<img class="product-photo" src="${p.image}" alt="${p.name}" loading="lazy">`:`<span class="product-emoji">${p.emoji}</span>`}<span class="discount">${p.cat.toUpperCase()}</span><button class="wish-btn ${wishlist.includes(p.id)?"saved":""}" data-wish="${p.id}" aria-label="Toggle wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button></div><div class="product-content"><div class="type">${p.tag}</div><h3>${p.name}</h3><div class="product-price">${money(p.price)}</div><div class="product-actions"><small style="color:#8a96a5;font-size:9px">Sample listing</small><button class="add-btn" data-add="${p.id}">＋ Add to cart</button></div></div></article>`).join("")||'<div class="drawer-empty">No products found. Try another search or category.</div>';
}
function updateCounts(){document.getElementById("cartCount").textContent=cart.reduce((s,p)=>s+p.qty,0);document.getElementById("wishCount").textContent=wishlist.length}
function addToCart(id){const p=products.find(x=>x.id===id);const line=cart.find(x=>x.id===id);line?line.qty++:cart.push({...p,qty:1});updateCounts();toast("Added to your cart")}
function toggleWish(id){wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];updateCounts();renderProducts();toast(wishlist.includes(id)?"Saved to wishlist":"Removed from wishlist")}
grid.addEventListener("click",e=>{const add=e.target.closest("[data-add]"),wish=e.target.closest("[data-wish]");if(add)addToCart(Number(add.dataset.add));if(wish)toggleWish(Number(wish.dataset.wish))});
function openPanel(mode){
 const content=document.getElementById("drawerContent"),title=document.getElementById("drawerTitle");
 drawer.classList.add("open");overlay.classList.add("open");
 if(mode==="wishlist"){title.textContent="Your Wishlist";const items=products.filter(p=>wishlist.includes(p.id));content.className="drawer-content";content.innerHTML=items.length?items.map(p=>`<div class="drawer-line"><div class="drawer-emoji">${p.emoji}</div><div><strong>${p.name}</strong><small>${money(p.price)}</small></div><button class="remove-btn" data-unwish="${p.id}">Remove</button></div>`).join(""):'<div class="drawer-empty">Your wishlist is empty.<br>Tap ♡ on a product to save it here.</div>'}
 else if(mode==="account"){title.textContent="My Account";content.className="drawer-content";content.innerHTML='<div class="drawer-empty">Customer accounts are not connected yet.<br><br><a class="orange-button" href="https://wa.me/256753125985" target="_blank">Contact eYuMi support</a></div>'}
 else{title.textContent="Your Shopping Cart";renderCart()}
}
function closePanel(){drawer.classList.remove("open");overlay.classList.remove("open")}
function renderCart(){
 const content=document.getElementById("drawerContent");content.className="drawer-content";
 const total=cart.reduce((s,p)=>s+p.price*p.qty,0);
 content.innerHTML=cart.length?cart.map(p=>`<div class="drawer-line"><div class="drawer-emoji">${p.emoji}</div><div><strong>${p.name}</strong><small>${money(p.price)} each</small><div class="qty-controls"><button data-qty="${p.id}" data-delta="-1">−</button><span>${p.qty}</span><button data-qty="${p.id}" data-delta="1">+</button></div></div><div><strong>${money(p.price*p.qty)}</strong><button class="remove-btn" data-remove="${p.id}">Remove</button></div></div>`).join(""):`<div class="drawer-empty">Your cart is empty.<br>Choose a product to get started.</div>`;
 if(cart.length)content.innerHTML+=`<div class="drawer-foot"><div class="drawer-total"><span>Subtotal</span><span>${money(total)}</span></div><label>Your name<input id="customerName" placeholder="Full name"></label><label>Phone number<input id="customerPhone" type="tel" placeholder="Your contact number"></label><label>Delivery town<select id="town"><option value="">Choose town</option><option>Kampala</option><option>Jinja</option><option>Kamuli</option><option>Iganga</option><option>Mbale</option><option>Other (confirm on WhatsApp)</option></select></label><label>Payment preference<select id="payment"><option>Airtel Money</option><option>MTN Mobile Money (coming soon)</option><option>Cash on delivery</option><option>Bank transfer</option></select></label><button class="orange-button checkout-btn" id="checkout">Send order on WhatsApp →</button><small>Order request only. eYuMi will confirm stock, delivery fees and payment instructions. This site does not process payments.</small></div>`;
 updateCounts();
}
document.getElementById("drawerContent").addEventListener("click",e=>{
 const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]"),w=e.target.closest("[data-unwish]");
 if(q){const p=cart.find(x=>x.id===Number(q.dataset.qty));if(p){p.qty+=Number(q.dataset.delta);if(p.qty<1)cart=cart.filter(x=>x.id!==p.id);renderCart()}}
 if(r){cart=cart.filter(x=>x.id!==Number(r.dataset.remove));renderCart()}
 if(w){toggleWish(Number(w.dataset.unwish));openPanel("wishlist")}
 if(e.target.id==="checkout")checkout();
});
function checkout(){
 if(!cart.length)return toast("Your cart is empty");
 const name=document.getElementById("customerName").value.trim(),phone=document.getElementById("customerPhone").value.trim(),town=document.getElementById("town").value,payment=document.getElementById("payment").value;
 if(!name||!phone||!town){toast("Please enter your name, phone and delivery town");return}
 const total=cart.reduce((s,p)=>s+p.price*p.qty,0);
 const lines=cart.map(p=>`${p.name} x${p.qty} — ${money(p.price*p.qty)}`).join("\n");
 const msg=`Hello eYuMi! I would like to place an order:\n\n${lines}\n\nSubtotal: ${money(total)}\nName: ${name}\nPhone: ${phone}\nDelivery town: ${town}\nPayment preference: ${payment}\nAirtel Money: ${AIRTEL_MONEY_NUMBER}\n\nPlease confirm product availability, delivery fee and payment instructions before I pay.`;
 window.open(`https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(msg)}`,"_blank");
}
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(b)setCategory(b.dataset.filter)});
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();activeCategory="All";document.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("selected",b.dataset.filter==="All"));renderProducts();document.getElementById("products").scrollIntoView({behavior:"smooth"})});
document.getElementById("searchCategory").addEventListener("change",e=>{activeCategory=e.target.value;renderProducts()});
document.querySelectorAll("[data-cat],[data-navcat]").forEach(a=>a.addEventListener("click",()=>setCategory(a.dataset.cat||a.dataset.navcat)));
document.getElementById("categoryTrigger").addEventListener("click",()=>document.getElementById("categories").scrollIntoView({behavior:"smooth"}));
document.getElementById("cartOpen").addEventListener("click",()=>openPanel("cart"));
document.getElementById("wishlistOpen").addEventListener("click",()=>openPanel("wishlist"));
document.getElementById("accountOpen").addEventListener("click",()=>openPanel("account"));
document.getElementById("mobileCart").addEventListener("click",()=>openPanel("cart"));
document.getElementById("mobileWish").addEventListener("click",()=>openPanel("wishlist"));
document.getElementById("drawerClose").addEventListener("click",closePanel);
overlay.addEventListener("click",closePanel);
document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();updateCounts();
