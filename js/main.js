const ScrollTop = document.getElementById('scrollTopBtn')
if (ScrollTop){
  ScrollTop.addEventListener('click', function () {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});
window.onscroll = function (){
  if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300){
    ScrollTop.style.display = "block"
  } else {
    ScrollTop.style.display = "none"
  }
};

}
// Chuc nang so luong them vao gio hang
const searchForm = document.querySelector('.search-box')
const searchInput = document.querySelector('.search-box input')
const product = document.querySelector('.productCard')


function filterBook(){
  if (!searchInput){
    return;
  }
  const keyword = searchInput.value.toLowerCase().trim();
  const cards =document.querySelectorAll('.productCard .card'); 

  cards.forEach((card) => {
    const Title = document.querySelector('.card-title');
    if(!Title) return;

    const col = card.closest('[class*="col-"]') || card.parentElement;
    const book = card.textContent.toLowerCase();
    col.style.display = book.includes(keyword) ? '': 'none';
  });
}
if (searchInput){
  searchInput.addEventListener('input', filterBook);
}
if(searchForm){
  searchForm.addEventListener('submit', function(e){
    e.preventDefault();
    filterBook();
    if(product){
      product.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  });
}
// Chuc nang them vao gio hang
const cartCountEl = document.getElementById('cart-count');
const emptyEl = document.getElementById('empty-cart-msg');
const cartListEl = document.getElementById('list-cart-items');
const cartFooterEl = document.getElementById('cart-footer-box');
const cartTotalEl = document.getElementById('cart-total-price');
const itemTemplate = document.getElementById('cart-item-template');

let cart = JSON.parse(localStorage.getItem('ebookCart')) || [];
function parsePrice(priceStr){
  return Number(priceStr.replace(/[^0-9]/g, '')) || 0;
}
function FormatPrice(number){
  return number.toLocaleString("vi-VN"); 
}
function renderCart(){
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCountEl) cartCountEl.textContent = totalQty;

  if(!cartListEl || !itemTemplate) return;
  cartListEl.innerHTML = '';
  if (cart.length === 0){
    if (emptyEl) emptyEl.classList.remove('d-none');
    if (cartFooterEl) cartFooterEl.classList.add('d-none')
    return;
  }
  if (emptyEl) emptyEl.classList.add('d-none');
  if(cartFooterEl) cartFooterEl.classList.remove('d-none');

  let totalMoney = 0
  cart.forEach((item, index) => {
    totalMoney += item.priceNumber * item.quantity;
    const clone = itemTemplate.firstElementChild.cloneNode(true);
    clone.querySelector('.cart-item-img').src = item.image;
    clone.querySelector('.cart-item-qty-badge').textContent = item.quantity;
    clone.querySelector('.cart-item-name').textContent = item.name;
    clone.querySelector('.cart-item-price').textContent = FormatPrice(item.priceNumber);

    clone.querySelector('.btn-remove-x').addEventListener('click', () =>{
      cart.splice(index, 1);
      localStorage.setItem('ebookCart', JSON.stringify(cart));
      renderCart();
    });
    cartListEl.appendChild(clone);
  });
  if (cartTotalEl) cartTotalEl.textContent = FormatPrice(totalMoney);
}
renderCart();
const addButtons = document.querySelectorAll('.productCard .card-footer button');
addButtons.forEach(btn => {
  btn.addEventListener('click', function (){
    const card = this.closest('.card');
    const name = card.querySelector('.card-title').textContent.trim();
    const priceNumber = parsePrice(card.querySelector('.price').textContent.trim());
    const image = card.querySelector('.card-header img').getAttribute('src');

    const existingItem = cart.find(item => item.name === name);
    if(existingItem){
      existingItem.quantity += 1;
    } else {
      cart.push({name, priceNumber, image, quantity: 1});
    }
    localStorage.setItem('ebookCart', JSON.stringify(cart));
    renderCart();
    const originalHtml = this.innerHTML;
    this.innerHTML = '<i class="fa-solid fa-check me-1"></i>Đã thêm';
    this.classList.add('btn-success', 'text-white');
    setTimeout(() => {
      this.innerHTML = originalHtml;
      this.classList.remove('btn-success', 'text-white');
    }, 1000);
  });
});
const checkoutBtn = document.getElementById('checkout-btn');
if (checkoutBtn) {
  checkoutBtn.addEventListener('click', function (e) {
    e.preventDefault();
    const currentCart = JSON.parse(localStorage.getItem("ebookCart"));
    if(currentCart.length === 0){
      alert('Gio hang cua ban dang trong');
      return;
    } 
    window.location.href = "cart.html";
  });
}
document.querySelectorAll('.btn-quick-cart').forEach(btn => {
  btn.addEventListener('click', function () {
    const productCol = this.closest('.card');
    const addCart = productCol.querySelector('.card-footer button');
    if (addCart) addCart.click();
  });
});
document.querySelectorAll('.btn-wishlist').forEach(btn => {
  btn.addEventListener('click', function () {
    this.classList.toggle('active');
    const icon = this.querySelector('i');
    icon.classList.toggle('fa-regular');
    icon.classList.toggle('fa-solid');
  });
});
// xu li dang nhap va dang ky
(function () {
  const AUTH_USERS_KEY = "ebook_users";
  const AUTH_SESSION_KEY = "ebook_session";

  // Đọc / ghi danh sách tài khoản
  const loadAccountList = () => {
    try {
      return JSON.parse(localStorage.getItem(AUTH_USERS_KEY)) || [];
    } catch {
      return [];
    }
  };

  const saveAccountList = (accountList) => {
    try {
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(accountList));
    } catch {}
  };

  // Lưu / xóa phiên đăng nhập
  const saveActiveSession = (accountInfo, isRemembered) => {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    const targetStorage = isRemembered ? localStorage : sessionStorage;
    targetStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(accountInfo));
  };

  const removeActiveSession = () => {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  };

  const getActiveSession = () => {
    try {
      return (
        JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY)) ||
        JSON.parse(localStorage.getItem(AUTH_SESSION_KEY))
      );
    } catch {
      return null;
    }
  };

  // Thông báo nổi Toast (trang login.html)
  let authToastTimer = null;
  const triggerAuthToast = (message) => {
    const toastBox = document.getElementById("toast");
    if (!toastBox) return;
    toastBox.textContent = message;
    toastBox.classList.add("show");
    clearTimeout(authToastTimer);
    authToastTimer = setTimeout(() => toastBox.classList.remove("show"), 2400);
  };

  // Báo lỗi từng ô nhập liệu
  const renderFieldError = (inputId, errorMsg = "") => {
    const fieldInput = document.getElementById(inputId);
    const fieldWrapper = fieldInput?.closest(".field");
    const errorLabel = document.querySelector(`.error[data-for="${inputId}"]`);
    if (fieldWrapper) fieldWrapper.classList.toggle("invalid", Boolean(errorMsg));
    if (errorLabel) errorLabel.textContent = errorMsg;
  };

  const resetAllFieldErrors = () => {
    document.querySelectorAll(".field").forEach((el) => el.classList.remove("invalid"));
    document.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
  };

  // Chuyển tab Đăng nhập <-> Đăng ký
  const switchAuthTab = (tabName) => {
    document.querySelectorAll(".view").forEach((panel) => panel.classList.remove("active"));
    const activePanel = document.getElementById("view-" + tabName);
    if (activePanel) activePanel.classList.add("active");
    resetAllFieldErrors();
  };

  document.querySelectorAll("[data-go]").forEach((navLink) => {
    navLink.addEventListener("click", (evt) => {
      evt.preventDefault();
      switchAuthTab(navLink.dataset.go);
    });
  });

  // Nút con mắt ẩn / hiện mật khẩu
  document.querySelectorAll(".eye").forEach((eyeBtn) => {
    eyeBtn.addEventListener("click", () => {
      const targetInput = document.getElementById(eyeBtn.dataset.target);
      if (targetInput) {
        targetInput.type = targetInput.type === "password" ? "text" : "password";
      }
    });
  });

  const isValidEmailFormat = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  // 1. XỬ LÝ ĐĂNG NHẬP 
  const authLoginForm = document.getElementById("login-form");
  if (authLoginForm) {
    authLoginForm.addEventListener("submit", (evt) => {
      evt.preventDefault();
      const loginEmailVal = document.getElementById("login-email").value.trim().toLowerCase();
      const loginPassVal = document.getElementById("login-password").value;
      const keepLoggedIn = document.getElementById("remember")?.checked || false;

      renderFieldError("login-email", "");
      renderFieldError("login-password", "");

      let isFormValid = true;
      if (!isValidEmailFormat(loginEmailVal)) {
        renderFieldError("login-email", "Vui lòng nhập email hợp lệ.");
        isFormValid = false;
      }
      if (!loginPassVal) {
        renderFieldError("login-password", "Vui lòng nhập mật khẩu.");
        isFormValid = false;
      }
      if (!isFormValid) return;

      const matchedAccount = loadAccountList().find((acc) => acc.email === loginEmailVal);
      if (!matchedAccount) {
        renderFieldError("login-email", "Email này chưa đăng ký. Hãy tạo tài khoản mới.");
        return;
      }
      if (matchedAccount.password !== loginPassVal) {
        renderFieldError("login-password", "Mật khẩu không đúng.");
        return;
      }

      saveActiveSession({ name: matchedAccount.name, email: matchedAccount.email }, keepLoggedIn);
      triggerAuthToast(`Xin chào ${matchedAccount.name}! Đang chuyển về trang chủ...`);
      setTimeout(() => {
        window.location.href = "index.html";
      }, 700);
    });
  }

  // 2. XỬ LÝ ĐĂNG KÝ 
  const authRegisterForm = document.getElementById("register-form");
  if (authRegisterForm) {
    authRegisterForm.addEventListener("submit", (evt) => {
      evt.preventDefault();
      const regNameVal = document.getElementById("reg-name").value.trim();
      const regEmailVal = document.getElementById("reg-email").value.trim().toLowerCase();
      const regPassVal = document.getElementById("reg-password").value;
      const regConfirmVal = document.getElementById("reg-confirm").value;

      ["reg-name", "reg-email", "reg-password", "reg-confirm"].forEach((id) =>
        renderFieldError(id, "")
      );

      let isRegValid = true;
      if (regNameVal.length < 2) {
        renderFieldError("reg-name", "Vui lòng nhập họ tên.");
        isRegValid = false;
      }
      if (!isValidEmailFormat(regEmailVal)) {
        renderFieldError("reg-email", "Email không hợp lệ.");
        isRegValid = false;
      }
      if (regPassVal.length < 6) {
        renderFieldError("reg-password", "Mật khẩu cần ít nhất 6 ký tự.");
        isRegValid = false;
      }
      if (regConfirmVal !== regPassVal) {
        renderFieldError("reg-confirm", "Mật khẩu nhập lại không khớp.");
        isRegValid = false;
      }
      if (!isRegValid) return;

      const existingAccounts = loadAccountList();
      if (existingAccounts.some((acc) => acc.email === regEmailVal)) {
        renderFieldError("reg-email", "Email này đã được đăng ký.");
        return;
      }

      existingAccounts.push({ name: regNameVal, email: regEmailVal, password: regPassVal });
      saveAccountList(existingAccounts);

   
      authRegisterForm.reset();
      const loginEmailInput = document.getElementById("login-email");
      if (loginEmailInput) loginEmailInput.value = regEmailVal;
      switchAuthTab("login");
      triggerAuthToast("Đăng ký thành công! Vui lòng đăng nhập.");
    });
  }


  document.querySelectorAll("[data-provider]").forEach((socialBtn) => {
    socialBtn.addEventListener("click", () => {
      triggerAuthToast(`Đăng nhập bằng ${socialBtn.dataset.provider} cần kết nối API – bản demo chưa bật.`);
    });
  });

  document.getElementById("forgot")?.addEventListener("click", (evt) => {
    evt.preventDefault();
    triggerAuthToast("Tính năng khôi phục mật khẩu sẽ cập nhật sau.");
  });

  // 3. HIỂN THỊ TÊN NGƯỜI DÙNG & NÚT ĐĂNG XUẤT TRÊN TRANG CHỦ (index.html)
  const Username = getActiveSession();
  const navUser = document.getElementById('user-nav-item')

  if (Username && navUser) {
    navUser.innerHTML = `
      <a class="nav-link dropdown-toggle text-warning fw-semibold" href="#" id="activeUserMenuBtn" role="button" data-bs-toggle="dropdown" aria-expanded="false">
        <i class="fa-solid fa-user-check me-1"></i> ${Username.name}
      </a>
      <ul class="dropdown-menu dropdown-menu-end shadow" aria-labelledby="activeUserMenuBtn">
        <li><a href="history.html " ><span class="dropdown-item text-dark fw-bold">Lịch sử mua hàng</span></a></li>
        <li><hr class="dropdown-divider"></li>
        <li>
          <button class="dropdown-item text-danger fw-semibold" type="button" id="headerLogoutBtn">
            <i class="fa-solid fa-right-from-bracket me-1"></i> Đăng xuất
          </button>
        </li>
      </ul>
    `;
    document.getElementById('headerLogoutBtn').addEventListener('click', (e) => {
      e.preventDefault()
      removeActiveSession(Username);
      alert('Bạn đã đăng xuất thành công');
      window.location.href = "index.html";
    });
  }
})();
// Xu li trang lien he
function ExamEmail(email){
  const mauEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return mauEmail.test(email);
}
function Toast(noidung){
  const hopthongbao = document.getElementById("toast");
  if(!hopthongbao){
    alert(noidung)
    return;
  } 
  hopthongbao.textContent = noidung;
  hopthongbao.classList.add("show");
  setTimeout(function () {
    hopthongbao.classList.remove("show");
  }, 2600);
}
function baoloiOInput(idInput, loiNhan){
  const oInput = document.getElementById(idInput);
  if(!oInput) return;
  const charField = oInput.closest(".field");
  if(charField){
    if(loiNhan !== " "){
      charField.classList.add("invalid");
    } else {
      charField.classList.remove("invalid");
    }
  }
  const dongBaoloi = document.querySelector('.error');
  if(dongBaoloi){
    dongBaoloi.textContent = loiNhan;
  }
}

