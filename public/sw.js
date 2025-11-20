/**
 * Service Worker for Poker Theory Trainer
 * Handles push notifications and offline functionality
 */

const CACHE_NAME = 'poker-trainer-v1';
const LESSON_CACHE = 'poker-lessons-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/sounds/correct-answer.mp3',
  '/sounds/wrong-answer.mp3',
  '/sounds/xp-earn.mp3',
  '/sounds/level-up.mp3',
  '/sounds/achievement-unlock.mp3',
  '/sounds/lesson-complete.mp3',
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Cache lesson data
  if (url.pathname.includes('/data/lessons.json') || url.pathname.includes('/data/skills.json')) {
    event.respondWith(
      caches.open(LESSON_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) {
          // Return cached, but also update in background
          fetch(request).then((response) => {
            if (response.ok) {
              cache.put(request, response.clone());
            }
          });
          return cached;
        }
        const response = await fetch(request);
        if (response.ok) {
          cache.put(request, response.clone());
        }
        return response;
      })
    );
    return;
  }

  // Cache static assets
  if (request.destination === 'image' || request.destination === 'audio') {
    event.respondWith(
      caches.match(request).then((response) => {
        return response || fetch(request).then((fetchResponse) => {
          if (fetchResponse.ok) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, fetchResponse.clone());
            });
          }
          return fetchResponse;
        });
      })
    );
    return;
  }

  // Network first for API calls
  event.respondWith(
    fetch(request)
      .then((response) => {
        // Cache successful responses
        if (response.ok && request.method === 'GET') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // Fallback to cache if network fails
        return caches.match(request);
      })
  );
});

// Push event - handle push notifications
self.addEventListener('push', (event) => {
  let notificationData = {
    title: 'Poker Theory Trainer',
    body: 'You have a new notification',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: 'poker-trainer',
    data: {},
  };

  if (event.data) {
    try {
      const data = event.data.json();
      notificationData = {
        ...notificationData,
        ...data,
      };
    } catch (e) {
      notificationData.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(notificationData.title, {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      tag: notificationData.tag,
      data: notificationData.data,
      vibrate: [200, 100, 200],
      requireInteraction: false,
      actions: [
        {
          action: 'open',
          title: 'Open App',
        },
        {
          action: 'dismiss',
          title: 'Dismiss',
        },
      ],
    })
  );
});

// Notification click event - handle user interaction
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const action = event.action || event.notification.data?.action || 'open';
  const data = event.notification.data || {};

  let url = '/';

  // Determine URL based on notification type
  switch (data.type) {
    case 'streak_saver':
    case 'lesson_reminder':
      url = '/learn';
      break;
    case 'daily_challenge':
      url = '/';
      break;
    case 'league_update':
      url = '/progress';
      break;
    case 'achievement_earned':
      url = '/profile?tab=achievements';
      break;
    default:
      url = '/';
  }

  if (action === 'open' || action === '') {
    event.waitUntil(
      clients
        .matchAll({
          type: 'window',
          includeUncontrolled: true,
        })
        .then((clientList) => {
          // If app is already open, focus it
          for (let i = 0; i < clientList.length; i++) {
            const client = clientList[i];
            if (client.url === url && 'focus' in client) {
              return client.focus();
            }
          }
          // Otherwise, open new window
          if (clients.openWindow) {
            return clients.openWindow(url);
          }
        })
    );
  }
});

// Message event - handle messages from main app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

