import { getSupabase } from "../lib/supabase";

export type RealtimeStatus = "connecting" | "connected" | "fallback_polling" | "disconnected";

export interface RealtimeMessage {
  id: string;
  channelId: string;
  senderName: string;
  senderEmail: string;
  senderAvatar: string;
  senderIsPremium: boolean;
  senderIsAdmin?: boolean;
  content: string;
  timestamp: string;
  reactions?: any[];
  files?: any[];
}

export class RealtimeService {
  private static instance: RealtimeService;
  private channel: any = null;
  private status: RealtimeStatus = "disconnected";
  private listeners: Set<(status: RealtimeStatus) => void> = new Set();
  private messageCallbacks: Set<(msg: RealtimeMessage) => void> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectTimer: any = null;

  private constructor() {
    // Listen for window online/offline events for auto-healing
    if (typeof window !== "undefined") {
      window.addEventListener("online", () => this.handleNetworkRecovery());
      window.addEventListener("offline", () => this.setStatus("disconnected"));
    }
  }

  public static getInstance(): RealtimeService {
    if (!RealtimeService.instance) {
      RealtimeService.instance = new RealtimeService();
    }
    return RealtimeService.instance;
  }

  public getStatus(): RealtimeStatus {
    return this.status;
  }

  public onStatusChange(callback: (status: RealtimeStatus) => void): () => void {
    this.listeners.add(callback);
    callback(this.status);
    return () => this.listeners.delete(callback);
  }

  public onMessage(callback: (msg: RealtimeMessage) => void): () => void {
    this.messageCallbacks.add(callback);
    return () => this.messageCallbacks.delete(callback);
  }

  private setStatus(newStatus: RealtimeStatus) {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.listeners.forEach(cb => cb(newStatus));
    }
  }

  public initCommunityChannel(channelId: string) {
    if (typeof window === "undefined") return;

    // Clean up previous channel if exists
    this.leaveChannel();

    this.setStatus("connecting");

    try {
      const supabase = getSupabase();
      if (!supabase) {
        this.setStatus("fallback_polling");
        return;
      }

      // Safe channel subscription with error handling
      const channelName = `community_room_${channelId || "general"}`;
      this.channel = supabase.channel(channelName, {
        config: {
          broadcast: { self: true },
          presence: { key: channelId }
        }
      });

      // Listen for database inserts if published
      this.channel
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "community_messages" },
          (payload: any) => {
            if (payload && payload.new) {
              const msg: RealtimeMessage = {
                id: payload.new.id || `realtime-${Date.now()}`,
                channelId: payload.new.channel_id || channelId,
                senderName: payload.new.sender_name || "Candidate",
                senderEmail: payload.new.sender_email || "guest@ptcielts.com",
                senderAvatar: payload.new.sender_avatar || "U",
                senderIsPremium: !!payload.new.sender_is_premium,
                senderIsAdmin: !!payload.new.sender_is_admin,
                content: payload.new.content || "",
                timestamp: payload.new.created_at || new Date().toISOString()
              };
              this.messageCallbacks.forEach(cb => cb(msg));
            }
          }
        )
        .on("broadcast", { event: "new_message" }, (payload: any) => {
          if (payload && payload.payload) {
            this.messageCallbacks.forEach(cb => cb(payload.payload));
          }
        })
        .subscribe((status: string, err: any) => {
          if (status === "SUBSCRIBED") {
            this.reconnectAttempts = 0;
            this.setStatus("connected");
          } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
            // Log cleanly without throwing uncaught WebSocket exceptions
            console.log(`[Realtime] Channel status: ${status}. Activating HTTP delta sync fallback.`);
            this.handleConnectionFailure();
          }
        });
    } catch (err) {
      console.log("[Realtime] Initialization intercepted:", err);
      this.handleConnectionFailure();
    }
  }

  private handleConnectionFailure() {
    this.setStatus("fallback_polling");
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const backoffMs = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
      if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
      this.reconnectTimer = setTimeout(() => {
        if (this.status === "fallback_polling") {
          console.log(`[Realtime] Reconnection attempt ${this.reconnectAttempts}...`);
          this.initCommunityChannel("general");
        }
      }, backoffMs);
    }
  }

  private handleNetworkRecovery() {
    console.log("[Realtime] Network re-established. Attempting channel re-subscription...");
    this.reconnectAttempts = 0;
    this.initCommunityChannel("general");
  }

  public broadcastMessage(msg: RealtimeMessage) {
    if (this.channel && this.status === "connected") {
      try {
        this.channel.send({
          type: "broadcast",
          event: "new_message",
          payload: msg
        });
      } catch (err) {
        console.log("[Realtime] Broadcast trigger bypassed:", err);
      }
    }
  }

  public leaveChannel() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.channel) {
      try {
        const supabase = getSupabase();
        if (supabase) {
          supabase.removeChannel(this.channel);
        }
      } catch (err) {
        // Silently catch cleanup error
      }
      this.channel = null;
    }
    this.setStatus("disconnected");
  }
}

export const realtimeService = RealtimeService.getInstance();