function tuDongDienThongTin(){
  const DulieuSession = sessionStorage.getItem("ebook_session");
  if(!DulieuSession) return;
  try {
    const TaiKhoan = JSON.parse(DulieuSession);
    const Hoten = document.getElementById("c-name");
    const email = document.getElementById("c-email");
    const TenHienThi = TaiKhoan.name || "";
    let HienThiEmail = TaiKhoan.email || "";

   if (Hoten && TenHienThi){
    Hoten.value = TenHienThi
   }
   if (email && HienThiEmail){
    email.value = HienThiEmail;
   }
    
  } catch (e) {}
}

tuDongDienThongTin();
const formLienHe = document.getElementById("contact-form");
if(formLienHe){
  formLienHe.addEventListener("submit", function (e) {
    e.preventDefault();
    const Hoten = document.getElementById("c-name").value.trim();
    const email = document.getElementById("c-email").value.trim();
    const chuDe = document.getElementById("c-topic").value;
    const tinNhan = document.getElementById("c-msg").value.trim();
    const thongBaoDaGui = document.getElementById("sent");

    baoloiOInput("c-name", "");
    baoloiOInput("c-email", "");
    baoloiOInput("c-msg", "");
    if(thongBaoDaGui){
      thongBaoDaGui.hidden = true;
    }
    let hope = true;
    if (Hoten.length < 2){
      baoloiOInput("c-name", "Vui lòng nhập họ tên.");
      hope = false;
    }
    if(!ExamEmail(email)){
      baoloiOInput("c-email", "Email không hợp lệ.")
      hope = false;
    }
    if (tinNhan.length < 10){
      baoloiOInput("c-msg", "Tin nhắn cần ít nhất 10 ký tự.")
      hope = false;
    }
    if(!hope) return;

    const DanhSachLienHe = JSON.parse(localStorage.getItem("ebook_contacts") || "[]");
    const ThoigianGui = new Date().toLocaleString('vi-VN', {
      timeZone: "Asia/Ho_Chi_Minh",
      hour12: false
    });
    DanhSachLienHe.push({
      name: Hoten,
      email: email,
      topic: chuDe,
      msg: tinNhan,
      time: ThoigianGui
    });
    localStorage.setItem("ebook_contacts", JSON.stringify(DanhSachLienHe));

    formLienHe.reset();
    tuDongDienThongTin();
    if(thongBaoDaGui) thongBaoDaGui.hidden = false;
    Toast("Đã gửi liên hệ thành công!");
  });
}
// xu li phan gio hang
function getUser(){
  const raw = sessionStorage.getItem("ebook_session");
  if(!raw) return null;

  try {
    const user = JSON.parse(raw);
    if(user && (user.name || user.email)){
      return user;
    }
  } catch (e) {
    return null;
  }
}
const miniCart = document.getElementById("checkout-btn");
  if(miniCart){
    miniCart.addEventListener("click", function (e) {
        e.preventDefault();
        if(!getUser()){
          alert("Bạn chưa có tài khoản. Vui lòng đăng nhập để thanh toán sản phẩm!");
          window.location.href = "login.html";
          return;
        }
        const currentCarts = JSON.localStorage("ebookCart") || [];
        if(currentCarts.length === 0){
          alert("Giở hàng của bạn đang trống. Vui lòng mua sản phẩm trong cửa hàng!");
          return;
        }

        window.location.href = "cart.html";
    });
  }
