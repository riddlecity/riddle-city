// components/WaitingClient.tsx
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  groupId: string;
  initialTeamName?: string;
  isLeader?: boolean;
  memberCount?: number;
  playerLimit?: number;
}

export default function WaitingClient({ 
  groupId, 
  initialTeamName = "Your Team",
  isLeader = false,
  memberCount: initialMemberCount = 0,
  playerLimit = 2
}: Props) {
  const router = useRouter();
  
  const [teamName, setTeamName] = useState<string>(initialTeamName);
  const [membersCount, setMembersCount] = useState<number>(initialMemberCount);
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [currentRiddleId, setCurrentRiddleId] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isRedirecting, setIsRedirecting] = useState<boolean>(false);

  // Enhanced redirect logic - handle both game start and mid-game joins
  useEffect(() => {
    if (isRedirecting) return; // Prevent multiple redirects

    if (isStarted && currentRiddleId) {
      console.log('🔄 WAITING: Game started, redirecting to current riddle:', currentRiddleId);
      setIsRedirecting(true);
      // Use window.location.href for more reliable redirect
      window.location.href = `/riddle/${currentRiddleId}`;
    }
  }, [isStarted, currentRiddleId, isRedirecting]);

  useEffect(() => {
    let cancelled = false;

    const fetchGroup = async () => {
      try {
        const response = await fetch("/api/group-status", { cache: "no-store" });
        if (!response.ok || cancelled) return;

        const group = await response.json();
        if (group.groupId !== groupId) return;

        setTeamName(String(group.team_name || "Your Team"));
        setCurrentRiddleId(String(group.current_riddle_id || ''));
        setMembersCount(group.member_count ?? 0);

        if (group.finished) {
          router.replace(`/adventure-complete/${groupId}`);
          return;
        }

        if (!group.active || !group.paid) {
          router.replace("/locations");
          return;
        }

        setIsStarted(Boolean(group.game_started));
      } catch (err) {
        console.warn("Error in fetchGroup:", err);
      }
    };

    fetchGroup();
    const interval = setInterval(fetchGroup, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [groupId, router]);

  const handleStartGame = async (): Promise<void> => {
    if (!isLeader || isStarting) return;
    
    setIsStarting(true);
    setError(null);
    
    try {
      // Countdown before starting
      for (let i = 3; i > 0; i--) {
        setCountdown(i);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      setCountdown(null);
      
      const response = await fetch('/api/start-adventure', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ groupId })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to start game');
      }
      
      if (!data.currentRiddleId) {
        throw new Error('No starting riddle found');
      }
      
      console.log('🔄 WAITING: Leader started game, redirecting to:', data.currentRiddleId);
      setIsRedirecting(true);
      window.location.href = `/riddle/${data.currentRiddleId}`;
      
    } catch (e) {
      console.error("Failed to start game:", e);
      setError(e instanceof Error ? e.message : "An unexpected error occurred");
      setIsStarting(false);
      setCountdown(null);
    }
  };

  // Show countdown if starting
  if (countdown !== null) {
    return (
      <div className="z-10 max-w-md w-full text-center space-y-6">
        <div className="text-8xl animate-pulse">{countdown}</div>
        <h1 className="text-2xl font-bold">{teamName}</h1>
        <p className="text-white/70">Starting your adventure...</p>
      </div>
    );
  }

  // Show loading state during redirect
  if (isRedirecting) {
    return (
      <div className="z-10 max-w-md w-full text-center space-y-6">
        <div className="text-6xl animate-spin">🎮</div>
        <h1 className="text-2xl font-bold">{teamName}</h1>
        <p className="text-white/70">Loading your adventure...</p>
      </div>
    );
  }

  return (
    <div className="z-10 max-w-lg w-full text-center space-y-6">
      {/* Team Info */}
      <div className="space-y-2">
        <div className="text-6xl">⏳</div>
        <h1 className="text-3xl font-bold">{teamName}</h1>
      </div>

      {/* Member Count */}
      <div className="bg-white/5 border border-white/15 rounded-2xl p-6">
        <div className="flex items-center justify-center gap-4 mb-2">
          <div className="text-3xl">👥</div>
          <div>
            <div className="text-2xl font-bold">
              {membersCount} / {playerLimit}
            </div>
            <div className="text-white/60 text-sm">Players Joined</div>
          </div>
        </div>
      </div>

      {/* Status Message */}
      <div className="space-y-4">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-300">
            {error}
          </div>
        )}

        {isStarted ? (
          <p className="text-white/70 text-lg">Loading your first riddle...</p>
        ) : isLeader ? (
          <div className="space-y-4">
            <button
              onClick={handleStartGame}
              disabled={isStarting}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 
                         hover:from-green-700 hover:to-emerald-700
                         disabled:from-gray-600 disabled:to-gray-700
                         text-white font-semibold px-8 py-4 rounded-xl
                         transition-all duration-200 shadow-lg hover:shadow-xl
                         disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              {isStarting ? "Starting..." : "🚀 Start Adventure"}
            </button>
            <p className="text-white/60 text-sm">
              As the team leader, you can start when everyone is ready.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-white/70 text-lg">Waiting for the leader to start the game</p>
            <p className="text-white/50 text-sm">The adventure will begin shortly...</p>
          </div>
        )}
      </div>

      {/* Live indicator */}
      <div className="flex justify-center space-x-1">
        <div className="w-2 h-2 bg-white/40 rounded-full animate-pulse"></div>
        <div className="w-2 h-2 bg-white/40 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
        <div className="w-2 h-2 bg-white/40 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
      </div>
    </div>
  );
}