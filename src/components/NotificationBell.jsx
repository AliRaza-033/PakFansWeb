"use client";

import { useEffect } from "react";
import {
  NotificationPopup,
} from "@notificationapi/react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotificationBell() {
  useEffect(() => {
    // Small delay to ensure NotificationAPI is initialized
    const timer = setTimeout(() => {
      console.log(' NotificationBell mounted');
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <NotificationPopup
      renderer={(props) => (
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          onClick={props?.openPopup}
        >
          <Bell className="h-5 w-5" />
          {props?.count > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-xs text-white flex items-center justify-center">
              {props.count}
            </span>
          )}
        </Button>
      )}
    />
  );
}
