// Vercel function for Message.exe. Everything it does is in src/lib/mailbox.ts.
import { mailbox } from '../src/lib/mailbox';

export const GET = (request: Request) => mailbox(request);
export const POST = (request: Request) => mailbox(request);
export const DELETE = (request: Request) => mailbox(request);
