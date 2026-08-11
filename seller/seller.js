/* =========================================
   CRUST & SEOUL
   SELLER DASHBOARD
========================================= */

/* =========================================
   VARIABLES
========================================= */

let orders = [];

const ordersTable = document.getElementById("ordersTable");
const salesTable = document.getElementById("salesTable");

const menuButtons = document.querySelectorAll(".menu-btn");
const pages = document.querySelectorAll(".page");

const currentDate = document.getElementById("currentDate");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");
const toastClose = document.getElementById("toastClose");

const loadingOverlay = document.getElementById("loadingOverlay");
const refreshButton = document.getElementById("refreshOrders");



/* =========================================
   CURRENT DATE
========================================= */

function updateDate(){

    const today = new Date();

    currentDate.textContent =
        today.toLocaleDateString(
            "en-US",
            {
                weekday:"long",
                year:"numeric",
                month:"long",
                day:"numeric"
            }
        );

}

updateDate();



/* =========================================
   MENU NAVIGATION
========================================= */

menuButtons.forEach(button=>{

    button.addEventListener("click",()=>{

        menuButtons.forEach(btn=>btn.classList.remove("active"));

        pages.forEach(page=>page.classList.remove("active"));

        button.classList.add("active");

        document
        .getElementById(button.dataset.page)
        .classList.add("active");

        localStorage.setItem(
            "activePage",
            button.dataset.page
        );

    });

});


const savedPage =
localStorage.getItem("activePage");

if(savedPage){

    menuButtons.forEach(btn=>{

        btn.classList.remove("active");

    });

    pages.forEach(page=>{

        page.classList.remove("active");

    });

    document
    .querySelector(`[data-page="${savedPage}"]`)
    .classList.add("active");

    document
    .getElementById(savedPage)
    .classList.add("active");

}



/* =========================================
   TOAST
========================================= */

function showToast(message){

    toastMessage.textContent = message;

    toast.classList.add("show");

    setTimeout(()=>{

        toast.classList.remove("show");

    },4000);

}

toastClose.addEventListener("click",()=>{

    toast.classList.remove("show");

});



/* =========================================
   LOADING
========================================= */

function showLoading(){

    loadingOverlay.classList.add("show");

}

function hideLoading(){

    loadingOverlay.classList.remove("show");

}

/* =========================================
   LOAD ORDERS
========================================= */

let ordersLoaded = false;

function loadOrders(){

    fetch("../api/get_orders.php")

    .then(response => response.json())

    .then(data => {

        // FIRST LOAD
        // Load existing orders without notification
        if (!ordersLoaded) {

            orders = data;

            ordersLoaded = true;

            renderOrders();

            return;
        }

        // CHECK FOR NEW ORDERS
        const newOrders = data.filter(order => {

            return !orders.some(oldOrder => {

                return oldOrder.id == order.id;

            });

        });

        // NOTIFY ONLY NEW ORDERS
        newOrders.forEach(order => {

            showToast(
                "New order received: " +
                order.order_number
            );

        });

        // Update orders
        orders = data;

        renderOrders();

    })

    .catch(error => {

        console.error("Order loading error:", error);

    });

}
/* =========================================
   RENDER ORDERS
========================================= */

