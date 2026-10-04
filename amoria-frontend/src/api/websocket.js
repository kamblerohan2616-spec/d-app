/**
 * Amoria WebSocket Service (STOMP over SockJS)
 */
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
  constructor() {
    this.client = null;
    this.connected = false;
    this.subscriptions = new Map();
  }

  connect(token, onConnectCallback) {
    if (this.client && this.connected) {
      if (onConnectCallback) onConnectCallback();
      return;
    }

    const socketUrl = import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws';

    this.client = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      connectHeaders: {
        Authorization: token ? `Bearer ${token}` : '',
      },
      debug: (str) => {
        // console.debug('[STOMP]', str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    this.client.onConnect = (frame) => {
      this.connected = true;
      console.log('Amoria real-time WebSocket connected');
      if (onConnectCallback) onConnectCallback();
    };

    this.client.onStompError = (frame) => {
      console.error('STOMP protocol error:', frame.headers['message'], frame.body);
    };

    this.client.onWebSocketClose = () => {
      this.connected = false;
    };

    this.client.activate();
  }

  subscribeToMatch(matchId, callback) {
    if (!this.client || !this.connected) return null;
    const dest = `/topic/match.${matchId}`;
    
    // Unsubscribe existing if any
    if (this.subscriptions.has(dest)) {
      this.subscriptions.get(dest).unsubscribe();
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
      this.subscriptions.forEach((sub) => sub.unsubscribe());
      this.subscriptions.clear();
      this.client.deactivate();
      this.connected = false;
    }
  }
}

export const wsService = new WebSocketService();
export default wsService;