function cartDetail(){
  const CartEmptyEl = document.getElementById("cartEmpty");
  const CartContent = document.getElementById("cartContent");
  const CartItems = document.getElementById("cartItems");
  if(!CartEmptyEl || !CartContent || !CartItems) return;

let cart_item = [];
if(cart_item){
  try {
    cart_item = JSON.parse(localStorage.getItem("ebookCart")) || [];
  } catch (e) {
    cart_item = [];
  }
}
if (cart_item.length == 0){
  CartEmptyEl.hidden = false;
  CartContent.hidden = true;
  return;
}
CartEmptyEl.hidden = true;
CartContent.hidden = false;

let totalQty = 0;
let totalMoney = 0;
CartItems.innerHTML = "";

cart_item.forEach((item, index) => {
  const tenSach = item.name;
  const anhSach = item.image;
  const GiaSach = Number(item.priceNumber ?? 0);
  const Soluong = Number(item.quantity ?? 0);
  const ThanhTien = GiaSach * Soluong;

  totalQty += Soluong;
  totalMoney += ThanhTien;
  const row = document.createElement("tr");
  row.innerHTML = `
      <td>
        <div class="d-flex align-items-center gap-3">
            <img src="${anhSach}" alt="${anhSach}" style="width: 55px; height: 75px; object-fit:over; border-radius: 6px;">
            <div>
                <strong class="d-block">${tenSach}</strong>
            </div>
        </div>
        </td>
        <th>${GiaSach.toLocaleString("vi-VN")} Đ</></th>
        <th class="fw-bold px-1">${Soluong}</span></th>
        <th><strong>${ThanhTien.toLocaleString("vi-VN")} Đ</strong></th>
        <th class="text-end">
        <span>
          <button type="button" class="btn btn-sm btn-outline-danger remove-item" data-index="${index}" title="Xóa Sản Phẩm">
            <i class="fa-solid fa-trash me-1"></i>Xóa
          </button>
        </span>
        </th>
    </td>
  `;
  CartItems.appendChild(row);
});
  const freeShipCart = totalMoney > 500000 ? 0: 20000;
  const checkOut = totalMoney + freeShipCart;

  const CartCount = document.getElementById("cartItemCount");
  const summaryCount = document.getElementById("summaryCount");
  const subtotal = document.getElementById("subtotal");
  const shippingCart =  document.getElementById("shippingcart");
  const grandTotal = document.getElementById("grandTotal");

  if(CartCount) CartCount.textContent = `${totalQty} sản phẩm`;
  if(summaryCount) summaryCount.textContent = totalQty;
  if(subtotal) subtotal.textContent = `${totalMoney.toLocaleString("vi-VN")} Đ`;
  if (shippingCart){
    shippingCart.textContent = freeShipCart === 0 ? "Miễn phí": `${freeShipCart.toLocaleString("vi-VN")} Đ`;
  }
  if(grandTotal) grandTotal.textContent = `${checkOut.toLocaleString("vi-VN")} Đ`;
}
document.addEventListener("click", function(e) {
  const deleteBtn = e.target.closest(".remove-item");
  const deleteAllBtn = e.target.closest ("#clearCartBtn");
  const checkoutPageBtn = e.target.closest("#checkoutBtn");
  
  if (!deleteBtn && !deleteAllBtn && !checkoutPageBtn) return;

  let list_cart = JSON.parse(localStorage.getItem("ebookCart")) || [];
  if (deleteBtn){
    const indx = Number(deleteBtn.dataset.index);
    const tenSP = list_cart[indx]?.name || "sản phẩm này";
    if (confirm(`Bạn chắc chắn muốn xóa sản phẩm "${tenSP}" này khởi giỏ hàng chứa!`)) {
        list_cart.splice(indx, 1);
        localStorage.setItem("ebookCart", JSON.stringify(list_cart));
        if (typeof cart_item !== "undefined") cart_item = list_cart;
        cartDetail();
        if (typeof renderCart === "function") renderCart();
        if (typeof updateCartCount === "function") updateCartCount();
    }
    return;
  }
  if (deleteAllBtn){
    if(list_cart.length === 0) return;
    if(confirm(`Bạn có chắc chắn muốn xóa toàn bộ sản phẩm trong giỏ hàng?`)){
      localStorage.setItem("ebookCart", JSON.stringify([]));
      if (typeof cart_item !== "undefined") cart_item = list_cart;
      cartDetail();
      if (typeof renderCart === "function") renderCart();
      if (typeof updateCartCount === "function") updateCartCount();
    }
    return;
  }

  if (checkoutPageBtn){
    const user = getUser();
    if (!user){
      alert("Ban chua co tai khoan, vui long dang nhap de thanh toan")
      window.location.href = "login.html";
      return;
    }
    if (list_cart.length === 0){
      alert("Giỏ hàng của bạn đang trống!");
      return;
    }
    const TamTinh = list_cart.reduce(
      (sum, item) => sum + Number(item.priceNumber ?? 0) * Number(item.quantity ?? 1),0
    );
    const phiShip = TamTinh > 500000 ? 0: 20000;
    const TongCong = TamTinh + phiShip;

    const HoaDonMoi = {
      orderId: "HD" + Date.now(),
      customerEmail: user.email,
      customerName: user.name,
      orderDate: new Date().toLocaleString("vi-VN", {timeZone: "Asia/Ho_Chi_Minh"}),
      items: list_cart,
      subtotal: TamTinh,
      shippingfree: phiShip,
      total: TongCong,
      status: "Đặt hàng thành công"
    };
    let lichsuMuaHang = JSON.parse(localStorage.getItem("ebookOrder"));
    if (!Array.isArray(lichsuMuaHang)) lichsuMuaHang = [];
    lichsuMuaHang.unshift(HoaDonMoi);
    localStorage.setItem("ebookOrder", JSON.stringify(lichsuMuaHang));

    localStorage.setItem("ebookCart", JSON.stringify([]));
    cartDetail();
    if(typeof renderCart === "function") renderCart();

    alert(`Đặt hàng thành công! Mã đơn hàng của bạn là ${HoaDonMoi.orderId}. Đơn hàng của bạn đã được lưu vào trong lịch sử mua hàng`)
  }
});
cartDetail();
// tuong tac luot xem và danh gia sao
setInterval(() => {
  document.querySelectorAll(".views-number").forEach((el) => {
    const current = Number(el.textContent) || 0;
    const change = Math.floor(Math.random() * 5) - 2;
    el.textContent = Math.max(5, current + change);
  });
}, 4000);
// xu li trang cua hang
document.addEventListener('DOMContentLoaded', () => {
    const categoryList = document.getElementById('categoryList');
    const productGrid = document.getElementById('productGrid');
    const sectionTitle = document.querySelector('.section-title');

    if (!categoryList || !productGrid) return;

    const categoryButtons = categoryList.querySelectorAll('.sidebar-item[data-category]');

    function getProducts() {
        return productGrid.querySelectorAll('.product-item');
    }

    function filterProducts(selectedCategory) {
        const target = (selectedCategory || 'all').trim().toLowerCase();

        getProducts().forEach((item) => {
            const rawCats = (item.getAttribute('data-category') || '').toLowerCase();
            const categories = rawCats
                .split(',')
                .map((cat) => cat.trim())
                .filter(Boolean);

            const isMatched = target === 'all' || categories.includes(target);
            item.classList.toggle('d-none', !isMatched);
            item.style.display = isMatched ? '' : 'none';
        });
    }

    function updateSectionTitle(button, selectedCategory) {
        if (!sectionTitle) return;

        if (selectedCategory === 'all') {
            sectionTitle.textContent = 'Tất cả sản phẩm nổi bật';
            return;
        }

        const labelEl = button.querySelector('span:first-child');
        if (labelEl) {
            sectionTitle.textContent = labelEl.textContent.replace(/^•\s*/, '').trim();
        }
    }

    categoryButtons.forEach((button) => {
        button.addEventListener('click', (e) => {
            e.preventDefault();

            const selectedCategory = (button.getAttribute('data-category') || 'all')
                .trim()
                .toLowerCase();

            categoryButtons.forEach((btn) => btn.classList.remove('active'));
            button.classList.add('active');

            updateSectionTitle(button, selectedCategory);
            filterProducts(selectedCategory);
        });
    });
});
document.addEventListener('click', function (e) {
    const btn = e.target.closest('.sidebar-item');
    if (!btn) return;

    e.preventDefault();

    document.querySelectorAll('.sidebar-item').forEach(function (item) {
        item.classList.remove('active');
    });
    btn.classList.add('active');

    const cat = (btn.getAttribute('data-category') || '').trim().toLowerCase();
    const title = document.querySelector('.section-title');
    const label = btn.querySelector('span');

    if (title && label) {
        title.textContent = cat === 'all' || !cat
            ? 'Tất cả sản phẩm nổi bật'
            : label.textContent.replace(/^•\s*/, '').trim();
    }

    document.querySelectorAll('#productGrid .product-item').forEach(function (prod) {
        const prodCat = (prod.getAttribute('data-category') || '').trim().toLowerCase();
        const show = !cat || cat === 'all' || prodCat === cat;
        prod.style.display = show ? '' : 'none';
    });
});
// xu li trang chi tiet
const BOOKS_DATA = {
    "bong-toi-lua-doi": {
        code: "BK-001",
        title: "Bóng tối lừa dối",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Văn Học",
        image: "image/product/bongtoiluadoi.jpg",
        shortDesc: "Câu chuyện nhiều lớp lang xoay quanh những lựa chọn, sự thật bị che giấu và ranh giới mong manh giữa niềm tin với hoài nghi.",
        fullDesc: "Tác phẩm dẫn dắt người đọc qua các nút thắt tâm lý chặt chẽ, khắc họa chiều sâu nhân vật và những biến cố khó lường."
    },
    "dong-thoi-gian": {
        code: "BK-002",
        title: "Dòng thời gian",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Trẻ",
        image: "image/product/dongthoigian.jpg",
        shortDesc: "Hành trình chiêm nghiệm về ký ức, tuổi trẻ và những khoảnh khắc trôi qua không thể quay lại.",
        fullDesc: "Một cuốn sách giàu cảm xúc về nhịp chảy của thời gian, những kỷ niệm còn đọng lại và cách con người trưởng thành sau mỗi chặng đường."
    },
    "hanh-trinh-xanh": {
        code: "BK-003",
        title: "Hành trình xanh",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/hanhtrinhxanh.png",
        shortDesc: "Gợi mở thói quen sống bền vững, cân bằng nhịp sống hiện đại và trân trọng thiên nhiên xung quanh.",
        fullDesc: "Đưa ra các gợi ý thực tế để điều chỉnh lối sống, giữ tinh thần tích cực và tạo dựng những thói quen tốt mỗi ngày."
    },
    "nghe-thuat-tinh-te": {
        code: "BK-004",
        title: "Nghệ thuật tinh tế",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Mark Manson",
        publisher: "NXB Lao Động",
        image: "image/product/nghethuattinhte.jpg",
        shortDesc: "Góc nhìn thẳng thắn về cách chọn ưu tiên, giữ sự điềm tĩnh và ứng xử khéo léo trong cuộc sống.",
        fullDesc: "Giúp người đọc nhận diện điều gì thực sự quan trọng để tập trung năng lượng vào mục tiêu cốt lõi thay vì chạy theo áp lực bên ngoài."
    },
    "nguoi-giu-ngon-lua": {
        code: "BK-005",
        title: "Người giữ ngọn lửa",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Văn Học",
        image: "image/product/nguoigiungonlua.jpg",
        shortDesc: "Câu chuyện về sự bền bỉ, khát vọng và những giá trị được gìn giữ qua năm tháng.",
        fullDesc: "Khắc họa hình ảnh những con người âm thầm giữ gìn niềm tin và đam mê giữa nhiều thử thách."
    },
    "nhin-vao-sao-hoa": {
        code: "BK-006",
        title: "Nhìn vào sao hỏa",
        category: "Sách tham khảo",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Thế Giới",
        image: "image/product/nhinvaosaohoa.jpg",
        shortDesc: "Khám phá tri thức khoa học, không gian và tư duy mở rộng tầm nhìn về tương lai.",
        fullDesc: "Trình bày dễ tiếp cận các kiến thức khoa học - khám phá giúp khơi gợi trí tò mò và tư duy phản biện."
    },
    "robot-va-con-nguoi": {
        code: "BK-007",
        title: "Robot và con người",
        category: "Sách tham khảo",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Dân Trí",
        image: "image/product/robotvaconnguoi.jpg",
        shortDesc: "Góc nhìn về công nghệ, tự động hóa và cách con người thích nghi trong kỷ nguyên số.",
        fullDesc: "Phân tích mối liên hệ giữa công nghệ mới với lao động, sáng tạo và giá trị riêng biệt của con người."
    },
    "soi-chi-van-menh": {
        code: "BK-008",
        title: "Sợi chỉ vận mệnh",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/sochivanmenh.jpg",
        shortDesc: "Những cuộc gặp gỡ tưởng chừng tình cờ nhưng gắn kết chặt chẽ số phận các nhân vật.",
        fullDesc: "Một tác phẩm giàu chất tự sự, đan xen nhiều mối duyên nợ và lựa chọn định hình cuộc đời mỗi người."
    },
    "nghe-thuat-noi-truoc-cong-chung": {
        code: "BK-009",
        title: "Nghệ thuật nói trước công chúng",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Dale Carnegie",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/dale1.jpg",
        shortDesc: "Hướng dẫn rèn luyện sự tự tin, bố cục bài nói và khả năng kết nối người nghe hiệu quả.",
        fullDesc: "Cung cấp nguyên tắc thực hành giúp trình bày mạch lạc, thuyết phục và làm chủ tâm lý khi đứng trước đám đông."
    },
    "thuat-hung-bien": {
        code: "BK-010",
        title: "Thuật hùng biện",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Dale Carnegie",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/dale3.jpg",
        shortDesc: "Tập trung vào kỹ năng lập luận, diễn đạt sắc bén và sức ảnh hưởng của ngôn từ.",
        fullDesc: "Giúp người đọc cải thiện khả năng tranh luận xây dựng, truyền cảm hứng và phản xạ ngôn ngữ linh hoạt."
    },
    "dac-nhan-tam": {
        code: "BK-011",
        title: "Đắc nhân tâm",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Dale Carnegie",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/dale4.jpg",
        shortDesc: "Những nguyên tắc nền tảng về thấu hiểu, tôn trọng và xây dựng mối quan hệ bền vững.",
        fullDesc: "Cuốn sách kinh điển về giao tiếp và nghệ thuật đối nhân xử thế trong công việc lẫn đời sống."
    },
    "triet-hoc-mac-lenin": {
        code: "BK-012",
        title: "Triết học Mác - Lênin",
        category: "Giáo trình đại học - Cao đẳng",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Chính Trị Quốc Gia",
        image: "image/product/giaotrinh1.jpg",
        shortDesc: "Hệ thống khái niệm, quy luật và phương pháp luận cơ bản của chủ nghĩa duy vật biện chứng và lịch sử.",
        fullDesc: "Giáo trình nền tảng hỗ trợ sinh viên nắm vững tư duy hệ thống và vận dụng phương pháp luận vào học tập, nghiên cứu."
    },
    "chu-nghia-xa-hoi-khoa-hoc": {
        code: "BK-013",
        title: "Chủ nghĩa xã hội",
        category: "Giáo trình đại học - Cao đẳng",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Chính Trị Quốc Gia",
        image: "image/product/giaotrinh2.jpg",
        shortDesc: "Trình bày các nội dung cốt lõi về quá trình hình thành, phát triển và đặc trưng của chủ nghĩa xã hội.",
        fullDesc: "Tài liệu học tập cô đọng, giúp hệ thống hóa kiến thức trọng tâm phục vụ môn học đại học."
    },
    "tin-hoc-co-so": {
        code: "BK-014",
        title: "Tin học cơ sở",
        category: "Giáo trình đại học - Cao đẳng",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Thông Tin và Truyền Thông",
        image: "image/product/giaotrinh3.jpg",
        shortDesc: "Kiến thức nhập môn về máy tính, biểu diễn dữ liệu, thuật toán và tư duy lập trình cơ bản.",
        fullDesc: "Phù hợp cho người bắt đầu làm quen với khoa học máy tính và kỹ năng tin học nền tảng."
    },
    "kinh-te-chinh-tri": {
        code: "BK-015",
        title: "Kinh tế chính trị",
        category: "Giáo trình đại học - Cao đẳng",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Chính Trị Quốc Gia",
        image: "image/product/giaotrinh4.jpg",
        shortDesc: "Nghiên cứu quy luật kinh tế của sản xuất, trao đổi và phân phối trong nền kinh tế thị trường.",
        fullDesc: "Cung cấp nền tảng lý luận kinh tế để phân tích các vận động kinh tế và chính sách phát triển."
    },
    "co-so-du-lieu": {
        code: "BK-016",
        title: "Cơ sở dữ liệu",
        category: "Giáo trình đại học - Cao đẳng",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Khoa Học và Kỹ Thuật",
        image: "image/product/giaotrinh5.jpg",
        shortDesc: "Nguyên lý thiết kế mô hình dữ liệu, chuẩn hóa lược đồ, truy vấn SQL và quản trị cơ sở dữ liệu.",
        fullDesc: "Giáo trình trọng tâm cho sinh viên CNTT khi xây dựng hệ thống lưu trữ và khai thác dữ liệu."
    },
    "bien-nien-ky-chim-van-day-cot": {
        code: "BK-017",
        title: "Biên niên ký chim vặn dây cót",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Haruki Murakami",
        publisher: "NXB Văn Học",
        image: "image/product/ruki1.jpg",
        shortDesc: "Hành trình tìm kiếm người vợ mất tích qua những tầng ký ức, chiếc giếng cạn và ẩn dụ siêu thực.",
        fullDesc: "Tác phẩm tiêu biểu mang đậm dấu ấn tự sự, suy tưởng và chất kỳ ảo đặc trưng của Haruki Murakami."
    },
    "kafka-ben-bo-bien": {
        code: "BK-018",
        title: "Kafka trên bờ biển",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Haruki Murakami",
        publisher: "NXB Văn Học",
        image: "image/product/ruki2.jpg",
        shortDesc: "Hai tuyến truyện song hành về cậu thiếu niên bỏ nhà ra đi và ông lão có khả năng trò chuyện với mèo.",
        fullDesc: "Câu chuyện giàu chất thơ và ẩn dụ về định mệnh, sự cô độc và hành trình tự nhận thức bản thân."
    },
    "thanh-gia-rong": {
        code: "BK-019",
        title: "Thánh giá rồng",
        category: "Sách trinh thám - Kinh dị",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Keigo Higashino",
        publisher: "NXB Phụ Nữ Việt Nam",
        image: "image/product/keigo1.jpg",
        shortDesc: "Vụ án mạng đặt ra những câu hỏi nhức nhối về công lý, pháp luật và nỗi đau của người ở lại.",
        fullDesc: "Tiểu thuyết trinh thám - tâm lý xã hội giàu sức nặng của Keigo Higashino với diễn biến dồn dập."
    },
    "ac-y": {
        code: "BK-020",
        title: "Ác ý",
        category: "Sách trinh thám - Kinh dị",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Keigo Higashino",
        publisher: "NXB Phụ Nữ Việt Nam",
        image: "image/product/keigo2.jpg",
        shortDesc: "Một vụ án tưởng chừng có động cơ rõ ràng nhưng ẩn chứa lớp ác ý khó lường phía sau.",
        fullDesc: "Khai thác sâu tâm lý con người qua các lời khai đan xen, khiến người đọc liên tục đảo chiều phán đoán."
    },
    "bach-da-hanh": {
        code: "BK-021",
        title: "Bạch dạ hành",
        category: "Sách trinh thám - Kinh dị",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Keigo Higashino",
        publisher: "NXB Phụ Nữ Việt Nam",
        image: "image/product/keigo3.jpg",
        shortDesc: "Hành trình kéo dài gần hai thập kỷ gắn với một bí mật đen tối và hai số phận quấn chặt lấy nhau.",
        fullDesc: "Tác phẩm trinh thám tâm lý đồ sộ, khắc họa sự hy sinh, toan tính và bóng tối nội tâm đầy ám ảnh."
    },
    "dieu-ky-dieu-cua-tiem-tap-hoa-nomiya": {
        code: "BK-022",
        title: "Điều kỳ diệu của tiệm tạp hóa",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Keigo Higashino",
        publisher: "NXB Phụ Nữ Việt Nam",
        image: "image/product/keigo4.jpg",
        shortDesc: "Những lá thư tư vấn vượt thời gian nối kết các cuộc đời tưởng chừng không liên quan.",
        fullDesc: "Một tác phẩm ấm áp, nhân văn, cho thấy những lựa chọn nhỏ bé có thể làm thay đổi cả một cuộc đời."
    },
    "ma-nu": {
        code: "BK-023",
        title: "Ma nữ",
        category: "Sách trinh thám - Kinh dị",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Keigo Higashino",
        publisher: "NXB Phụ Nữ Việt Nam",
        image: "image/product/keigo5.jpg",
        shortDesc: "Bí ẩn xoay quanh một gia đình, quá khứ bị che giấu và những nghi ngờ len lỏi trong từng chi tiết.",
        fullDesc: "Dẫn dắt người đọc qua các tình tiết căng thẳng, đặt ra nhiều suy ngẫm về niềm tin và sự thật."
    },
    "gen": {
        code: "BK-024",
        title: "GEN",
        category: "Sách khoa học - Công nghệ",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Khoa Học và Kỹ Thuật",
        image: "image/product/kh1.jpg",
        shortDesc: "Khám phá thế giới di truyền học, DNA và cách thông tin di truyền định hình sự sống.",
        fullDesc: "Giải thích các khái niệm sinh học - di truyền rõ ràng, dễ hiểu cho người yêu thích khoa học."
    },
    "lich-su-thoi-gian": {
        code: "BK-025",
        title: "Lịch sử thời gian",
        category: "Sách khoa học - Công nghệ",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Stephen Hawking",
        publisher: "NXB Thế Giới",
        image: "image/product/kh2.jpg",
        shortDesc: "Hành trình tìm hiểu nguồn gốc vũ trụ, hố đen, không - thời gian và các định luật vật lý.",
        fullDesc: "Tác phẩm khoa học phổ thông nổi tiếng giúp tiếp cận các vấn đề vũ trụ học theo cách gần gũi."
    },
    "homo-deus": {
        code: "BK-026",
        title: "Homo Deus",
        category: "Sách khoa học - Công nghệ",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Yuval Noah Harari",
        publisher: "NXB Thế Giới",
        image: "image/product/kh3.jpg",
        shortDesc: "Nhìn về tương lai nhân loại trước bước tiến của công nghệ sinh học, trí tuệ nhân tạo và dữ liệu.",
        fullDesc: "Đặt ra những câu hỏi lớn về khát vọng, quyền lực và hướng đi mới của con người trong thế kỷ 21."
    },
    "vu-tru-trong-vo-hat-de": {
        code: "BK-027",
        title: "Vũ trụ trong vỏ hạt dẻ",
        category: "Sách khoa học - Công nghệ",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Stephen Hawking",
        publisher: "NXB Trẻ",
        image: "image/product/kh4.jpg",
        shortDesc: "Tiếp nối các khám phá về vật lý lý thuyết, siêu dây, màng vũ trụ và bản chất thực tại.",
        fullDesc: "Minh họa sinh động các lý thuyết vật lý hiện đại giúp mở rộng góc nhìn về vũ trụ bao la."
    },
    "suy-nghi-cua-con-nguoi": {
        code: "BK-028",
        title: "Suy nghĩ của con người",
        category: "Sách khoa học - Công nghệ",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Khoa Học Xã Hội",
        image: "image/product/kh5.jpg",
        shortDesc: "Tìm hiểu cách con người hình thành ý tưởng, đặt câu hỏi và phát triển tư duy qua từng thời kỳ.",
        fullDesc: "Gợi mở cách quan sát quá trình tư duy và nâng cao khả năng nhận thức trong học tập, cuộc sống."
    },
    "nghi-giau-lam-giau": {
        code: "BK-029",
        title: "Nghĩ giàu làm giàu",
        category: "Sách kinh tế - Kinh doanh",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Napoleon Hill",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/kt1.jpg",
        shortDesc: "Những nguyên tắc về mục tiêu rõ ràng, kỷ luật hành động và tư duy kiên trì theo đuổi ước mơ.",
        fullDesc: "Tổng hợp các bài học về tinh thần khởi sự, lập kế hoạch và biến ý tưởng thành kết quả thực tế."
    },
    "nguoi-giau-nhat-thanh-babylon": {
        code: "BK-030",
        title: "Người giàu nhất",
        category: "Sách kinh tế - Kinh doanh",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "George S. Clason",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/kt2.jpg",
        shortDesc: "Các bài học tài chính cá nhân cổ điển kể qua những câu chuyện ngụ ngôn dễ nhớ ở Babylon xưa.",
        fullDesc: "Nhấn mạnh thói quen tiết kiệm, quản lý chi tiêu, kiểm soát rủi ro và đầu tư tích lũy lâu dài."
    },
    "khoi-nghiep-tinh-gon": {
        code: "BK-031",
        title: "Khởi nghiệp tinh gọn",
        category: "Sách kinh tế - Kinh doanh",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Eric Ries",
        publisher: "NXB Thế Giới",
        image: "image/product/kt3.jpg",
        shortDesc: "Phương pháp phát triển sản phẩm theo vòng lặp đo lường - học hỏi - điều chỉnh để giảm lãng phí.",
        fullDesc: "Hướng dẫn kiểm chứng giả thuyết thị trường nhanh chóng bằng phiên bản thử nghiệm và dữ liệu thực tế."
    },
    "day-con-lam-giau": {
        code: "BK-032",
        title: "Dạy con làm giàu",
        category: "Sách kinh tế - Kinh doanh",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Robert T. Kiyosaki",
        publisher: "NXB Trẻ",
        image: "image/product/kt4.jpg",
        shortDesc: "Phân biệt tư duy tài sản - tiêu sản và góc nhìn về giáo dục tài chính từ sớm.",
        fullDesc: "Giúp người đọc nhận diện cách dòng tiền vận hành và xây dựng nền tảng hiểu biết tài chính cá nhân."
    },
    "quoc-gia-khoi-nghiep": {
        code: "BK-033",
        title: "Quốc gia khởi nghiệp",
        category: "Sách kinh tế - Kinh doanh",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Dan Senor & Saul Singer",
        publisher: "NXB Thế Giới",
        image: "image/product/kt5.jpg",
        shortDesc: "Phân tích văn hóa đổi mới sáng tạo, tinh thần chấp nhận thử thách và hệ sinh thái khởi nghiệp.",
        fullDesc: "Mang đến góc nhìn thực tế về cách con người và tổ chức vượt qua khó khăn để tạo ra giá trị mới."
    },
    "chien-luoc-dai-duong-xanh": {
        code: "BK-034",
        title: "Chiến lược đại dương xanh",
        category: "Sách kinh tế - Kinh doanh",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "W. Chan Kim & Renée Mauborgne",
        publisher: "NXB Tri Thức",
        image: "image/product/kt7.jpg",
        shortDesc: "Cách tạo ra không gian thị trường mới thay vì lao vào cuộc cạnh tranh khốc liệt có sẵn.",
        fullDesc: "Cung cấp khung phân tích giúp doanh nghiệp đổi mới giá trị và mở ra cơ hội tăng trưởng khác biệt."
    },
    "tu-duy-nhanh-va-cham": {
        code: "BK-035",
        title: "Tư duy nhanh và chậm",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Daniel Kahneman",
        publisher: "NXB Thế Giới",
        image: "image/product/kn1.jpg",
        shortDesc: "Khám phá hai hệ thống tư duy của con người và những thiên kiến nhận thức ảnh hưởng tới quyết định.",
        fullDesc: "Giúp nhận diện các bẫy tâm lý thường gặp để đưa ra phán đoán tỉnh táo và chính xác hơn."
    },
    "kheo-an-noi-se-co-duoc-thien-ha": {
        code: "BK-036",
        title: "Khéo ăn nói",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Trác Nhã",
        publisher: "NXB Lao Động",
        image: "image/product/kn2.jpg",
        shortDesc: "Gợi ý cách lắng nghe, chọn từ ngữ và xử lý tình huống giao tiếp khéo léo trong cuộc sống.",
        fullDesc: "Tập hợp các mẹo diễn đạt giúp cuộc trò chuyện tự nhiên, tinh tế và dễ tạo thiện cảm hơn."
    },
    "bay-thoi-quen-hieu-qua": {
        code: "BK-037",
        title: "Bảy thói quen hiệu quả",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Stephen R. Covey",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/kn5.jpg",
        shortDesc: "Bộ nguyên tắc phát triển bản thân từ tính chủ động, quản trị ưu tiên đến hợp tác cùng thắng.",
        fullDesc: "Giúp định hình thói quen bền vững để làm việc hiệu quả và giữ cân bằng trong cuộc sống."
    },
    "thay-doi-nho-hieu-qua-lon": {
        code: "BK-038",
        title: "Thay đổi nhỏ hiệu quả lớn",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "James Clear",
        publisher: "NXB Dân Trí",
        image: "image/product/kn6.jpg",
        shortDesc: "Cách thiết kế môi trường và duy trì những cải tiến nhỏ 1% mỗi ngày để tạo kết quả dài lâu.",
        fullDesc: "Giải thích cơ chế hình thành thói quen và cách vượt qua quán tính trì hoãn một cách thực tế."
    },
    "di-tim-le-song": {
        code: "BK-039",
        title: "Đi tìm lẽ sống",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Viktor E. Frankl",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/kn7.jpg",
        shortDesc: "Chiêm nghiệm sâu sắc về ý nghĩa cuộc sống và bản lĩnh giữ vững niềm tin giữa nghịch cảnh.",
        fullDesc: "Một tác phẩm giàu sức lay động về cách con người tìm thấy mục đích sống ngay cả trong hoàn cảnh khắc nghiệt."
    },
    "suc-manh-cua-thoi-quen": {
        code: "BK-040",
        title: "Sức mạnh thói quen",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Charles Duhigg",
        publisher: "NXB Lao Động",
        image: "image/product/kn8.jpg",
        shortDesc: "Phân tích vòng lặp ám ảnh - thói quen - phần thưởng và cách thay đổi thói quen cá nhân lẫn tổ chức.",
        fullDesc: "Cung cấp góc nhìn khoa học và ví dụ thực tế về sức ảnh hưởng của thói quen lên hiệu suất sống."
    },
    "dai-viet-su-ky-toan-thu": {
        code: "BK-041",
        title: "Đại Việt sử ký toàn thư",
        category: "Sách lịch sử",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Ngô Sĩ Liên & các sử thần",
        publisher: "NXB Khoa Học Xã Hội",
        image: "image/product/keigo2.jpg",
        shortDesc: "Bộ quốc sử ghi chép tiến trình lịch sử dân tộc Việt Nam từ thời Hồng Bàng đến hậu Lê.",
        fullDesc: "Nguồn tư liệu lịch sử quan trọng giúp tìm hiểu biến cố triều đại, nhân vật và văn hóa Việt xưa."
    },
    "tu-ma-thien": {
        code: "BK-042",
        title: "Tư Mã Thiên",
        category: "Sách lịch sử",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Văn Học",
        image: "image/product/ls2.jpg",
        shortDesc: "Tìm hiểu cuộc đời, bút pháp sử học và giá trị tư liệu gắn với nhà sử học Tư Mã Thiên.",
        fullDesc: "Mang đến cái nhìn sâu hơn về nghệ thuật ghi chép lịch sử và chân dung nhân vật thời cổ đại."
    },
    "the-silk-roads": {
        code: "BK-043",
        title: "The Silk Roads",
        category: "Sách lịch sử",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Peter Frankopan",
        publisher: "NXB Thế Giới",
        image: "image/product/ls3.jpg",
        shortDesc: "Lịch sử thế giới nhìn từ những tuyến giao thương, văn hóa và quyền lực nối liền phương Đông - phương Tây.",
        fullDesc: "Mở rộng góc nhìn lịch sử toàn cầu qua sự dịch chuyển của hàng hóa, tư tưởng và các đế chế."
    },
    "viet-nam-su-luoc": {
        code: "BK-044",
        title: "Việt Nam sử lược",
        category: "Sách lịch sử",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Trần Trọng Kim",
        publisher: "NXB Văn Học",
        image: "image/product/ls4.jpg",
        shortDesc: "Tóm lược mạch lạc lịch sử Việt Nam từ khởi thủy đến đầu thế kỷ 20 bằng văn phong sáng sủa.",
        fullDesc: "Cuốn sử lược dễ đọc, giúp nắm bắt bức tranh tổng quát các giai đoạn lịch sử dân tộc."
    },
    "moi-thu-deu-toi-te": {
        code: "BK-045",
        title: "Mọi thứ đều tồi tệ",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Mark Manson",
        publisher: "NXB Lao Động",
        image: "image/product/mark1.jpg",
        shortDesc: "Góc nhìn thẳng thắn, hài hước về hy vọng, nỗi sợ và cách đối diện với sự bất định của hiện đại.",
        fullDesc: "Khuyến khích giữ sự tỉnh táo, thực tế và tìm điểm tựa giá trị giữa những biến động khó đoán."
    },
    "mo-hinh": {
        code: "BK-046",
        title: "Mô hình",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Mark Manson",
        publisher: "NXB Lao Động",
        image: "image/product/mark2.jpg",
        shortDesc: "Chia sẻ góc nhìn về sự tự tin, chân thật với chính mình và cách xây dựng kết nối lành mạnh.",
        fullDesc: "Nhấn mạnh giá trị của sự trung thực nội tâm và thái độ sống tích cực thay vì gồng mình."
    },
    "nghe-thuat-tinh-te-mark": {
        code: "BK-047",
        title: "Nghệ thuật tinh tế",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Mark Manson",
        publisher: "NXB Lao Động",
        image: "image/product/mark3.jpg",
        shortDesc: "Cách chọn lọc mối bận tâm và chấp nhận những thử thách xứng đáng để sống trọn vẹn hơn.",
        fullDesc: "Giúp người đọc bớt áp lực với những điều ngoài tầm kiểm soát và tập trung vào điều cốt lõi."
    },
    "lao-hac": {
        code: "BK-048",
        title: "Lão Hạc",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nam Cao",
        publisher: "NXB Văn Học",
        image: "image/product/namcao1.jpg",
        shortDesc: "Câu chuyện đầy xót xa về lòng tự trọng, tình yêu thương và bi kịch của người nông dân nghèo.",
        fullDesc: "Tác phẩm truyện ngắn giàu tính nhân bản của Nam Cao, khắc họa sâu sắc phẩm giá con người."
    },
    "tuyen-tap-nam-cao": {
        code: "BK-049",
        title: "Tuyển tập Nam Cao",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nam Cao",
        publisher: "NXB Văn Học",
        image: "image/product/namcao2.jpg",
        shortDesc: "Tuyển chọn các truyện ngắn đặc sắc phản ánh hiện thực xã hội và chiều sâu tâm lý nhân vật.",
        fullDesc: "Giúp người đọc cảm nhận trọn vẹn văn phong sắc sảo, giàu trăn trở của nhà văn Nam Cao."
    },
    "doi-thua": {
        code: "BK-050",
        title: "Đời thừa",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nam Cao",
        publisher: "NXB Văn Học",
        image: "image/product/namcao3.jpg",
        shortDesc: "Tiếng lòng day dứt của người trí thức nghèo trước gánh nặng mưu sinh và khát vọng viết văn.",
        fullDesc: "Khắc họa tinh tế sự giằng xé giữa lý tưởng nghệ thuật và thực tế đời sống thường nhật."
    },
    "chi-pheo": {
        code: "BK-051",
        title: "Chí Phèo",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nam Cao",
        publisher: "NXB Văn Học",
        image: "image/product/namcao4.jpg",
        shortDesc: "Bi kịch tha hóa và khát khao làm người lương thiện của Chí Phèo ở làng Vũ Đại xưa.",
        fullDesc: "Tác phẩm hiện thực xuất sắc của văn học Việt Nam với nhiều tầng ý nghĩa xã hội và nhân sinh."
    },
    "toi-thay-hoa-vang-tren-co-xanh": {
        code: "BK-052",
        title: "Tôi thấy hoa vàng trên cỏ xanh",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Trẻ",
        image: "image/product/na1.jpg",
        shortDesc: "Những rung động đầu đời, tình anh em và ký ức tuổi thơ trong trẻo nơi miền quê yên bình.",
        fullDesc: "Câu chuyện nhẹ nhàng, giàu cảm xúc giúp gợi nhớ những kỷ niệm đẹp khó phai của thời niên thiếu."
    },
    "toi-la-beto": {
        code: "BK-053",
        title: "Tôi là Bêtô",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Trẻ",
        image: "image/product/na2.jpg",
        shortDesc: "Thế giới con người được kể qua lăng kính dí dỏm, ấm áp của chú chó Bêtô thông minh.",
        fullDesc: "Mang đến tiếng cười nhẹ nhàng cùng những suy ngẫm sâu sắc về tình bạn và sự gắn bó."
    },
    "mat-biec": {
        code: "BK-054",
        title: "Mắt biếc",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Trẻ",
        image: "image/product/na3.jpg",
        shortDesc: "Mối tình đơn phương sâu nặng và nhiều nuối tiếc của Ngạn dành cho Hà Lan từ thuở thiếu thời.",
        fullDesc: "Tác phẩm trữ tình giàu chất thơ về những đổi thay của thời gian và cảm xúc yêu thương."
    },
    "cho-toi-mot-ve-di-ve-tuoi-tho": {
        code: "BK-055",
        title: "Cho tôi xin một vé đi tuổi thơ",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Trẻ",
        image: "image/product/na4.jpg",
        shortDesc: "Nhìn lại tuổi thơ qua góc nhìn vừa ngây thơ vừa hóm hỉnh khi người lớn muốn tìm lại cảm giác xưa.",
        fullDesc: "Giúp người đọc mỉm cười trước những trò nghịch ngợm và trân trọng khoảng thời gian vô tư nhất."
    },
    "kinh-van-hoa": {
        code: "BK-056",
        title: "Kính vạn hoa",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Kim Đồng",
        image: "image/product/na5.jpg",
        shortDesc: "Bộ ba Quý Rôm, Tiểu Long và Hạnh với những cuộc phiêu lưu học trò vui nhộn, đậm tình bạn.",
        fullDesc: "Mang lại bầu không khí tuổi học trò sôi nổi, hóm hỉnh và giàu tính gắn kết."
    },
    "con-cho-mang-gio-hoa-hong": {
        code: "BK-057",
        title: "Con chó nhỏ mang giỏ hoa hồng",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Trẻ",
        image: "image/product/na7.jpg",
        shortDesc: "Những câu chuyện đáng yêu xoay quanh đàn thú cưng và nhịp sống dịu dàng của gia đình.",
        fullDesc: "Tác phẩm mang màu sắc tươi sáng, ấm áp, phù hợp để thư giãn và tìm lại sự bình yên."
    },
    "co-gai-den-tu-hom-qua": {
        code: "BK-058",
        title: "Cô gái đến từ hôm qua",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Trẻ",
        image: "image/product/na6.jpg",
        shortDesc: "Câu chuyện duyên dáng về những kỷ niệm thuở nhỏ bất ngờ nối lại giữa đời sống học trò.",
        fullDesc: "Khắc họa sự ngây thơ, đáng yêu của tuổi mới lớn với nhiều chi tiết gần gũi, thân thương."
    },
    "ban-co-nam-cho-ngoi": {
        code: "BK-059",
        title: "Bàn có năm chỗ ngồi",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Trẻ",
        image: "image/product/na8.jpg",
        shortDesc: "Những niềm vui, sự giận hờn và tình bạn đẹp gắn liền với chiếc bàn học năm người.",
        fullDesc: "Ghi lại những sắc thái cảm xúc chân thực của thời học sinh đầy kỷ niệm."
    },
    "tu-duy-tre-nho": {
        code: "BK-060",
        title: "Tư duy trẻ nhỏ",
        category: "Sách nuôi dạy con",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Phụ Nữ Việt Nam",
        image: "image/product/daycon2.jpg",
        shortDesc: "Giúp cha mẹ hiểu cách trẻ quan sát, học hỏi và phát triển nhận thức theo từng giai đoạn.",
        fullDesc: "Gợi ý phương pháp đồng hành, lắng nghe và khuyến khích sự tò mò lành mạnh ở trẻ."
    },
    "nuoi-con": {
        code: "BK-061",
        title: "Nuôi con",
        category: "Sách nuôi dạy con",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Phụ Nữ Việt Nam",
        image: "image/product/daycon3.jpg",
        shortDesc: "Cẩm nang thực tế hỗ trợ phụ huynh xây dựng thói quen sinh hoạt và cảm xúc an toàn cho con.",
        fullDesc: "Tập trung vào sự kiên nhẫn, thấu hiểu và tạo nền tảng vững vàng cho sự phát triển của trẻ."
    },
    "tu-tot-den-vi-dai": {
        code: "BK-062",
        title: "Từ tốt đến vĩ đại",
        category: "Sách kinh tế - Kinh doanh",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Jim Collins",
        publisher: "NXB Dân Trí",
        image: "image/product/dantri5.jpg",
        shortDesc: "Nghiên cứu lý do một số tổ chức bứt phá bền vững từ mức tốt lên tầm vĩ đại.",
        fullDesc: "Nhấn mạnh kỷ luật con người, kỷ luật tư duy và hành động nhất quán dài hạn."
    },
    "hoang-tu-be": {
        code: "BK-063",
        title: "Hoàng tử bé",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Antoine de Saint-Exupéry",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/nhavan1.jpg",
        shortDesc: "Chuyến du hành qua các tiểu hành tinh mang theo những triết lý dịu dàng về tình yêu và trách nhiệm.",
        fullDesc: "Cuốn sách nhỏ nhưng giàu tầng ý nghĩa, nhắc người lớn nhìn cuộc sống bằng trái tim tinh khôi."
    },
    "tuoi-tre-dang-gia-bao-nhieu": {
        code: "BK-064",
        title: "Tuổi trẻ đáng giá bao nhiêu",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Rosie Nguyễn",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/nhavan2.jpg",
        shortDesc: "Những chia sẻ gần gũi về việc tự học, trải nghiệm, đọc sách và định hướng bản thân khi còn trẻ.",
        fullDesc: "Truyền cảm hứng chủ động trau dồi kiến thức và tận dụng quãng thời gian thanh xuân ý nghĩa."
    },
    "nhat-ky-dang-thuy-tram": {
        code: "BK-065",
        title: "Nhật ký Đặng Thùy Trâm",
        category: "Sách tiểu sử - Hồi ký",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đặng Thùy Trâm",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/nhavan3.jpg",
        shortDesc: "Những dòng nhật ký chân thực, giàu lý tưởng và cảm xúc của nữ bác sĩ trẻ trong thời chiến.",
        fullDesc: "Khắc họa tâm hồn nhạy cảm, tinh thần trách nhiệm và lòng yêu thương con người sâu sắc."
    },
    "nha-gia-kim": {
        code: "BK-066",
        title: "Nhà giả kim",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Paulo Coelho",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/nhavan4.jpg",
        shortDesc: "Hành trình theo đuổi vận mệnh và lắng nghe tiếng gọi của trái tim qua sa mạc bao la.",
        fullDesc: "Câu chuyện ngụ ngôn truyền cảm hứng về niềm tin, sự kiên trì và ý nghĩa của hành trình khám phá."
    },
    "doi-thay-doi-khi-ta-thay-doi": {
        code: "BK-067",
        title: "Đời thay đổi khi ta thay đổi",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Andrew Matthews",
        publisher: "NXB Hồng Đức",
        image: "image/product/hd1.jpg",
        shortDesc: "Những bài học ngắn gọn, dí dỏm về cách đổi góc nhìn để chuyển hóa thái độ sống.",
        fullDesc: "Giúp nhận ra rằng cách phản ứng trước hoàn cảnh chính là chìa khóa tạo nên sự thay đổi."
    },
    "suc-manh-tiem-thuc": {
        code: "BK-068",
        title: "Sức mạnh tiềm thức",
        category: "Sách tâm lý - Giới tính",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Joseph Murphy",
        publisher: "NXB Hồng Đức",
        image: "image/product/hd2.jpg",
        shortDesc: "Tìm hiểu cách niềm tin và suy nghĩ lặp lại tác động đến tâm lý, sự tự tin và thói quen.",
        fullDesc: "Gợi ý phương pháp rèn luyện nội tâm tích cực để duy trì sự tập trung và tinh thần lạc quan."
    },
    "tam-ly-dam-dong": {
        code: "BK-069",
        title: "Tâm lý đám đông",
        category: "Sách tâm lý - Giới tính",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Gustave Le Bon",
        publisher: "NXB Hồng Đức",
        image: "image/product/hd3.jpg",
        shortDesc: "Phân tích cách cảm xúc, sự lây lan tâm lý và niềm tin tập thể chi phối hành vi số đông.",
        fullDesc: "Giúp nhận diện các quy luật tâm lý tập thể để giữ cái nhìn độc lập và khách quan hơn."
    },
    "bi-mat-tu-duy-ty-phu": {
        code: "BK-070",
        title: "Bí mật tư duy tỷ phú",
        category: "Sách kinh tế - Kinh doanh",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "T. Harv Eker",
        publisher: "NXB Hồng Đức",
        image: "image/product/hd4.jpg",
        shortDesc: "Đối chiếu các quan điểm về tiền bạc, trách nhiệm cá nhân và thói quen quản lý tài chính.",
        fullDesc: "Khuyến khích rà soát lại niềm tin tài chính cá nhân và xây dựng kỷ luật quản lý tiền bạc rõ ràng."
    },
    "viet-nam-su-luoc-xh": {
        code: "BK-071",
        title: "Việt Nam sử lược",
        category: "Sách lịch sử",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Trần Trọng Kim",
        publisher: "NXB Khoa Học Xã Hội",
        image: "image/product/xh1.jpg",
        shortDesc: "Bản trình bày có hệ thống các cột mốc lịch sử lớn của dân tộc qua từng thời kỳ.",
        fullDesc: "Tài liệu tham khảo hữu ích để tra cứu và ôn tập diễn trình lịch sử Việt Nam."
    },
    "di-san-phuong-dong": {
        code: "BK-072",
        title: "Di sản phương Đông",
        category: "Sách lịch sử",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Will Durant",
        publisher: "NXB Khoa Học Xã Hội",
        image: "image/product/xh2.jpg",
        shortDesc: "Khám phá nền tảng văn minh, nghệ thuật, triết học và đời sống các nền văn hóa phương Đông.",
        fullDesc: "Mở rộng hiểu biết về lịch sử văn minh nhân loại và những giá trị di sản lâu đời."
    },
    "co-so-van-hoa-viet-nam": {
        code: "BK-073",
        title: "Cơ sở văn hóa Việt Nam",
        category: "Sách lịch sử",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Trần Ngọc Thêm",
        publisher: "NXB Khoa Học Xã Hội",
        image: "image/product/xh4.jpg",
        shortDesc: "Phân tích hệ thống cấu trúc, đặc trưng và tiến trình phát triển của văn hóa Việt Nam.",
        fullDesc: "Tài liệu nền tảng giúp hiểu sâu hơn về bản sắc văn hóa dân tộc trong giao lưu và hội nhập."
    },
    "doraemon": {
        code: "BK-074",
        title: "Doraemon",
        category: "Truyện tranh - Manga - Comic",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Fujiko F. Fujio",
        publisher: "NXB Kim Đồng",
        image: "image/product/kd1.jpg",
        shortDesc: "Những câu chuyện vui nhộn, cảm động quanh chú mèo máy Doraemon và nhóm bạn Nobita.",
        fullDesc: "Manga thiếu nhi kinh điển mang lại tiếng cười, trí tưởng tượng phong phú và bài học nhẹ nhàng."
    },
    "dragon-ball": {
        code: "BK-075",
        title: "Dragon Ball",
        category: "Truyện tranh - Manga - Comic",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Akira Toriyama",
        publisher: "NXB Kim Đồng",
        image: "image/product/kd2.jpg",
        shortDesc: "Hành trình rèn luyện, vượt giới hạn và bảo vệ bạn bè của Son Goku cùng những người đồng hành.",
        fullDesc: "Bộ truyện tranh hành động - phiêu lưu nổi tiếng với tinh thần không bỏ cuộc và tình đồng đội."
    },
    "thanh-guom-diet-quy": {
        code: "BK-076",
        title: "Thanh gươm diệt quỷ",
        category: "Truyện tranh - Manga - Comic",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Koyoharu Gotouge",
        publisher: "NXB Kim Đồng",
        image: "image/product/kd3.jpg",
        shortDesc: "Câu chuyện về Tanjiro kiên cường tìm cách cứu em gái Nezuko giữa thế giới đầy hiểm nguy.",
        fullDesc: "Nổi bật với nhịp truyện kịch tính, tinh thần hy sinh và sự gắn kết gia đình sâu sắc."
    },
    "mindset": {
        code: "BK-077",
        title: "Mindset",
        category: "Sách tâm lý - Giới tính",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Carol S. Dweck",
        publisher: "NXB Lao Động",
        image: "image/product/ld1.jpg",
        shortDesc: "So sánh tư duy cố định và tư duy phát triển trong học tập, công việc và các mối quan hệ.",
        fullDesc: "Cho thấy cách niềm tin về khả năng bản thân tác động đến cách ta đón nhận thử thách và nỗ lực."
    },
    "ben-cua-so": {
        code: "BK-078",
        title: "Bên cửa sổ",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Lao Động",
        image: "image/product/ld5.jpg",
        shortDesc: "Những lát cắt nhẹ nhàng, sâu lắng về cuộc sống thường ngày và cảm xúc con người.",
        fullDesc: "Phù hợp cho những lúc cần khoảng lặng để đọc chậm và chiêm nghiệm."
    },
    "kheo-an-noi-pn": {
        code: "BK-079",
        title: "Khéo ăn nói",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Phụ Nữ Việt Nam",
        image: "image/product/pn2.jpg",
        shortDesc: "Rèn luyện sự tinh tế trong lời nói, cách đặt câu hỏi và giữ hòa khí trong giao tiếp.",
        fullDesc: "Giúp giao tiếp tự tin, rõ ràng và phù hợp hơn với từng hoàn cảnh thực tế."
    },
    "cam-nang-su-dung-mang": {
        code: "BK-080",
        title: "Cẩm nang sử dụng mạng",
        category: "Sách khoa học - Công nghệ",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Thông Tin và Truyền Thông",
        image: "image/product/tt1.jpg",
        shortDesc: "Hướng dẫn cơ bản về an toàn thông tin, bảo vệ tài khoản và ứng xử văn minh trên không gian mạng.",
        fullDesc: "Giúp người dùng nhận diện rủi ro trực tuyến phổ biến và chủ động bảo vệ dữ liệu cá nhân."
    },
    "iot": {
        code: "BK-081",
        title: "IoT",
        category: "Sách khoa học - Công nghệ",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Thông Tin và Truyền Thông",
        image: "image/product/tt3.jpg",
        shortDesc: "Giới thiệu nguyên lý kết nối thiết bị thông minh, cảm biến và ứng dụng Internet vạn vật.",
        fullDesc: "Cung cấp cái nhìn tổng quan về kiến trúc hệ thống IoT và các lĩnh vực ứng dụng thực tế."
    },
    "dan-ong-sao-hoa": {
        code: "BK-082",
        title: "Đàn ông sao Hỏa",
        category: "Sách tâm lý - Giới tính",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "John Gray",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/th7.jpg",
        shortDesc: "Khám phá sự khác biệt trong cách giao tiếp, chia sẻ cảm xúc và thấu hiểu lẫn nhau.",
        fullDesc: "Gợi ý cách lắng nghe và trò chuyện để giảm hiểu lầm trong các mối quan hệ."
    },
    "ngoi-khoc-tren-cay": {
        code: "BK-083",
        title: "Ngồi khóc trên cây",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Nguyễn Nhật Ánh",
        publisher: "NXB Trẻ",
        image: "image/product/tre1.jpg",
        shortDesc: "Câu chuyện cảm động về sự sẻ chia, niềm tin và những ký ức mùa hè đầy sâu lắng.",
        fullDesc: "Mang lại nhiều xúc cảm ấm áp về tình người và sự trưởng thành qua những thử thách."
    },
    "khon-kho": {
        code: "BK-084",
        title: "Khốn khổ",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Victor Hugo",
        publisher: "NXB Văn Học",
        image: "image/product/vh1.jpg",
        shortDesc: "Bức tranh xã hội rộng lớn và hành trình hướng thiện đầy nghị lực của Jean Valjean.",
        fullDesc: "Tác phẩm kinh điển giàu tính nhân văn về lòng trắc ẩn, sự chuộc lỗi và công lý."
    },
    "jane-eyre": {
        code: "BK-085",
        title: "Jane Eyre",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Charlotte Brontë",
        publisher: "NXB Văn Học",
        image: "image/product/vh2.jpg",
        shortDesc: "Hành trình khẳng định phẩm giá, sự độc lập và tình yêu chân thành của cô gia sư Jane Eyre.",
        fullDesc: "Tiểu thuyết cổ điển nổi bật với cá tính mạnh mẽ và chiều sâu nội tâm của nhân vật nữ chính."
    },
    "so-do": {
        code: "BK-086",
        title: "Số đỏ",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Vũ Trọng Phụng",
        publisher: "NXB Văn Học",
        image: "image/product/vh3.jpg",
        shortDesc: "Tiếng cười châm biếm sắc sảo phơi bày sự lố lăng, trưởng giả của một bộ phận xã hội xưa.",
        fullDesc: "Tác phẩm trào phúng đặc sắc của văn học Việt Nam với hệ thống nhân vật đậm nét."
    },
    "ngoai-tinh": {
        code: "BK-087",
        title: "Ngoại tình",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Paulo Coelho",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/paulo1.jpg",
        shortDesc: "Câu chuyện về sự nhàm chán thường nhật, khát khao tìm kiếm mới mẻ và những hệ lụy cảm xúc.",
        fullDesc: "Đặt ra góc nhìn về hôn nhân, sự tự vấn và giá trị của sự bình yên nội tâm."
    },
    "veronika-quyet-dinh-chet": {
        code: "BK-088",
        title: "Veronika",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Paulo Coelho",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/paulo5.jpg",
        shortDesc: "Những ngày tháng đặc biệt giúp nhân vật nhận ra vẻ đẹp của sự sống và bản ngã thật sự.",
        fullDesc: "Tác phẩm giàu chiêm nghiệm về sự khác biệt, tự do nội tâm và cách trân trọng từng khoảnh khắc."
    },
    "minh-noi-gi-ve-hanh-phuc": {
        code: "BK-089",
        title: "Mình nói gì về hạnh phúc",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Rosie Nguyễn",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/roise2.jpg",
        shortDesc: "Những suy ngẫm nhẹ nhàng về cách cảm nhận hạnh phúc từ những điều giản dị quanh mình.",
        fullDesc: "Gợi mở cách sống chậm lại, biết ơn và tự tạo sự an yên trong nhịp sống bận rộn."
    },
    "ta-ba-lo-tren-dat-a": {
        code: "BK-090",
        title: "Ta ba lô trên đất Á",
        category: "Sách kỹ năng - Sống đẹp",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Rosie Nguyễn",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/roise3.jpg",
        shortDesc: "Hành trình xê dịch, khám phá văn hóa các vùng đất châu Á và học hỏi qua trải nghiệm.",
        fullDesc: "Chia sẻ kinh nghiệm chuẩn bị, thích nghi và mở rộng tầm nhìn khi đi du lịch khám phá."
    },
    "huong-rung-ca-mau": {
        code: "BK-091",
        title: "Hương rừng Cà Mau",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Sơn Nam",
        publisher: "NXB Trẻ",
        image: "image/product/sn1.jpg",
        shortDesc: "Bức tranh thiên nhiên hoang dã và nghĩa tình hào sảng của người dân vùng đất phương Nam.",
        fullDesc: "Tập truyện đậm chất Nam Bộ, khắc họa vẻ đẹp mộc mạc và sức sống bền bỉ của con người."
    },
    "lich-su-khan-hoang-mien-nam": {
        code: "BK-092",
        title: "Lịch sử hoang miền Nam",
        category: "Sách lịch sử",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Sơn Nam",
        publisher: "NXB Trẻ",
        image: "image/product/sn2.jpg",
        shortDesc: "Tìm hiểu quá trình khai phá, định cư và hình thành nếp sống của vùng đất phương Nam.",
        fullDesc: "Nguồn tư liệu văn hóa - lịch sử giàu giá trị giúp hiểu rõ hơn cội nguồn vùng đất Nam Bộ."
    },
    "bien-co-mien-tay": {
        code: "BK-093",
        title: "Biển cỏ miền Tây",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Sơn Nam",
        publisher: "NXB Trẻ",
        image: "image/product/sn6.jpg",
        shortDesc: "Những câu chuyện gắn với đồng bãi, sông nước và nét tính cách phóng khoáng miền Tây.",
        fullDesc: "Gợi mở không gian văn hóa đặc trưng và những kỷ niệm giàu bản sắc địa phương."
    },
    "attached": {
        code: "BK-094",
        title: "Attached",
        category: "Sách tâm lý - Giới tính",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Amir Levine & Rachel Heller",
        publisher: "NXB Lao Động",
        image: "image/product/tl5.jpg",
        shortDesc: "Khám phá các kiểu gắn bó trong tình cảm để hiểu nhu cầu cảm xúc của bản thân và đối phương.",
        fullDesc: "Giúp nhận diện cách phản ứng trong mối quan hệ và xây dựng sự gắn kết lành mạnh hơn."
    },
    "khoa-hoc": {
        code: "BK-095",
        title: "Khoa học",
        category: "Sách khoa học - Công nghệ",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Thế Giới",
        image: "image/product/tk4.jpg",
        shortDesc: "Tổng hợp những cột mốc, hiện tượng và nguyên lý khoa học thú vị quanh đời sống.",
        fullDesc: "Trình bày trực quan, dễ đọc cho người muốn mở rộng hiểu biết khoa học cơ bản."
    },
    "bach-khoa-tri-thuc": {
        code: "BK-096",
        title: "Bách khoa tri thức",
        category: "Sách tham khảo",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Thế Giới",
        image: "image/product/tk7.jpg",
        shortDesc: "Nguồn tham khảo đa lĩnh vực giúp tra cứu nhanh kiến thức tự nhiên, xã hội và đời sống.",
        fullDesc: "Hỗ trợ học tập, mở rộng vốn từ và giải đáp nhiều câu hỏi thường gặp trong cuộc sống."
    },
    "khu-vuon-bi-mat": {
        code: "BK-097",
        title: "Khu vườn bí mật",
        category: "Sách thiếu nhi",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Frances Hodgson Burnett",
        publisher: "NXB Kim Đồng",
        image: "image/product/tn4.jpg",
        shortDesc: "Hành trình khám phá khu vườn bị lãng quên và sự đổi thay tích cực của những đứa trẻ.",
        fullDesc: "Câu chuyện giàu sức sống về tình bạn, sự kiên nhẫn và sức mạnh chữa lành của thiên nhiên."
    },
    "charlotte": {
        code: "BK-098",
        title: "Charlotte",
        category: "Sách thiếu nhi",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "E. B. White",
        publisher: "NXB Kim Đồng",
        image: "image/product/tn5.jpg",
        shortDesc: "Tình bạn đặc biệt, ấm áp và giàu đức hy sinh giữa chú lợn Wilbur và cô nhện Charlotte.",
        fullDesc: "Tác phẩm thiếu nhi kinh điển mang đến bài học sâu sắc về lòng tốt và sự sẻ chia."
    },
    "toi-la-malala": {
        code: "BK-099",
        title: "Tôi là Malala",
        category: "Sách tiểu sử - Hồi ký",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Malala Yousafzai",
        publisher: "NXB Thế Giới",
        image: "image/product/ts1.jpg",
        shortDesc: "Hồi ký về lòng can đảm, gia đình và hành trình đấu tranh cho quyền được đến trường.",
        fullDesc: "Câu chuyện truyền cảm hứng mạnh mẽ về giá trị của giáo dục và tiếng nói vì cộng đồng."
    },
    "steve-jobs": {
        code: "BK-100",
        title: "Step job",
        category: "Sách tiểu sử - Hồi ký",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Walter Isaacson",
        publisher: "NXB Thế Giới",
        image: "image/product/ts3.jpg",
        shortDesc: "Chân dung về đam mê thiết kế, sự cầu toàn và những quyết định tạo nên dấu ấn công nghệ.",
        fullDesc: "Khắc họa cả thành công lẫn những giai đoạn va vấp, giúp nhìn rõ hơn tư duy sáng tạo."
    },
    "yeu-em-tu-cai-nhin-dau-tien": {
        code: "BK-101",
        title: "Yêu em từ cái nhìn đầu tiên",
        category: "Sách tình cảm - Lãng mạn",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Cố Mạn",
        publisher: "NXB Văn Học",
        image: "image/product/tc2.jpg",
        shortDesc: "Câu chuyện tình cảm nhẹ nhàng, ngọt ngào gắn với thế giới game và đời sống đại học.",
        fullDesc: "Mang màu sắc lãng mạn, trẻ trung với nhịp kể duyên dáng và dễ đọc."
    },
    "ben-nhau-tron-doi": {
        code: "BK-102",
        title: "Bên nhau trọn đời",
        category: "Sách tình cảm - Lãng mạn",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Cố Mạn",
        publisher: "NXB Văn Học",
        image: "image/product/tc4.jpg",
        shortDesc: "Hành trình gặp lại sau nhiều năm xa cách và gìn giữ tình yêu qua thử thách thời gian.",
        fullDesc: "Tác phẩm lãng mạn giàu cảm xúc về sự thủy chung, thấu hiểu và gắn bó lâu dài."
    },
    "cat-bui-chan-ai": {
        code: "BK-103",
        title: "Cát bụi chân ai",
        category: "Sách tiểu sử - Hồi ký",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Tô Hoài",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/tohoai1.jpg",
        shortDesc: "Hồi ký giàu chất văn chương ghi lại những gương mặt, kỷ niệm và thời kỳ đáng nhớ.",
        fullDesc: "Phản ánh ánh nhìn sắc sảo, trải nghiệm và văn phong giàu sức gợi của nhà văn Tô Hoài."
    },
    "truyen-to-hoai": {
        code: "BK-104",
        title: "Truyện Tô Hoài",
        category: "Sách văn học",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Tô Hoài",
        publisher: "NXB Kim Đồng",
        image: "image/product/tohoai4.jpg",
        shortDesc: "Tuyển tập truyện giàu hình ảnh, gần gũi với thiên nhiên và đời sống con người.",
        fullDesc: "Giúp người đọc thưởng thức nét kể chuyện sinh động, giàu chất dân gian của Tô Hoài."
    },
    "va-roi-chang-con-ai": {
        code: "BK-105",
        title: "Và rồi chẳng còn ai",
        category: "Sách trinh thám - Kinh dị",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Agatha Christie",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/kdi1.jpg",
        shortDesc: "Mười người xa lạ được mời tới một hòn đảo biệt lập và lần lượt đối mặt với bản án bí ẩn.",
        fullDesc: "Tiểu thuyết trinh thám kinh điển với kết cấu chặt chẽ và sự căng thẳng tăng dần từng chương."
    },
    "co-gai-mat-tich": {
        code: "BK-106",
        title: "Cô gái mất tích",
        category: "Sách trinh thám - Kinh dị",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Gillian Flynn",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/kdi2.jpg",
        shortDesc: "Vụ mất tích bí ẩn trong ngày kỷ niệm cưới mở ra nhiều lớp sự thật và góc khuất hôn nhân.",
        fullDesc: "Tác phẩm giật gân tâm lý với những cú ngoặt bất ngờ khiến người đọc khó đoán trước diễn biến."
    },
    "king-it": {
        code: "BK-107",
        title: "King it",
        category: "Sách trinh thám - Kinh dị",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Hội Nhà Văn",
        image: "image/product/kdi3.jpg",
        shortDesc: "Câu chuyện nhiều yếu tố bí ẩn, kịch tính và những tình huống đẩy nhân vật vào thế khó.",
        fullDesc: "Phù hợp cho người thích nhịp truyện căng thẳng, hồi hộp và khám phá các nút thắt."
    },
    "tu-dien": {
        code: "BK-108",
        title: "Từ điển",
        category: "Từ điển",
        price: "500,000 đồng",
        oldPrice: "1.5 triệu",
        author: "Đang cập nhật",
        publisher: "NXB Tổng Hợp TP.HCM",
        image: "image/product/td2.jpg",
        shortDesc: "Tài liệu tra cứu hỗ trợ mở rộng vốn từ, cách dùng từ và chuẩn hóa chính tả.",
        fullDesc: "Công cụ hữu ích phục vụ học tập, viết lách và tra cứu nhanh khi cần thiết."
    }
};

