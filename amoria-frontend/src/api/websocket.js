/**
 * Let's Meet WebSocket Service (STOMP over SockJS)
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
    const socketUrl = import.meta.env.VITE_WS_URL || (typeof window !== 'undefined' ? `${window.location.origin}/ws` : '/ws');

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
      this.subscriptions.clear();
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

  subscribe(destination, callback) {
    if (!this.client || !this.connected || !this.client.connected) return null;

    // Prevent duplicate subscriptions to the same destination
    if (this.subscriptions.has(destination)) {
      try {
        const existing = this.subscriptions.get(destination);
        if (existing?.unsubscribe) existing.unsubscribe();
      } catch (e) {
        console.debug('Subscription teardown:', e);
      }
      this.subscriptions.delete(destination);
    }

    try {
      if (!this.client || !this.client.connected) return null;
      const stompSub = this.client.subscribe(destination, (message) => {
        try {
          const payload = JSON.parse(message.body);
          callback(payload);
        } catch (err) {
          console.error('Error parsing WebSocket message from', destination, err);
        }
      });

      const managedSub = {
        id: stompSub.id,
        unsubscribe: () => {
          try {
            stompSub.unsubscribe();
          } catch (_) {}
          if (this.subscriptions.get(destination) === managedSub) {
            this.subscriptions.delete(destination);
          }
        },
      };

      this.subscriptions.set(destination, managedSub);
      return managedSub;
    } catch (err) {
      console.debug('Subscription deferred:', destination, err);
      return null;
    }
  }

  unsubscribe(destination) {
    if (this.subscriptions.has(destination)) {
      try {
        const sub = this.subscriptions.get(destination);
        if (sub?.unsubscribe) sub.unsubscribe();
      } catch (e) {
        console.debug('Error unsubscribing:', e);
      }
      this.subscriptions.delete(destination);
    }
  }

  send(destination, messagePayload) {
    if (!this.client || !this.connected) {
      console.warn('STOMP client not connected for send to', destination);
      return false;
    }

    try {
      this.client.publish({
        destination,
        body: typeof messagePayload === 'string' ? messagePayload : JSON.stringify(messagePayload),
      });
      return true;
    } catch (err) {
      console.error('Failed to publish STOMP frame:', err);
      return false;
    }
  }

  publish(options) {
    if (!this.client || !this.connected) {
      return false;
    }
    try {
      this.client.publish(options);
      return true;
    } catch (err) {
      console.error('Failed to publish options:', err);
      return false;
    }
  }

  subscribeToMatch(matchId, callback) {
    return this.subscribe(`/topic/match.${matchId}`, callback);
  }

  sendMessage(matchId, messagePayload) {
    return this.send(`/app/chat.sendMessage/${matchId}`, messagePayload);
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
