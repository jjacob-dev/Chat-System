import { Component, OnInit } from '@angular/core';
import { SocketService } from '../../services/socket.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Group {
  id: string;
  name: string;
  channels: Channel[];
}

interface Channel {
  id: string;
  name: string;
  groupId: string;
}

interface Message {
  username: string;
  message: string;
  channelId: string;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
})
export class Chat implements OnInit {
  groups: Group[] = [
    {
      id: 'group1',
      name: 'Group 1',
      channels: [
        { id: 'channel1', name: 'Channel 1', groupId: 'group1' },
        { id: 'channel2', name: 'Channel 2', groupId: 'group1' },
      ],
    },
    {
      id: 'group2',
      name: 'Group 2',
      channels: [
        { id: 'channel1', name: 'Channel 1', groupId: 'group2' },
        { id: 'channel2', name: 'Channel 2', groupId: 'group2' },
      ],
    },
  ];

  channels: Channel[] = [];
  selectedGroup: Group | null = null;
  selectedChannel: Channel | null = null;

  messages: Message[] = [];
  message = '';
  user = { username: 'super' };

  constructor(private socketService: SocketService) {}

  ngOnInit() {
    if (this.groups.length) {
      this.selectGroup(this.groups[0].id);
    }

    this.socketService.onMessage().subscribe((msg) => {
      if (this.selectedChannel && msg.channelId === this.selectedChannel.id) {
        this.messages.push(msg);
      }
    });
  }

  selectGroup(groupId: string) {
    this.selectedGroup = this.groups.find((g) => g.id === groupId) || null;
    if (this.selectedGroup) {
      this.channels = this.selectedGroup.channels;
      this.selectedChannel = this.channels[0] || null;
      this.messages = [];
      if (this.selectedChannel) {
        this.socketService.joinChannel(this.selectedChannel.id);
      }
    } else {
      this.channels = [];
      this.selectedChannel = null;
      this.messages = [];
    }
  }

  selectChannel(channelId: string) {
    this.selectedChannel = this.channels.find((c) => c.id === channelId) || null;
    if (this.selectedChannel) {
      this.messages = [];
      this.socketService.joinChannel(this.selectedChannel.id);
    }
  }

  sendMessage() {
    if (!this.message.trim() || !this.selectedChannel) return;

    this.socketService.sendMessage(this.message, this.user.username, this.selectedChannel.id);

    this.messages.push({
      username: 'You',
      message: this.message,
      channelId: this.selectedChannel.id,
    });

    this.message = '';
  }
}