function addDetailItemCart(BookObj, edition, qty){
    const itemName = `${BookObj.title} (${edition})`;
    const priceNumber = typeof parsePrice === "function" ? parsePrice(BookObj.price): 500000;
    const currentCart = JSON.parse(localStorage.getItem("ebookCart") || "[]");
    const found = currentCart.find((i) => i.name === itemName);

    if (found) found.quantity = (Number(found.quantity) || 1) + qty;
    else currentCart.push({name: itemName, priceNumber, image: BookObj.image, quantity: qty});
    localStorage.setItem("ebookCart", JSON.stringify(currentCart));
    const totalQty = currentCart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
    const badge = document.getElementById("cart-count");
    if (badge) badge.textContent = totalQty || document.getElementById("cartCount");
    if(typeof cart !== "undefined"){cart.length = 0; cart.push(...currentCart); }
    if (typeof renderCart === "function") renderCart();
};
document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("bookTitle")) return;
  const params = new URLSearchParams(window.location.search);
  const key = BOOKS_DATA[params.get("book")] ? params.get("book"): "bong-toi-lua-doi";
  const book = BOOKS_DATA[key];

  document.title = `${book.title} - Ebook Online`;
  const mainImg = document.getElementById("bookMainImg");
  if(mainImg){
    mainImg.src = book.image; mainImg.alt = book.title;
  }
  const fields = {
      bookBreadcrumb: book.title, bookCategory: book.category, bookTitle: book.title,
      bookPrice: book.price, bookOldPrice: book.oldPrice, bookShortDesc: book.shortDesc,
      bookAuthor: book.author, bookPublisher: book.publisher, bookCode: book.code,
      bookFullDesc: book.fullDesc, specTitle: book.title, specCategory: book.category, specPublisher: book.publisher
  };
  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });

