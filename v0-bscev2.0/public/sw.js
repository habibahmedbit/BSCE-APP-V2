// public/sw.js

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
    icon: "/icon.png", 
    badge: "/badge.png",       
    vibrate: [100, 50, 100],
    
    // IMPORTANT: Pass the URL from backend to the notification
    data: {
      url: payload.url || "/", // Default to home if no URL provided
    },
  }

  event.waitUntil(self.registration.showNotification(payload.title, options))
})

// --- 2. HANDLE NOTIFICATION CLICK ---
self.addEventListener("notificationclick", (event) => {
  console.log("[Service Worker] Notification clicked")
  event.notification.close() // Close the notification

  // Retrieve the URL we saved earlier
  const urlToOpen = event.notification.data?.url || "/"

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      // A. If the app is already open, focus it and navigate to the link
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          return client.focus().then(() => {
             // If supported, navigate the existing tab to the new URL
             if ("navigate" in client) {
                return client.navigate(urlToOpen)
             }
          })
        }
      }
      
      // B. If app is not open, open a new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen)
      }
    })
  )
})