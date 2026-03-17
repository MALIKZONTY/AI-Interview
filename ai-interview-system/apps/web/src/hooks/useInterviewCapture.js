import { useEffect, useRef, useState, useCallback } from 'react';

// Handles camera + microphone access and browser speech recognition (if available).
// TODO: When ML backend is ready, send captured audio/video or derived features to Python service.
export function useInterviewCapture({ autoStart = false } = {}) {
  const videoRef = useRef(null);
  const recognitionRef = useRef(null);
  const streamRef = useRef(null);

  const [isReady, setIsReady] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');

  const stopAll = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const start = useCallback(async () => {
    setError('');
    setTranscript('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setError('Speech recognition is not supported in this browser.');
        setIsRunning(true);
        setIsReady(true);
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.continuous = true;

      recognition.onresult = (event) => {
        let text = '';
        for (let i = 0; i < event.results.length; i += 1) {
          text += event.results[i][0].transcript + ' ';
        }
        setTranscript(text.trim());
      };

      recognition.onerror = (e) => {
        setError(e.error || 'Speech recognition error');
      };

      recognition.onend = () => {
        // We keep video stream running; lifecycle is controlled by the interview page.
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRunning(true);
      setIsReady(true);
    } catch (err) {
      setError(err.message || 'Failed to access camera/microphone.');
      stopAll();
    }
  }, [stopAll]);

  useEffect(() => {
    if (autoStart) {
      start();
    }
    return () => {
      stopAll();
    };
  }, [autoStart, start, stopAll]);

  return {
    videoRef,
    transcript,
    isReady,
    isRunning,
    error,
    startCapture: start,
    stopCapture: stopAll,
    setTranscript,
  };
}