const qtyInput = document.getElementById("bookQty");
document.getElementById("btnMinus")?.addEventListener("click", () => {
  qtyInput.value = Math.max(1, (parseInt(qtyInput.value) || 1) - 1);
});
document.getElementById("btnPlus")?.addEventListener("click", () => {
  qtyInput.value = (parseInt(qtyInput.value) || 1) + 1;
});
const showToast = (msg) => {
  const toastEl = document.getElementById("detailToast");
  if(!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  toastEl._timer = setTimeout(() => toastEl.classList.remove("show"), 2000);
};
document.getElementById("btnAddToCart")?.addEventListener("click", () => {
  const qty = Math.max(1, parseInt(qtyInput?.value) || 1);
  const edition = document.querySelector('input[name="bookEdition"]:checked')?.value || "Sách giấy bìa mềm";
  addDetailItemCart(book, edition, qty);
  showToast(`Da them ${qty} x "${book.title}" (${edition}) vao gio hang.`);

});
 const wishlistBtn = document.getElementById("btnWishlist");
    if (wishlistBtn) {
        wishlistBtn.addEventListener("click", () => {
            const icon = wishlistBtn.querySelector("i");
            const isLiked = icon ? icon.classList.contains("fa-solid") : false;
            if (icon) {
                icon.classList.toggle("fa-regular", isLiked);
                icon.classList.toggle("fa-solid", !isLiked);
            }
            showToast(!isLiked ? `Đã lưu "${book.title}" vào yêu thích.` : `Đã bỏ "${book.title}" khỏi yêu thích.`);
        });
    }
    
const relatedRow = document.getElementById("relatedBooksRow");
    const relatedTpl = document.getElementById("relatedBookTemplate");

    if (relatedRow && relatedTpl) {
        relatedRow.innerHTML = "";

        const relatedKeys = Object.keys(BOOKS_DATA)
            .filter((k) => k !== key)
            .slice(0, 3);

        relatedKeys.forEach((key) => {
            const item = BOOKS_DATA[key];
            const clone = relatedTpl.content.cloneNode(true);

            const linkEl = clone.querySelector(".related-link");
            const imgEl = clone.querySelector(".related-book-img");
            const categoryEl = clone.querySelector(".related-category");
            const titleEl = clone.querySelector(".related-title");
            const oldPriceEl = clone.querySelector(".related-old-price");
            const priceEl = clone.querySelector(".related-price");
            const addBtnEl = clone.querySelector(".related-add-btn");

            if (linkEl) linkEl.href = `chitiet.html?book=${encodeURIComponent(key)}`;
            if (imgEl) {
                imgEl.src = item.image;
                imgEl.alt = item.title;
            }
            if (categoryEl) categoryEl.textContent = item.category;
            if (titleEl) titleEl.textContent = item.title;
            if (oldPriceEl) oldPriceEl.textContent = item.oldPrice;
            if (priceEl) priceEl.textContent = item.price;

            if (addBtnEl) {
                addBtnEl.addEventListener("click", () => {
                    const edition = "Sách giấy bìa mềm";
                    const existingIndex = cart.findIndex(
                        (c) => c.key === key && c.edition === edition
                    );

                    if (existingIndex > -1) {
                        cart[existingIndex].qty = (Number(cart[existingIndex].qty) || 1) + 1;
                    } else {
                        cart.push({
                            key,
                            code: item.code,
                            title: item.title,
                            price: item.price,
                            image: item.image,
                            edition,
                            qty: 1
                        });
                    }

                    saveCart(cart);
                    renderCartBadge();
                    showToast(`Đã thêm "${item.title}" vào giỏ hàng.`);
                });
            }

            relatedRow.appendChild(clone);
        });
    } 
});
// trang xu li lich su 
 function getOrderHistoryUser() {
  const raw = sessionStorage.getItem("ebook_session") || localStorage.getItem("ebook_session");
  if (!raw) return null;

  try {
    const user = JSON.parse(raw);
    return user && typeof user.email === "string" ? user : null;
  } catch (error) {
    console.error("Không thể đọc thông tin tài khoản.", error);
    return null;
  }
}