function renderOrders(){

    if(!ordersTable) return;

    ordersTable.innerHTML = "";

    if(orders.length === 0){

        ordersTable.innerHTML = `

        <tr>

            <td colspan="9" style="text-align:center;padding:40px;">

                No orders found.

            </td>

        </tr>

        `;

        return;

    }

    orders.forEach(order=>{

        let items = [];

try {

    if (typeof order.items === "string") {
        items = JSON.parse(order.items);
    } else {
        items = order.items;
    }

} catch (e) {

    console.log("Invalid items:", order.items);

    items = [];

}

        const itemList = items.map(item=>{

            return `${item.quantity} × ${item.name}${item.size ? " ("+item.size+")" : ""}`;

        }).join("<br>");

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>
                <strong>${order.order_number}</strong>
            </td>

            <td>
                ${order.created_at}
            </td>

            <td>
                ${order.customer_name}
            </td>

            <td>
                <a href="${order.messenger_link}" target="_blank">
                    Messenger
                </a>
            </td>

            <td>
                ${order.special_request || "-"}
            </td>

            <td>
                ${itemList}
            </td>

            <td>
                ₱${parseFloat(order.total).toFixed(2)}
            </td>

            <td>

                <span class="badge ${order.status.toLowerCase()}">

                    ${order.status}

                </span>

            </td>

            <td>

                <div class="action-buttons">

                    ${getActionButtons(order)}

                </div>

            </td>

        `;

        ordersTable.appendChild(row);

    });

}



/* =========================================
   ACTION BUTTONS
========================================= */

function getActionButtons(order){

    let notifyButton = `
        <button
            class="notify-btn"
            onclick="window.open('${order.messenger_link}','_blank')">
            Notify
        </button>
    `;

    if(order.status==="Pending"){

        return `
            ${notifyButton}

            <button
                class="preparing-btn"
                onclick="updateStatus(${order.id},'Preparing')">

                Accept

            </button>
        `;

    }

    if(order.status==="Preparing"){

        return `
            ${notifyButton}

            <button
                class="ready-btn"
                onclick="updateStatus(${order.id},'Ready')">

                Ready

            </button>
        `;

    }

    if(order.status==="Ready"){

        return `
            ${notifyButton}

            <button
                class="complete-btn"
                onclick="completeOrder(${order.id})">

                Complete

            </button>
        `;

    }

    return `
        ✔ Completed
    `;

}


/* =========================================
   UPDATE STATUS
========================================= */

function updateStatus(id,status){

    fetch("../api/update_order.php",{

        method:"POST",

        headers:{

            "Content-Type":"application/json"

        },

        body:JSON.stringify({

            id:id,

            status:status

        })

    })

    .then(response=>response.json())

    .then(data=>{

        if(data.success){

            showToast("Order Updated");

            loadOrders();

        }

        else{

            alert(data.message);

        }

    })

    .catch(error=>{

        console.error(error);

    });

}



/* =========================================
   COMPLETE ORDER
========================================= */

function completeOrder(id){

    fetch("../api/complete_order.php",{

        method:"POST",

        headers:{

            "Content-Type":"application/json"

        },

        body:JSON.stringify({

            id:id

        })

    })

    .then(response=>response.json())

    .then(data=>{

        if(data.success){

            showToast("Order Completed!");

            loadOrders();

            loadSales();

        }

        else{

            alert(data.message);

        }

    })

    .catch(error=>{

        console.error(error);

    });

}



/* =========================================
   LOAD SALES
========================================= */

function loadSales(){

    fetch("../api/get_sales.php")

    .then(response=>response.json())

    .then(data=>{

        renderSales(data);

    })

    .catch(error=>{

        console.error("Sales Error:", error);

    });

}

/* =========================================
   RENDER SALES
========================================= */

function renderSales(sales){

    if(!salesTable) return;

    salesTable.innerHTML = "";

    const selectedDate = document.getElementById("salesDate").value;

    // Filter by selected date
    if(selectedDate){

        sales = sales.filter(sale =>
            sale.completed_at.startsWith(selectedDate)
        );

    }

    if(sales.length === 0){

        salesTable.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;padding:40px;">
                    No completed sales found.
                </td>
            </tr>
        `;

        document.getElementById("salesTotal").textContent = "₱0.00";
        document.getElementById("salesOrders").textContent = "0";
        document.getElementById("averageOrder").textContent = "₱0.00";

        return;

    }

    let totalSales = 0;

    const groupedSales = {};

    sales.forEach(sale=>{

        const date = sale.completed_at.split(" ")[0];

        if(!groupedSales[date]){

            groupedSales[date] = [];

        }

        groupedSales[date].push(sale);

    });

    Object.keys(groupedSales)
    .sort()
    .reverse()
    .forEach(date=>{

        const header = document.createElement("tr");

        header.innerHTML = `
            <td colspan="6"
                style="
                    background:#f4f4f4;
                    font-weight:bold;
                    font-size:16px;
                    padding:12px;
                ">
                📅 ${date}
            </td>
        `;

        salesTable.appendChild(header);

        let dailyTotal = 0;

        groupedSales[date].forEach(sale=>{

            totalSales += parseFloat(sale.total);

            dailyTotal += parseFloat(sale.total);

            const items = JSON.parse(sale.items);

            const itemList = items.map(item=>{

                return `${item.quantity} × ${item.name}${item.size ? " ("+item.size+")" : ""}`;

            }).join("<br>");

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${sale.completed_at}</td>
                <td>${sale.order_number}</td>
                <td>${sale.customer_name}</td>
                <td>-</td>
                <td>${itemList}</td>
                <td>₱${parseFloat(sale.total).toFixed(2)}</td>
            `;

            salesTable.appendChild(row);

        });

        const totalRow = document.createElement("tr");

        totalRow.innerHTML = `
            <td colspan="5"
                style="
                    text-align:right;
                    font-weight:bold;
                    background:#fafafa;
                ">
                Daily Total
            </td>

            <td
                style="
                    font-weight:bold;
                    background:#fafafa;
                ">
                ₱${dailyTotal.toFixed(2)}
            </td>
        `;

        salesTable.appendChild(totalRow);

    });

    document.getElementById("salesTotal").textContent =
        "₱" + totalSales.toFixed(2);

    document.getElementById("salesOrders").textContent =
        sales.length;

    document.getElementById("averageOrder").textContent =
        "₱" + (totalSales / sales.length).toFixed(2);

}

/* =========================================
   SEARCH ORDERS
========================================= */

const searchInput = document.getElementById("searchOrders");

if(searchInput){

    searchInput.addEventListener("keyup",function(){

        const keyword = this.value.toLowerCase();

        document.querySelectorAll("#ordersTable tr").forEach(row=>{

            row.style.display =

                row.innerText.toLowerCase().includes(keyword)

                ? ""

                : "none";

        });

    });

}


/* =========================================
   REFRESH BUTTON
========================================= */

if(refreshButton){

    refreshButton.addEventListener("click",()=>{

        showLoading();

        setTimeout(()=>{

            loadOrders();

            loadSales();

            hideLoading();

 
        },700);

    });

}
/* =========================================
   INITIAL LOAD
========================================= */

loadOrders();
loadSales();

document.getElementById("salesDate").addEventListener("change", () => {

    loadSales();

});

/* =========================================
   AUTO REFRESH
========================================= */

setInterval(() => {

    loadOrders();
    loadSales();

}, 5000);