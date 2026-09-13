export function subscribeToSensorData() {
  // Diaktifkan setelah konfigurasi dan format data Firebase final tersedia.
  return () => {}
}

export function isFirebaseConfigured() {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_DATABASE_URL &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID,
  )
}
