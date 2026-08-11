/*==================================================
    CRUST & SEOUL
    Mobile Ordering System
==================================================*/


/*==================================================
    CART
==================================================*/



let cart = [];


/*==================================================
    ELEMENTS
==================================================*/

const cartButton = document.getElementById("cartButton");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const closeCart = document.getElementById("closeCart");

const cartItems = document.getElementById("cartItems");
const cartBadge = document.getElementById("cartBadge");
const cartItemCount = document.getElementById("cartItemCount");
const cartTotal = document.getElementById("cartTotal");
const cartGrandTotal = document.getElementById("cartGrandTotal");

const checkoutButton = document.getElementById("checkoutButton");

const checkoutModal = document.getElementById("checkoutModal");
const checkoutForm = document.getElementById("checkoutForm");
const closeCheckout = document.getElementById("closeCheckout");

const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
const placeOrderTotal = document.getElementById("placeOrderTotal");

const backToCart = document.getElementById("backToCart");

const successModal = document.getElementById("successModal");
const orderNumber = document.getElementById("orderNumber");
const doneButton = document.getElementById("doneButton");

const confirmModal = document.getElementById("confirmModal");
const confirmOrder = document.getElementById("confirmOrder");
const cancelConfirm = document.getElementById("cancelConfirm");


/*==================================================
    QUANTITY BUTTONS
==================================================*/

document.querySelectorAll(".quantity").forEach(box => {

    const minus = box.querySelector(".minus");
    const plus = box.querySelector(".plus");
    const input = box.querySelector(".qty");

    minus.addEventListener("click", () => {

        let value = parseInt(input.value) || 1;

        if (value > 1) {

            input.value = value - 1;

        }

    });

    plus.addEventListener("click", () => {

        let value = parseInt(input.value) || 1;

        input.value = value + 1;

    });

    input.addEventListener("input", () => {

        if (

            input.value === "" ||
            parseInt(input.value) < 1

        ) {

            input.value = 1;

        }

    });

});


/*==================================================
    SPECIAL REQUEST
==================================================*/

document.querySelectorAll(".toggleNote").forEach(button => {

    button.addEventListener("click", () => {

        const note = button.nextElementSibling;

        note.classList.toggle("hidden");

        if (note.classList.contains("hidden")) {

            button.innerHTML = "📝 Add Note";

        }

        else {

            button.innerHTML = "✕ Hide Note";

            note.focus();

        }

    });

});


/*==================================================
    DRINK SIZE
==================================================*/

document.querySelectorAll(".drink-card").forEach(card => {

    const buttons = card.querySelectorAll(".size-btn");

    const price = card.querySelector(".drink-price");

    const addButton = card.querySelector(".addCart");


    buttons.forEach(button => {

        button.addEventListener("click", () => {

            buttons.forEach(btn => {

                btn.classList.remove("active");

            });

            button.classList.add("active");

            price.textContent = button.dataset.price;

            addButton.dataset.price = button.dataset.price;

            addButton.dataset.size = button.dataset.size;

        });

    });

});


/*==================================================
    ADD TO CART
==================================================*/

document.querySelectorAll(".addCart").forEach(button => {

    button.addEventListener("click", () => {

        const card = button.closest(".food-card");

        const quantity = parseInt(card.querySelector(".qty").value);

        const noteElement = card.querySelector(".note");

        const note =

            noteElement

                ? noteElement.value.trim()

                : "";

        const item = {

            id: Date.now(),

            name: button.dataset.name,

            price: parseFloat(button.dataset.price),

            quantity: quantity,

            note: note,

            size:

                button.dataset.size || ""

        };

        addToCart(item);

    });

});

/*==================================================
    ADD ITEM TO CART
==================================================*/

function addToCart(item){

    const existing = cart.find(product =>

        product.name === item.name &&
        product.size === item.size &&
        product.note === item.note

    );

    if(existing){

        existing.quantity += item.quantity;

    }

    else{

        cart.push(item);

    }

    updateCart();

    animateCart();

    openCart();

}


/*==================================================
    UPDATE CART
==================================================*/

function updateCart(){

    renderCart();

    updateTotals();

    renderCheckoutSummary();

}


/*==================================================
    RENDER CART
==================================================*/

