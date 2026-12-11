export interface MessageSender {
  id: string;
  username: string;
  displayName: string | null;
}

export interface DiscussionMessage {
  id: string;
  expoId: string;
  senderId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  sender?: MessageSender;
}

export interface CreateMessagePayload {
  content: string;
}

export type UpdateMessagePayload = Partial<CreateMessagePayload>;

export interface DeleteMessageResponse {
  message: string;
}
