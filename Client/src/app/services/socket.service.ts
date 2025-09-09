import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket;

  constructor() {
    this.socket = io('http://localhost:3000');
  }

  joinChannel(channelId: string) {
    this.socket.emit('chat:join', { channelId });
  }

  sendMessage(message: string, username: string, channelId: string) {
    this.socket.emit('chat:message', { message, username, channelId });
  }

  onMessage(): Observable<{ message: string; username: string; channelId: string }> {
    return new Observable((observer) => {
      this.socket.on(
        'chat:message',
        (data: { message: string; username: string; channelId: string }) => {
          observer.next(data);
        }
      );
    });
  }
}