function renderCart(){

    cartItems.innerHTML = "";

    if(cart.length === 0){

        cartItems.innerHTML = `

            <div class="empty-cart">

                <i class="fa-solid fa-bag-shopping"></i>

                <h3>Your cart is empty</h3>

                <p>Add your favorite meals first.</p>

            </div>

        `;

        return;

    }

    cart.forEach(item=>{

        const total = item.price * item.quantity;

        const card = document.createElement("div");

        card.className = "cart-item";

        card.innerHTML = `

            <div class="cart-item-top">

                <div class="cart-item-info">

                    <h4>

                        ${item.name}

                        ${item.size ? `(${item.size})` : ""}

                    </h4>

                    <p>

                        ₱${item.price.toFixed(2)} each

                    </p>

                </div>

                <div class="cart-item-price">

                    ₱${total.toFixed(2)}

                </div>

            </div>

            ${

                item.note

                ?

                `

                <div class="cart-item-note">

                    📝 ${item.note}

                </div>

                `

                :

                ""

            }

            <div class="cart-item-bottom">

                <div class="cart-quantity">

                    <button onclick="changeQuantity(${item.id},-1)">

                        −

                    </button>

                    <span>

                        ${item.quantity}

                    </span>

                    <button onclick="changeQuantity(${item.id},1)">

                        +

                    </button>

                </div>

                <button

                    class="removeBtn"

                    onclick="removeItem(${item.id})"

                >

                    <i class="fa-solid fa-trash"></i>

                    Remove

                </button>

            </div>

        `;

        cartItems.appendChild(card);

    });

}


/*==================================================
    CHANGE QUANTITY
==================================================*/

function changeQuantity(id,change){

    const item = cart.find(product=>product.id===id);

    if(!item) return;

    item.quantity += change;

    if(item.quantity <=0){

        cart = cart.filter(product=>product.id!==id);

    }

    updateCart();

}


/*==================================================
    REMOVE ITEM
==================================================*/

function removeItem(id){

    cart = cart.filter(item=>item.id!==id);

    updateCart();

}


/*==================================================
    TOTALS
==================================================*/

function getTotal(){

    return cart.reduce(

        (sum,item)=>

            sum + item.price * item.quantity,

        0

    );

}

function getItemCount(){

    return cart.reduce(

        (sum,item)=>

            sum + item.quantity,

        0

    );

}


/*==================================================
    UPDATE TOTALS
==================================================*/

function updateTotals(){

    const total = getTotal();

    const items = getItemCount();

    cartBadge.textContent = items;

    cartItemCount.textContent =

        items === 1

        ?

        "1 Item"

        :

        `${items} Items`;

    cartTotal.textContent =

        total.toFixed(2);

    cartGrandTotal.textContent =

        total.toFixed(2);

    checkoutButton.disabled =

        cart.length === 0;

}


/*==================================================
    CART ANIMATION
==================================================*/

function animateCart(){

    cartButton.classList.remove("bounce");

    void cartButton.offsetWidth;

    cartButton.classList.add("bounce");

}

/*==================================================
    CART DRAWER
==================================================*/

function openCart(){

    cartDrawer.classList.add("active");

    cartOverlay.classList.add("active");

    document.body.style.overflow = "hidden";

}

function closeCartDrawer(){

    cartDrawer.classList.remove("active");

    cartOverlay.classList.remove("active");

    document.body.style.overflow = "";

}


/*==================================================
    CART EVENTS
==================================================*/

cartButton.addEventListener("click", openCart);

closeCart.addEventListener("click", closeCartDrawer);

cartOverlay.addEventListener("click", closeCartDrawer);


/*==================================================
    CHECKOUT SUMMARY
==================================================*/

function renderCheckoutSummary(){

    checkoutItems.innerHTML = "";

    if(cart.length===0){

        checkoutTotal.textContent="0.00";

        placeOrderTotal.textContent="0.00";

        return;

    }

    cart.forEach(item=>{

        const total=item.price*item.quantity;

        const row=document.createElement("div");

        row.className="checkout-item";

        row.innerHTML=`

            <div class="checkout-item-info">

                <strong>

                    ${item.quantity} × ${item.name}

                    ${item.size ? `(${item.size})` : ""}

                </strong>

                ${

                    item.note

                    ?

                    `<span>📝 ${item.note}</span>`

                    :

                    ""

                }

            </div>

            <div class="checkout-item-price">

                ₱${total.toFixed(2)}

            </div>

        `;

        checkoutItems.appendChild(row);

    });

    const total=getTotal();

    checkoutTotal.textContent=total.toFixed(2);

    placeOrderTotal.textContent=total.toFixed(2);

}


