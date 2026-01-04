/* items-index.js
   - Requires jQuery already loaded on page
   - Requires SignalR script loaded BEFORE this file
   - Controller endpoints expected:
     GET  /Orders/GetOrdersByStatus?status=...
     GET  /Orders/GetOrderDetails/{id}
     POST /Orders/UpdateOrderStatus  (body: { Id, Status })
*/

// quick safety
if (typeof jQuery === "undefined") {
    console.error("jQuery is required by items-index.js");
}
if (typeof signalR === "undefined") {
    console.warn("SignalR not loaded yet. SignalR features will wait for library to appear.");
}

class POSManager {
    constructor() {
        this.selectedOrderId = null;
        this.currentStatus = 'Pending';
        this.autoRefreshInterval = null;
        this.connection = null;
        this.signalRReady = (typeof signalR !== "undefined");
        this.init();
    }

    init() {
        // initial load
        this.loadOrders(this.currentStatus);

        // event listeners for UI
        this.setupEventListeners();

        // auto refresh
        this.startAutoRefresh();

        // try auto connect SignalR if orderId exists
        const orderId = this._getStoredOrderId();
        if (orderId && this.signalRReady) {
            this.setupSignalR(orderId);
        } else if (orderId) {
            // poll until signalR loaded (simple)
            const check = setInterval(() => {
                if (typeof signalR !== "undefined") {
                    clearInterval(check);
                    this.signalRReady = true;
                    this.setupSignalR(orderId);
                }
            }, 500);
        }
    }
    // داخل class POSManager
    startAutoRefresh() {
        if (this.autoRefreshInterval) clearInterval(this.autoRefreshInterval);
        this.autoRefreshInterval = setInterval(() => {
            this.loadOrders(this.currentStatus);
            this.updateStatistics();
        }, 30000); // كل 30 ثانية
    }

