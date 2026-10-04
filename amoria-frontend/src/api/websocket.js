/**
 * Amoria WebSocket Service (STOMP over SockJS)
 */
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
  constructor() {
    this.client = null;
    this.connected = false;
    this.token = null;
    this.subscriptions = new Map();
    this.statusListeners = new Set();
    this.connectionState = 'disconnected'; // 'connected' | 'connecting' | 'disconnected'
  }

  notifyStatus(status) {
    this.connectionState = status;
    this.statusListeners.forEach((listener) => {
      try {
        listener(status);
      } catch (err) {
        console.error('Error in WS status listener:', err);
      }
    });
  }

  addStatusListener(callback) {
    this.statusListeners.add(callback);
    callback(this.connected ? 'connected' : this.connectionState);
    return () => this.statusListeners.delete(callback);
  }

  connect(token, onConnectCallback) {
    if (this.client && this.connected) {
      if (token && this.token !== token) {
        // Token refreshed - reconnect with the fresh JWT token
        this.disconnect();
      } else {
        if (onConnectCallback) onConnectCallback();
        return;
      }
    }

    this.token = token;
    this.notifyStatus('connecting');
    const socketUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

    this.client = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      connectHeaders: {
        Authorization: token ? `Bearer ${token}` : '',
      },
      debug: () => {},
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    this.client.onConnect = () => {
      this.connected = true;
      this.notifyStatus('connected');
      if (onConnectCallback) onConnectCallback();
    };

    this.client.onStompError = (frame) => {
      console.warn('STOMP protocol warning/error:', frame.headers?.message);
    };

    this.client.onWebSocketClose = () => {
      this.connected = false;
      this.notifyStatus('disconnected');
    };

    this.client.activate();
  }

  updateToken(newToken) {
    if (!newToken || this.token === newToken) return;
    this.token = newToken;
    if (this.client && this.connected) {
      this.client.connectHeaders = {
        Authorization: `Bearer ${newToken}`,
      };
      // Re-activate with updated token credentials
      this.disconnect();
      this.connect(newToken);
    }
  }

  subscribeToMatch(matchId, callback) {
    if (!this.client || !this.connected) return null;
    const dest = `/topic/match.${matchId}`;

    // Prevent duplicate subscriptions
    if (this.subscriptions.has(dest)) {
      try {
        this.subscriptions.get(dest).unsubscribe();
      } catch (e) {
        console.debug('Subscription teardown:', e);
      }
      this.subscriptions.delete(dest);
    }

    const sub = this.client.subscribe(dest, (message) => {
      try {
        const payload = JSON.parse(message.body);
        callback(payload);
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    });

    this.subscriptions.set(dest, sub);
    return sub;
  }

  sendMessage(matchId, messagePayload) {
    if (!this.client || !this.connected) {
      console.warn('STOMP client not connected. Falling back to HTTP.');
      return false;
    }

    this.client.publish({
      destination: `/app/chat.sendMessage/${matchId}`,
      body: JSON.stringify(messagePayload),
    });
    return true;
  }

  disconnect() {
    if (this.client) {
      this.subscriptions.forEach((sub) => {
        try { sub.unsubscribe(); } catch (_) {}
      });
      this.subscriptions.clear();
      try { this.client.deactivate(); } catch (_) {}
      this.client = null;
      this.connected = false;
      this.token = null;
    }
  }
}

export const wsService = new WebSocketService();
export default wsService;