/*==================================================
    OPEN CHECKOUT
==================================================*/

checkoutButton.addEventListener("click",()=>{

    if(cart.length===0) return;

    renderCheckoutSummary();

    closeCartDrawer();

    checkoutModal.classList.add("active");

    document.body.style.overflow="hidden";

});


/*==================================================
    CLOSE CHECKOUT
==================================================*/

closeCheckout.addEventListener("click",()=>{

    checkoutModal.classList.remove("active");

    document.body.style.overflow="";

});


/*==================================================
    BACK TO CART
==================================================*/

backToCart.addEventListener("click",()=>{

    checkoutModal.classList.remove("active");

    openCart();

});


/*==================================================
    CLOSE CHECKOUT WHEN CLICKING OUTSIDE
==================================================*/

checkoutModal.addEventListener("click",(e)=>{

    if(e.target===checkoutModal){

        checkoutModal.classList.remove("active");

        document.body.style.overflow="";

    }

});
/*==================================================*
* CONFIRM ORDER
*==================================================*/

let pendingOrder = null;

checkoutForm.addEventListener("submit", function(e) {

    e.preventDefault();

    /* Make sure there is something in the cart */
    if (cart.length === 0) {
        return;
    }

    /* Save the customer's checkout information */
    pendingOrder = {

        customerName:
            document.getElementById("customerName").value.trim(),

        contactDetails:
            document.getElementById("contactDetails").value.trim(),

        pickupNote:
            document.getElementById("deliveryNote").value.trim()

    };

    /*==================================================
      CLOSE CHECKOUT MODAL
    ==================================================*/

    checkoutModal.classList.remove("active");


    /*==================================================
      OPEN CONFIRM ORDER MODAL
    ==================================================*/

    confirmModal.classList.add("active");

});


/*==================================================*
* CANCEL CONFIRMATION
*==================================================*/

cancelConfirm.addEventListener("click", function() {

    /* Close confirmation modal */
    confirmModal.classList.remove("active");

    /* Re-open checkout modal */
    checkoutModal.classList.add("active");

});


/*==================================================
    CLOSE CONFIRMATION WHEN CLICKING OUTSIDE
==================================================*/

confirmModal.addEventListener("click",(e)=>{

    if(e.target===confirmModal){

        confirmModal.classList.remove("active");

    }

});


/*==================================================
    CONFIRM ORDER
==================================================*/

confirmOrder.addEventListener("click", function(event) {

    event.preventDefault();

    console.log("CONFIRM ORDER CLICKED");

    confirmModal.classList.remove("active");

    const total = getTotal();

    const newOrderNumber = generateOrderNumber();

    orderNumber.textContent = newOrderNumber;


const orderData = {

    order_number: newOrderNumber,

    customer_name: pendingOrder.customerName,

    messenger_link: pendingOrder.contactDetails,

    items: JSON.stringify(cart),

    total: total,

    special_request: pendingOrder.pickupNote

};

console.log(orderData);
fetch("../api/add_order.php", {

    method: "POST",

    headers: {
        "Content-Type": "application/json"
    },

    body: JSON.stringify(orderData)

})

.then(response => response.json())

.then(data => {

    if(data.success){

        checkoutModal.classList.remove("active");

        successModal.classList.add("active");

        orderNumber.textContent = newOrderNumber;

        cart = [];

        updateCart();

        checkoutForm.reset();

    }

    else{

        alert("Failed to place order.");

        console.log(data);

    }

})

.catch(error => {

    console.error(error);

    alert("Connection error.");

});

});

/*==================================================
    GENERATE ORDER NUMBER
==================================================*/

function generateOrderNumber(){

    const random=Math.floor(

        1000+

        Math.random()*9000

    );

    return `CS-${random}`;

}


/*==================================================
    DONE BUTTON
==================================================*/

doneButton.addEventListener("click",()=>{

    successModal.classList.remove("active");

    document.body.style.overflow="";

    window.scrollTo({

        top:0,

        behavior:"smooth"

    });

});