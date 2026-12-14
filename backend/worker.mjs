import { httpServerHandler } from 'cloudflare:node';
import './dist/app.js';

export default {
  fetch: httpServerHandler({ port: 5174 }),
};
