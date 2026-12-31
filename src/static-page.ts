import { connectHeader } from './header.js';
import { getLocalStorage } from './storage.js';

connectHeader(getLocalStorage());
