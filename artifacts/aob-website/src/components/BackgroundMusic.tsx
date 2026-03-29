import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const VIDEO_ID = "-YUYLbjl7Sk";

declare global {
  interface Window {
    YT: {
      Player: new (
        el: HTMLElement,
        opts: {
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (e: { target: { playVideo(): void; unMute(): void; mute(): void; setVolume(v: number): void } }) => void;
            onStateChange?: (e: { data: number }) => void;
          };
        }
      ) => {
        playVideo(): void;
        pauseVideo(): void;
        unMute(): void;
        mute(): void;
        setVolume(v: number): void;
        isMuted(): boolean;
        destroy(): void;
      };
      PlayerState: { ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function BackgroundMusic() {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Load the YouTube IFrame API script once
    if (!document.getElementById("yt-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "yt-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }

    const initPlayer = () => {
      if (!containerRef.current) return;
      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 1,
          loop: 1,
          playlist: VIDEO_ID,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          rel: 0,
          mute: 1,
        },
        events: {
          onReady: (e) => {
            e.target.setVolume(40);
            e.target.playVideo();
            setReady(true);
          },
          onStateChange: (e) => {
            // Restart when ended (belt-and-suspenders with loop playlist)
            if (e.data === window.YT.PlayerState.ENDED) {
              playerRef.current?.playVideo();
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      playerRef.current?.destroy();
    };
  }, []);

  const toggleMute = () => {
    if (!playerRef.current) return;
    if (muted) {
      playerRef.current.unMute();
      playerRef.current.setVolume(40);
    } else {
      playerRef.current.mute();
    }
    setMuted((m) => !m);
  };

  return (
    <>
      {/* Hidden YouTube iframe container */}
      <div
        className="absolute"
        style={{ width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none", top: -9999, left: -9999 }}
      >
        <div ref={containerRef} />
      </div>

      {/* Subtle music toggle button — bottom-left corner */}
      <button
        onClick={toggleMute}
        title={muted ? "Unmute background music" : "Mute background music"}
        className={`fixed bottom-5 left-5 z-50 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-mono transition-all duration-300 backdrop-blur-sm ${
          ready
            ? "opacity-70 hover:opacity-100 cursor-pointer"
            : "opacity-0 pointer-events-none"
        } ${
          muted
            ? "border-white/10 text-white/30 bg-black/20"
            : "border-white/20 text-white/60 bg-black/30"
        }`}
      >
        {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
        <span>{muted ? "music off" : "music on"}</span>
      </button>
    </>
  );
}
