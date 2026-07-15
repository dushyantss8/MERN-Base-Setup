/**
 * Domain event stubs — emit/subscribe for decoupled side effects.
 * Example: user.registered → send welcome email, analytics, etc.
 */
import EventEmitter from 'events';
import logger from '../utils/logger.js';

class AppEvents extends EventEmitter {}

const appEvents = new AppEvents();

appEvents.on('error', (err) => {
  logger.error('Event emitter error', { message: err.message });
});

export const EVENTS = Object.freeze({
  USER_REGISTERED: 'user.registered',
  USER_LOGGED_IN: 'user.logged_in',
  PASSWORD_RESET: 'password.reset',
});

export default appEvents;