function formatOrderPrice(number) {
  return Number(number).toLocaleString("vi-VN") + "đ";
}

const checkoutOrderBtn = document.getElementById("checkoutBtn");
if (checkoutOrderBtn) {
  checkoutOrderBtn.addEventListener("click", () => {
    const user = getOrderHistoryUser();
    if (!user) {
      alert("Vui lòng đăng nhập trước khi đặt hàng để lưu lịch sử mua hàng.");
      window.location.href = "login.html";
      return;
    }

    let orderItems;
    let orders;
    try {
      orderItems = JSON.parse(localStorage.getItem("ebookCart") || "[]");
      orders = JSON.parse(localStorage.getItem("ebookOrders") || "[]");
    } catch (error) {
      console.error("Không thể đọc dữ liệu giỏ hàng hoặc đơn hàng.", error);
      alert("Dữ liệu đơn hàng bị lỗi. Vui lòng tải lại trang và thử lại.");
      return;
    }

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      alert("Giỏ hàng của bạn đang trống.");
      return;
    }
    if (!Array.isArray(orders)) {
      alert("Dữ liệu lịch sử đơn hàng không hợp lệ.");
      return;
    }

    const total = orderItems.reduce(
      (sum, item) => sum + Number(item.priceNumber || 0) * Number(item.quantity || 0),
      0
    );
    if (!window.confirm(`Xác nhận đặt ${orderItems.length} loại sách với tổng tiền ${formatOrderPrice(total)}?`)) {
      return;
    }

    const newOrder = {
      id: `DH-${Date.now()}`,
      email: user.email.toLowerCase(),
      createdAt: new Date().toISOString(),
      status: "Đang xử lý",
      items: orderItems.map((item) => ({
        name: String(item.name || ""),
        image: String(item.image || ""),
        priceNumber: Number(item.priceNumber || 0),
        quantity: Number(item.quantity || 0)
      })),
      total
    };

    try {
      localStorage.setItem("ebookOrders", JSON.stringify([newOrder, ...orders]));
      localStorage.setItem("ebookCart", "[]");
    } catch (error) {
      console.error("Không thể lưu đơn hàng.", error);
      alert("Không thể lưu đơn hàng vào trình duyệt. Vui lòng kiểm tra dung lượng lưu trữ và thử lại.");
      return;
    }

    alert("Đặt hàng thành công! Đơn hàng đã được lưu vào lịch sử mua hàng.");
    window.location.href = "history.html";
  });
}

