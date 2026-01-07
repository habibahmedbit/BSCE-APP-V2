export async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    console.log("[v0] Service workers are not supported")
    return null
  }

  try {
    const registration = await navigator.serviceWorker.register("/sw.js")
    console.log("[v0] Service worker registered")
    return registration
  } catch (error) {
    console.error("[v0] Service worker registration failed:", error)
    return null
  }
}

export async function subscribeToPushNotifications(registration: ServiceWorkerRegistration) {
  try {
    const permission = await Notification.requestPermission()

    if (permission !== "granted") {
      console.log("[v0] Notification permission denied")
      return null
    }

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
          "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U",
      ),
    })

    return subscription
  } catch (error) {
    console.error("[v0] Failed to subscribe to push notifications:", error)
    return null
  }
}

export function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/")

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export async function sendNotificationToServer(subscription: PushSubscription) {
  try {
    // for laptop usehttps://bsce-app-v2-0-backend.onrender.com/api/subscribe
    const response = await fetch("https://bsce-app-v2-0-backend.onrender.com", {
      method: "POST",
      body: JSON.stringify(subscription),
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      console.error("Backend error:", response.statusText)
      return false
    }

    return true
  } catch (error) {
    console.error("Network error sending to server:", error)
    return false
  }
}