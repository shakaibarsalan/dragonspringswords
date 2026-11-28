/**
 * DRAGON SPRING SWORDS, notifications when the team replies in the chat (support.js registers this).
 *
 * Only push: no caching, and it controls no pages (its scope is /assets/js/). A reply while a page of the
 * site is open and in front: that page shows its own card with a sound (support.js), so no system
 * notification. Otherwise a notification; clicking it opens the conversation.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

const ICON = '/assets/img/brand/icon-192.png';

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    wins.forEach((c) => c.postMessage({ type: 'ds-chat-reply' }));
    if (!d.always && wins.some((c) => c.visibilityState === 'visible' && c.focused)) return; // the open page shows it
    await self.registration.showNotification(d.title || 'Dragon Spring Swords', {
      body: d.body || 'You have a new reply.',
      icon: ICON,
      tag: d.tag || 'ds-chat',
      renotify: true,
      data: { url: d.url || '/' },
    });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const win = wins.find((c) => new URL(c.url).origin === self.location.origin);
    if (win) {
      await win.focus();
      win.postMessage({ type: 'ds-chat-open', url });
      return;
    }
    await self.clients.openWindow(url);
  })());
});
