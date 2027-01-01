import React, { useEffect, useRef, useState } from 'react';
import { Volume2, Square, RotateCcw, Sparkles, FileText, Loader2 } from 'lucide-react';
import { fetchGeminiTtsUrl, speakBrowserEnglish, stopBrowserSpeech } from '../services/api';

interface AudioListenPlayerProps {
  title: string;
  script: string;
  voice?: 'Kore' | 'Puck' | 'Zephyr' | 'Charon';
  allowTranscript: boolean;
}

export const AudioListenPlayer: React.FC<AudioListenPlayerProps> = ({
  title,
  script,
  voice = 'Kore',
  allowTranscript,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadingAiAudio, setLoadingAiAudio] = useState(false);
  const [speed, setSpeed] = useState<0.85 | 1.0>(1.0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setAudioUrl(null);
    setAiError(null);
    setShowTranscript(false);
    setIsPlaying(false);
    stopBrowserSpeech();
    return () => {
      stopBrowserSpeech();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [script]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const handleStop = () => {
    stopBrowserSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
  };

  const handlePlayBrowser = async () => {
    handleStop();
    setIsPlaying(true);
    await speakBrowserEnglish(script, speed);
    setIsPlaying(false);
  };

  const handlePlayGeminiStudio = async () => {
    handleStop();
    setAiError(null);

    if (audioUrl && audioRef.current) {
      audioRef.current.playbackRate = speed;
      setIsPlaying(true);
      try {
        await audioRef.current.play();
      } catch {
        setIsPlaying(false);
      }
      return;
    }

    setLoadingAiAudio(true);
    try {
      const url = await fetchGeminiTtsUrl(
        script,
        voice,
        'Warm, articulate English teacher reading clearly for Grade 9 listening exam'
      );
      setAudioUrl(url);
      setTimeout(async () => {
        if (audioRef.current) {
          audioRef.current.playbackRate = speed;
          setIsPlaying(true);
          try {
            await audioRef.current.play();
          } catch {
            setIsPlaying(false);
          }
        }
      }, 60);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Không thể tạo giọng AI, em hãy dùng nút Nghe nhanh nhé.');
    } finally {
      setLoadingAiAudio(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-sky-700">Bài nghe tiếng Anh · Audio Track</div>
          <h3 className="text-lg font-bold text-slate-900 font-display">{title}</h3>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto">
          <button
            type="button"
            onClick={() => setSpeed(0.85)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              speed === 0.85 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            0.85x Chậm
          </button>
          <button
            type="button"
            onClick={() => setSpeed(1.0)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              speed === 1.0 ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1.0x Chuẩn
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handlePlayGeminiStudio}
          disabled={loadingAiAudio}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
        >
          {loadingAiAudio ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>{loadingAiAudio ? 'Đang tải giọng AI...' : 'Nghe giọng AI chuẩn'}</span>
        </button>

        <button
          type="button"
          onClick={handlePlayBrowser}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
        >
          <Volume2 className="w-4 h-4 text-sky-600" />
          <span>Nghe nhanh</span>
        </button>

        {isPlaying && (
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
          >
            <Square className="w-4 h-4" />
            <span>Dừng</span>
          </button>
        )}

        {audioUrl && (
          <button
            type="button"
            onClick={() => {
              if (audioRef.current) {
                audioRef.current.currentTime = 0;
                audioRef.current.play();
                setIsPlaying(true);
              }
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-xl transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Nghe lại</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowTranscript((prev) => !prev)}
          className="ml-auto inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-sky-700 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          <span>
            {showTranscript
              ? 'Ẩn lời thoại'
              : allowTranscript
              ? 'Xem lời thoại (Transcript)'
              : 'Gợi ý lời thoại'}
          </span>
        </button>
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          controls
          onPlay={() => setIsPlaying(true)}
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
          className="mt-4 w-full h-10"
        />
      )}

      {aiError && <p className="mt-3 text-xs text-amber-700">{aiError}</p>}

      {showTranscript && (
        <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500 mb-1.5">Lời thoại bài nghe (Transcript)</div>
          <p className="text-sm text-slate-700 leading-relaxed">{script}</p>
        </div>
      )}
    </div>
  );
};
