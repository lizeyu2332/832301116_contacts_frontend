// 配置后端 API 地址 - 部署时更新为您的 Render 地址
const API_BASE_URL = 'https://eight32301116-contacts-backend.onrender.com/api';

class ContactsAPI {
    static async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Request failed:', error);
            throw error;
        }
    }

    static async getContacts(search = '') {
        const endpoint = search ? `/contacts?search=${encodeURIComponent(search)}` : '/contacts';
        return this.request(endpoint);
    }

    static async getSuggestions(query) {
        if (!query.trim()) return [];
        return this.request(`/contacts/suggestions?q=${encodeURIComponent(query)}`);
    }

    static async addContact(contact) {
        return this.request('/contacts', {
            method: 'POST',
            body: JSON.stringify(contact)
        });
    }

    static async updateContact(id, contact) {
        return this.request(`/contacts/${id}`, {
            method: 'PUT',
            body: JSON.stringify(contact)
        });
    }

    static async deleteContact(id) {
        return this.request(`/contacts/${id}`, {
            method: 'DELETE'
        });
    }

    static async healthCheck() {
        return this.request('/health');
    }
}