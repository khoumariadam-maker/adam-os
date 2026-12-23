// What a message is, for both sides of the mailbox.

export const MESSAGE_MAX = 1000;
export const NAME_MAX = 80;

export interface StoredMessage {
  id: string;
  /** When it arrived (ms epoch). */
  at: number;
  text: string;
  /** Missing when the sender stayed anonymous. */
  name?: string;
}
