import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

// Echo setup (optional). Requires laravel-echo + pusher-js and VITE_* envs.
const key = import.meta.env.VITE_PUSHER_APP_KEY;
if (key) {
  window.Pusher = Pusher;
  window.Echo = new Echo({
    broadcaster: 'pusher',
    key,
    wsHost: import.meta.env.VITE_PUSHER_HOST || window.location.hostname,
    wsPort: Number(import.meta.env.VITE_PUSHER_PORT || 6001),
    wssPort: Number(import.meta.env.VITE_PUSHER_PORT || 6001),
    forceTLS: false,
    disableStats: true,
  });
}
