"use client";

import { useUser } from "@clerk/nextjs";
import { NotificationAPIProvider } from "@notificationapi/react";
import { useEffect } from "react";

export default function NotificationProvider({ children }) {
  const { user, isLoaded } = useUser();

  useEffect(() => {
    if (user) {
      console.log(' NotificationProvider mounted for user:', user.id, user.emailAddresses?.[0]?.emailAddress);
    }
  }, [user]);

  if (!isLoaded) {
    return <>{children}</>;
  }

  if (!user) {
    return <>{children}</>;
  }

  return (
    <NotificationAPIProvider
      clientId={process.env.NEXT_PUBLIC_NOTIFICATIONAPI_CLIENT_ID}
      userId={user.id}
      userEmail={user.emailAddresses?.[0]?.emailAddress}
      customServiceWorkerPath="/notificationapi-service-worker.js"
      websocket={true}
    >
      {children}
    </NotificationAPIProvider>
  );
}
