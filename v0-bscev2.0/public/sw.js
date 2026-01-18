// public/sw.js
self.addEventListener('fetch', function(event) {
  // Empty service worker to satisfy PWA requirements
});
self.addEventListener("install", (event) => {
  console.log("[Service Worker] Installing...")
  self.skipWaiting() // Activate immediately
})

self.addEventListener("activate", (event) => {
  console.log("[Service Worker] Activating...")
  event.waitUntil(clients.claim()) // Take control of all clients immediately
})

// --- 1. HANDLE INCOMING NOTIFICATION ---
self.addEventListener("push", (event) => {
  if (!event.data) {
    console.log("[Service Worker] Push event but no data")
    return
  }

  const payload = event.data.json()
  console.log("[Service Worker] Notification received:", payload)

  const options = {
    body: payload.body,
    
    // Ensure these files exist in your public folder!
    icon: "/icon-192x192.png", 
    badge: "/badge-72x72.png", // Small monochrome icon for the status bar
    
    // ⬇️ SILENT MODE CONFIGURATION ⬇️
    vibrate: [],         // Empty array = No vibration (Prevents "Heads-up" popup on Android)
    silent: false,        // Hints to the browser to be quiet
    interaction: false,  // Tells browser this doesn't require immediate user attention
    
    // Grouping
    tag: 'announcement', // Overwrites previous msg if they stack up (keeps tray clean)
    renotify: true,     // False = Don't buzz again if the tag is the same
    
    // View Details Button (Optional, you can keep or remove)
    actions: [
      {
        action: 'explore',
        title: 'View Details',
      },
    ],

    // Pass backend URL to the click handler
    data: {
      url: payload.url || "/", 
      dateOfArrival: Date.now(),
      primaryKey: '2'
    },
  }

  event.waitUntil(self.registration.showNotification(payload.title, options))
})

// --- 2. HANDLE NOTIFICATION CLICK ---
self.addEventListener("notificationclick", (event) => {
  console.log("[Service Worker] Notification clicked. Action:", event.action)
  event.notification.close() // Close the notification

  const urlToOpen = event.notification.data?.url || "/"

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // A. If app is open, focus it
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          return client.focus().then(() => {
             if ("navigate" in client) {
               return client.navigate(urlToOpen)
             }
          })
        }
      }
      
      // B. If app is closed, open new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen)
      }
    })
  )
})