function renderOrderHistory() {
  const historyList = document.getElementById("orderHistory");
  if (!historyList) return;

  const loginPrompt = document.getElementById("historyLoginPrompt");
  const emptyState = document.getElementById("historyEmpty");
  const loadError = document.getElementById("historyLoadError");
  const user = getOrderHistoryUser();
  if (!user) {
    if (loginPrompt) loginPrompt.hidden = false;
    return;
  }

  let orders;
  try {
    orders = JSON.parse(localStorage.getItem("ebookOrders") || "[]");
  } catch (error) {
    console.error("Không thể đọc lịch sử đơn hàng.", error);
    if (loadError) loadError.hidden = false;
    return;
  }
  if (!Array.isArray(orders)) {
    if (loadError) loadError.hidden = false;
    return;
  }

  const userOrders = orders.filter(
    (order) => order && typeof order.email === "string" &&
      order.email.toLowerCase() === user.email.toLowerCase() &&
      Array.isArray(order.items)
  );
  if (userOrders.length === 0) {
    if (emptyState) emptyState.hidden = false;
    return;
  }

  const formatDate = (dateValue) => {
    const date = new Date(dateValue);
    return Number.isNaN(date.getTime()) ? "Thời gian không xác định" : date.toLocaleString("vi-VN");
  };
  historyList.replaceChildren();
  userOrders.forEach((order) => {
    const card = document.createElement("article");
    card.className = "order-history-card";

    const heading = document.createElement("div");
    heading.className = "order-history-heading d-flex justify-content-between align-items-start flex-wrap gap-2";
    const info = document.createElement("div");
    const orderId = document.createElement("h2");
    orderId.className = "h5 fw-bold mb-1";
    orderId.textContent = `Đơn hàng ${order.id || ""}`;
    const date = document.createElement("div");
    date.className = "text-muted small";
    date.textContent = formatDate(order.createdAt);
    info.append(orderId, date);
    const status = document.createElement("span");
    status.className = "badge bg-warning text-dark";
    status.textContent = order.status || "Đang xử lý";
    heading.append(info, status);
    card.appendChild(heading);

    const books = document.createElement("div");
    order.items.forEach((item) => {
      if (!item || typeof item !== "object") return;
      const row = document.createElement("div");
      row.className = "order-history-book d-flex align-items-center gap-3";
      const image = document.createElement("img");
      image.src = item.image || "../image/logo/logo1.jpg";
      image.alt = item.name || "Sách";
      const bookInfo = document.createElement("div");
      bookInfo.className = "flex-grow-1";
      const name = document.createElement("div");
      name.className = "fw-semibold";
      name.textContent = item.name || "Sách";
      const quantity = document.createElement("div");
      quantity.className = "small text-muted";
      quantity.textContent = `Số lượng: ${Number(item.quantity) || 0}`;
      const price = document.createElement("div");
      price.className = "small text-muted";
      price.textContent = `${formatOrderPrice(Number(item.priceNumber) || 0)} / quyển`;
      bookInfo.append(name, quantity, price);
      row.append(image, bookInfo);
      books.appendChild(row);
    });
    card.appendChild(books);

    const totalElement = document.createElement("div");
    totalElement.className = "text-end fw-bold order-history-total mt-3";
    totalElement.textContent = `Tổng cộng: ${formatOrderPrice(Number(order.total) || 0)}`;
    card.appendChild(totalElement);
    historyList.appendChild(card);
  });
}
renderOrderHistory();
// Tu dong loc danh muc tu trang chu sang cua hang
window.addEventListener("load", () =>{
  const params = new URLSearchParams(window.location.search);
  const targetCategory = params.get("category");
  if(!targetCategory) return;

  setTimeout(() => {
    const sidebarBtn = document.querySelector(`.sidebar-item[data-category="${targetCategory}"]`);
    if(sidebarBtn){
      sidebarBtn.click();
    }
  }, 100);
});