    stopAutoRefresh() {
        if (this.autoRefreshInterval) {
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    }

    // -------------------------
    // Event listeners & UI hooks
    // -------------------------
    setupEventListeners() {
        const self = this;

        // Tab navigation - if you use bootstrap tabs with data-bs-toggle
        $('button[data-bs-toggle="tab"]').on('shown.bs.tab', (e) => {
            const status = $(e.target).text().trim();
            self.currentStatus = status;
            self.loadOrders(status);
            self.clearSelection();
        });

        // Delegated click: order list items expected to have .order-item and data-order-id
        $(document).on('click', '.order-item', function (e) {
            if ($(e.target).closest('.update-status').length) return;
            const $this = $(this);
            self.selectOrder($this);
        });

        // delegated quick update buttons (in list)
        $(document).on('click', '.update-status', function (e) {
            e.stopPropagation();
            const orderId = $(this).data('id');
            const status = $(this).data('status');
            if (!orderId || !status) return;
            self.updateOrderStatus(orderId, status);
        });

        // action buttons in details panel (if exist)
        $('#btnApprove').off('click').on('click', () => this.updateSelectedOrderStatus('Approved'));
        $('#btnComplete').off('click').on('click', () => this.updateSelectedOrderStatus('Completed'));
        $('#btnCancel').off('click').on('click', () => this.updateSelectedOrderStatus('Cancelled'));

        // global refresh button may call global loadAllOrders()
        // (we wire global function at bottom)

        // when customer places order (example) — you should call on your order success:
        // window.posManager.onCustomerPlacedOrder(orderObject);
    }

    // -------------------------
    // Loading and rendering
    // -------------------------
    async loadOrders(status) {
        try {
            this.showLoading(status);
            const html = await $.get(`/Orders/GetOrdersByStatus?status=${encodeURIComponent(status)}`);
            // Insert into tab content. Tabs use ids lowercased: #pending, #approved, etc.
            const target = `#${status.toLowerCase()}`;
            $(target).html(html);
            this.updateLastUpdated();
        } catch (err) {
            console.error('Error loading orders:', err);
            this.showError(status, 'Failed to load orders');
        }
    }

    showLoading(status) {
        const target = `#${status.toLowerCase()}`;
        $(target).html(`
            <div class="text-center py-5">
                <div class="spinner-border text-success mb-3" role="status"><span class="visually-hidden">Loading...</span></div>
                <p class="text-muted">Loading ${status} orders...</p>
            </div>
        `);
    }

    showError(status, message) {
        const target = `#${status.toLowerCase()}`;
        $(target).html(`<div class="alert alert-danger text-center py-4">${message}</div>`);
    }

    // -------------------------
    // All statuses refresh
    // -------------------------
    async loadAllOrders() {
        try {
            const statuses = ['Pending', 'Approved', 'Completed', 'Cancelled'];
            await Promise.all(statuses.map(s => this.loadOrders(s)));
            this.updateStatistics();
            this.showToast('Orders refreshed successfully', 'success');
        } catch (err) {
            console.error('Error refreshing all orders', err);
            this.showToast('Failed to refresh orders', 'error');
        }
    }

    // -------------------------
    // Select and details
    // -------------------------
    selectOrder($orderItem) {
        $('.order-item').removeClass('active');
        $orderItem.addClass('active');

        const id = $orderItem.data('order-id') || $orderItem.data('id');
        this.selectedOrderId = parseInt(id);
        if (!this.selectedOrderId) return;
        this.loadOrderDetails(this.selectedOrderId);
    }

    async loadOrderDetails(orderId) {
        try {
            const data = await $.getJSON(`/Orders/GetOrderDetails/${orderId}`);
            this.displayOrderDetails(data);
            this.updateActionButtons(data.status);
        } catch (err) {
            console.error('Error loading order details', err);
            this.showOrderError('Failed to load order details');
        }
    }

    displayOrderDetails(data) {
        // expects data: { id, tableId, orderDate, totalAmount, items: [{id,name,quantity,price}], status }
        const itemsHtml = (data.items || []).map(item => `
            <div class="order-item-detail d-flex justify-content-between align-items-center p-3 border-bottom">
                <div class="flex-grow-1">
                    <h6 class="fw-semibold mb-1">${item.name}</h6>
                    <div class="text-muted small">Quantity: ${item.quantity}</div>
                </div>
                <div class="text-end">
                    <div class="fw-bold text-success">${(item.price * item.quantity).toFixed(2)} JD</div>
                    <div class="text-muted small">${item.price.toFixed(2)} JD each</div>
                </div>
            </div>
        `).join('');

        const orderDate = new Date(data.orderDate);
        const html = `
            <div class="order-details-content">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 class="fw-bold text-dark mb-1"><i class="bi bi-receipt me-2"></i>Order #${data.id}</h4>
                        <p class="text-muted mb-0"><i class="bi bi-clock me-1"></i>${orderDate.toLocaleString()}</p>
                    </div>
                    <span class="status-badge ${this.getStatusBadgeClass(data.status)} fs-6">${data.status}</span>
                </div>

                <div class="row mb-4">
                    <div class="col-md-6 mb-3">
                        <div class="info-card p-3 bg-light rounded-3">
                            <div class="d-flex align-items-center">
                                <i class="bi bi-table fs-4 text-primary me-3"></i>
                                <div>
                                    <div class="fw-semibold">Table Number</div>
                                    <div class="fs-5 fw-bold text-dark">${data.tableId ?? ''}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 mb-3">
                        <div class="info-card p-3 bg-light rounded-3">
                            <div class="d-flex align-items-center">
                                <i class="bi bi-currency-dollar fs-4 text-success me-3"></i>
                                <div>
                                    <div class="fw-semibold">Total Amount</div>
                                    <div class="fs-5 fw-bold text-success">${(data.totalAmount || 0).toFixed(2)} JD</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <h6 class="fw-semibold mb-3 d-flex align-items-center"><i class="bi bi-list-ul me-2"></i>Order Items <span class="badge bg-primary ms-2">${(data.items || []).length}</span></h6>
                <div class="order-items mb-4">${itemsHtml}</div>

                <div class="total-section p-4 bg-success bg-opacity-10 rounded-3 border">
                    <div class="d-flex justify-content-between align-items-center">
                        <div><div class="fw-semibold text-dark">Final Total</div><small class="text-muted">Including all items</small></div>
                        <div class="text-end"><div class="fs-4 fw-bold text-success">${(data.totalAmount || 0).toFixed(2)} JD</div></div>
                    </div>
                </div>
            </div>
        `;

        $('#orderDetails').html(html);
        $('#orderStatusBadge').text(data.status).attr('class', `badge ${this.getStatusBadgeClass(data.status)} fs-6`);
        this.updateTimeInfo(data.orderDate);
    }

    showOrderError(msg) {
        $('#orderDetails').html(`<div class="alert alert-danger text-center py-4">${msg}</div>`);
    }

    updateActionButtons(status) {
        $('#btnApprove, #btnComplete, #btnCancel').prop('disabled', true);
        if (status === 'Pending') $('#btnApprove, #btnCancel').prop('disabled', false);
        if (status === 'Approved') $('#btnComplete, #btnCancel').prop('disabled', false);
    }

    // -------------------------
    // Update order status (admin side)
    // -------------------------
    async updateOrderStatus(orderId, status) {
        try {
            this.showButtonLoading(status);
            const response = await $.ajax({
                url: '/Orders/UpdateOrderStatus',
                type: 'POST',
                contentType: 'application/json',
                data: JSON.stringify({ Id: orderId, Status: status })
            });

            if (response && response.success) {
                this.showToast(`Order ${status.toLowerCase()} successfully`, 'success');
                await this.loadOrders(this.currentStatus);
                if (this.currentStatus !== status) await this.loadOrders(status);
                this.updateStatistics();
                this.clearSelection();
            } else {
                this.showToast(response?.message || 'Failed to update order status', 'error');
            }
        } catch (err) {
            console.error('Error updating order status', err);
            this.showToast('Error updating order status', 'error');
        } finally {
            this.hideButtonLoading();
        }
    }

    updateSelectedOrderStatus(status) {
        if (!this.selectedOrderId) {
            this.showToast('Please select an order first', 'warning');
            return;
        }
        this.updateOrderStatus(this.selectedOrderId, status);
    }

    showButtonLoading(status) {
        $(`#btn${status}`).prop('disabled', true).addClass('loading');
    }
    hideButtonLoading() {
        $('.btn-action').prop('disabled', false).removeClass('loading');
    }

    // -------------------------
    // SignalR setup (inside class)
    // -------------------------
    setupSignalR(orderId) {
        if (!orderId || typeof signalR === "undefined") return;

        // if already connected for another order, stop it
        try {
            if (this.connection) {
                this.connection.stop().catch(() => { });
                this.connection = null;
            }
        } catch (e) { }

        this.connection = new signalR.HubConnectionBuilder()
            .withUrl("/orderHub")
            .withAutomaticReconnect()
            .build();

        this.connection.on("ReceiveOrderStatus", (id, status) => {
            // id may be number or string
            if (String(id) === String(orderId)) {
                console.log(`Order ${id} updated to ${status}`);
                $('#orderStatusBadge').text(status).attr('class', `badge ${this.getStatusBadgeClass(status)} fs-6`);
                // optionally refresh partial lists
                this.loadOrders(this.currentStatus).catch(() => { });
            }
        });

        this.connection.start()
            .then(() => {
                console.log("SignalR connected");
                // join group for this order
                return this.connection.invoke("JoinOrderGroup", orderId);
            })
            .catch(err => {
                console.error("SignalR connection failed:", err);
            });
    }

    // -------------------------
    // Utilities
    // -------------------------
    getStatusBadgeClass(status) {
        const map = {
            'Pending': 'bg-warning text-dark',
            'Approved': 'bg-primary text-white',
            'Completed': 'bg-success text-white',
            'Cancelled': 'bg-danger text-white'
        };
        return map[status] || 'bg-secondary text-white';
    }

    updateStatistics() {
        // simple counts by fetching tabs HTML and counting .order-item elements
        ['Pending', 'Approved', 'Completed', 'Cancelled'].forEach(status => {
            const target = `#${status.toLowerCase()}`;
            const html = $(target).html() || '';
            const count = $(html).find('.order-item').length || $(target).find('.order-item').length || 0;
            $(`#${status.toLowerCase()}Count, #${status.toLowerCase()}count, #${status.toLowerCase()}Count`).text(count);
        });
    }

    getOrderCount(status) {
        // optional: do an AJAX count endpoint; default fallback used above
        return 0;
    }

    clearSelection() {
        this.selectedOrderId = null;
        $('.order-item').removeClass('active');
        $('#orderDetails').html(`
            <div class="empty-state">
                <i class="bi bi-inbox display-1 text-muted"></i>
                <h4 class="text-muted">No Order Selected</h4>
                <p class="text-muted">Select an order from the list to view details</p>
            </div>
        `);
        $('#orderStatusBadge').text('Select Order').attr('class', 'badge bg-secondary fs-6');
    }

    updateLastUpdated() {
        const now = new Date();
        $('#updateTime').text(now.toLocaleTimeString());
    }

    updateTimeInfo(orderDate) {
        const orderTime = new Date(orderDate);
        const now = new Date();
        const diffMinutes = Math.floor((now - orderTime) / (1000 * 60));
        let text = diffMinutes < 1 ? 'Order placed just now' : `Order placed ${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
        $('#orderTimeInfo').text(text);
    }

    showToast(message, type = 'info') {
        // lightweight toast: you can replace with Bootstrap toast
        console.log(`[${type}] ${message}`);
    }

    _getStoredOrderId() {
        const val = localStorage.getItem('orderId');
        if (!val) return null;
        const n = parseInt(val);
        return isNaN(n) ? null : n;
    }

    // call when customer places an order: store id, show widget and connect
    onCustomerPlacedOrder(orderObj) {
        if (!orderObj || !orderObj.id) return;
        localStorage.setItem('orderId', orderObj.id);
        // show widget (if you have HTML)
        if (typeof showOrderStatusWidget === 'function') {
            showOrderStatusWidget(orderObj);
        }
        // setup SignalR to listen
        if (this.signalRReady || typeof signalR !== "undefined") {
            this.setupSignalR(orderObj.id);
        } else {
            // wait until signalr loaded
            const check = setInterval(() => {
                if (typeof signalR !== "undefined") {
                    clearInterval(check);
                    this.setupSignalR(orderObj.id);
                }
            }, 500);
        }
    }
} // end POSManager

// -------------------------
// Initialize and global helpers
// -------------------------
$(document).ready(function () {
    window.posManager = window.posManager || new POSManager();
});

// expose global function for inline onclick
window.loadAllOrders = function () {
    if (window.posManager) {
        window.posManager.loadAllOrders();
    }
};

// optional global helper to let server-side call to setup SignalR for specific order
window.setupSignalR = function (orderId) {
    if (window.posManager) {
        window.posManager.setupSignalR(orderId);
    }
};

// optional helper: show customer widget if used elsewhere
function showOrderStatusWidget(order) {
    // minimal implementation to populate the floating widget on Menu page
    if (!order) return;
    $('#orderNumber').text(order.id);
    $('#orderStatusBadge').text(order.status || 'Pending').attr('class', `badge ${(new POSManager()).getStatusBadgeClass(order.status)}`);
    const items = order.items || [];
    const itemsHtml = items.map(i => `<div class="d-flex justify-content-between"><span>${i.name} x ${i.quantity}</span><span>${(i.price * i.quantity).toFixed(2)} JD</span></div>`).join('');
    $('#orderItemsList').html(itemsHtml);
    $('#orderStatusWidget').fadeIn();
}

