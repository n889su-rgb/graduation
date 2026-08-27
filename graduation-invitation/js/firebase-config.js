/**
 * Firebase Realtime Database Cloud Engine
 * Handles persistent cloud storage for invitation configuration,
 * HD photos, ceremony timeline, music settings, and real-time guestbook wishes.
 */

const FIREBASE_DB_URL = 'https://grad-invitation-39a4d-default-rtdb.firebaseio.com';

const FirebaseService = {
  dbUrl: FIREBASE_DB_URL,

  isReady() {
    return true;
  },

  // Save full invitation configuration (including HD gallery images & music) to Firebase Cloud
  async saveCloudConfig(configData, inviteId = 'default') {
    try {
      const endpoint = `${this.dbUrl}/invitations/${inviteId}.json`;
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...configData,
          updatedAt: Date.now()
        })
      });

      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);

      // Also save as main default config
      if (inviteId !== 'default') {
        fetch(`${this.dbUrl}/invitations/default.json`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...configData,
            updatedAt: Date.now()
          })
        }).catch(() => {});
      }

      console.log('✅ Configuration & Photos successfully saved to Firebase Cloud!');
      return true;
    } catch (err) {
      console.error('Error saving config to Firebase:', err);
      return false;
    }
  },

  // Load invitation configuration from Firebase Cloud
  async loadCloudConfig(inviteId = 'default') {
    try {
      let res = await fetch(`${this.dbUrl}/invitations/${inviteId}.json`);
      if (!res.ok) return null;
      let data = await res.json();

      // If specific invite not found, fallback to default
      if (!data && inviteId !== 'default') {
        res = await fetch(`${this.dbUrl}/invitations/default.json`);
        if (res.ok) data = await res.json();
      }

      return data;
    } catch (err) {
      console.warn('Error loading cloud config from Firebase:', err);
      return null;
    }
  },

  // Save guest congratulation wish to Firebase Cloud
  async saveWish(wishData) {
    try {
      const res = await fetch(`${this.dbUrl}/wishes.json`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...wishData,
          createdAt: Date.now()
        })
      });
      const data = await res.json();
      return data ? data.name : null;
    } catch (err) {
      console.error('Error saving wish to Firebase:', err);
      return null;
    }
  },

  // Fetch all guestbook wishes from Firebase Cloud
  async fetchWishes() {
    try {
      const res = await fetch(`${this.dbUrl}/wishes.json`);
      if (!res.ok) return [];
      const data = await res.json();
      if (!data) return [];

      const wishes = [];
      for (const [key, item] of Object.entries(data)) {
        if (item) {
          wishes.push({
            id: key,
            ...item
          });
        }
      }
      // Sort newest first
      wishes.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      return wishes;
    } catch (err) {
      console.warn('Error fetching wishes from Firebase:', err);
      return [];
    }
  },

  // Like a wish in Firebase Cloud
  async likeWish(wishId, newLikesCount) {
    try {
      await fetch(`${this.dbUrl}/wishes/${wishId}/likes.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLikesCount)
      });
    } catch (e) {}
  }
};

window.FirebaseService = FirebaseService;
