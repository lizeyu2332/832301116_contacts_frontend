class ContactsApp {
    constructor() {
        this.contacts = [];
        this.currentSearch = '';
        this.editingId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadContacts();
        this.testConnection();
    }

    bindEvents() {
        // 搜索功能
        document.getElementById('searchBtn').addEventListener('click', () => this.handleSearch());
        document.getElementById('searchInput').addEventListener('input', (e) => {
            if (!e.target.value.trim()) this.clearSearch();
        });
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });

        // 模态框功能
        document.getElementById('addBtn').addEventListener('click', () => this.showModal());
        document.getElementById('closeModal').addEventListener('click', () => this.hideModal());
        document.getElementById('cancelBtn').addEventListener('click', () => this.hideModal());
        document.getElementById('contactForm').addEventListener('submit', (e) => this.saveContact(e));

        // 点击模态框外部关闭
        document.getElementById('modal').addEventListener('click', (e) => {
            if (e.target.id === 'modal') this.hideModal();
        });
    }

    async testConnection() {
        try {
            await ContactsAPI.healthCheck();
            console.log('✅ 后端连接正常');
        } catch (error) {
            console.error('❌ 后端连接失败:', error);
            this.showError('无法连接到服务器，请检查网络连接');
        }
    }

    async loadContacts(search = '') {
        this.showLoading();
        
        try {
            const data = await ContactsAPI.getContacts(search);
            this.contacts = Array.isArray(data) ? data : (data.data || []);
            this.renderContacts();
            this.updateStats();
        } catch (error) {
            this.showError('加载联系人失败: ' + error.message);
        }
    }

    renderContacts() {
        const container = document.getElementById('contactsList');
        const emptyState = document.getElementById('emptyState');
        const loading = document.getElementById('loading');

        loading.classList.add('hidden');

        if (this.contacts.length === 0) {
            container.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        
        container.innerHTML = this.contacts.map(contact => `
            <div class="contact-card">
                <div class="contact-header">
                    <div>
                        <div class="contact-name">${this.escapeHtml(contact.name)}</div>
                        <div class="contact-phone">${this.escapeHtml(contact.phone)}</div>
                    </div>
                </div>
                <div class="contact-details">
                    ${contact.email ? `<div>📧 ${this.escapeHtml(contact.email)}</div>` : ''}
                    ${contact.address ? `<div>📍 ${this.escapeHtml(contact.address)}</div>` : ''}
                </div>
                <div class="contact-actions">
                    <button class="action-btn edit-btn" onclick="app.editContact(${contact.id})">
                        编辑
                    </button>
                    <button class="action-btn delete-btn" onclick="app.deleteContact(${contact.id})">
                        删除
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateStats() {
        const stats = document.getElementById('stats');
        const count = this.contacts.length;
        
        if (this.currentSearch) {
            stats.textContent = `找到 ${count} 个匹配的联系人（搜索词: "${this.currentSearch}"）`;
        } else {
            stats.textContent = `共 ${count} 个联系人`;
        }
    }

    handleSearch() {
        const query = document.getElementById('searchInput').value.trim();
        this.currentSearch = query;
        this.loadContacts(query);
    }

    clearSearch() {
        document.getElementById('searchInput').value = '';
        this.currentSearch = '';
        this.loadContacts();
    }

    showModal(contact = null) {
        const modal = document.getElementById('modal');
        const title = document.getElementById('modalTitle');
        const form = document.getElementById('contactForm');

        if (contact) {
            title.textContent = '编辑联系人';
            document.getElementById('contactId').value = contact.id;
            document.getElementById('name').value = contact.name;
            document.getElementById('phone').value = contact.phone;
            document.getElementById('email').value = contact.email || '';
            document.getElementById('address').value = contact.address || '';
            this.editingId = contact.id;
        } else {
            title.textContent = '添加联系人';
            form.reset();
            document.getElementById('contactId').value = '';
            this.editingId = null;
        }

        modal.classList.remove('hidden');
    }

    hideModal() {
        document.getElementById('modal').classList.add('hidden');
        this.editingId = null;
    }

    async saveContact(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            email: document.getElementById('email').value.trim(),
            address: document.getElementById('address').value.trim()
        };

        if (!formData.name || !formData.phone) {
            alert('姓名和电话为必填项');
            return;
        }

        try {
            if (this.editingId) {
                await ContactsAPI.updateContact(this.editingId, formData);
            } else {
                await ContactsAPI.addContact(formData);
            }
            
            this.hideModal();
            await this.loadContacts(this.currentSearch);
        } catch (error) {
            alert('操作失败: ' + error.message);
        }
    }

    editContact(id) {
        const contact = this.contacts.find(c => c.id === id);
        if (contact) {
            this.showModal(contact);
        }
    }

    async deleteContact(id) {
        if (!confirm('确定要删除这个联系人吗？此操作不可恢复。')) {
            return;
        }

        try {
            await ContactsAPI.deleteContact(id);
            await this.loadContacts(this.currentSearch);
        } catch (error) {
            alert('删除失败: ' + error.message);
        }
    }

    showLoading() {
        document.getElementById('loading').classList.remove('hidden');
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('contactsList').innerHTML = '';
    }

    showError(message) {
        const container = document.getElementById('contactsList');
        container.innerHTML = `
            <div class="error-state">
                <div>❌</div>
                <p>${message}</p>
                <button onclick="app.loadContacts()" class="btn primary-btn">重试</button>
            </div>
        `;
        document.getElementById('loading').classList.add('hidden');
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}

// 初始化应用
const app = new ContactsApp();