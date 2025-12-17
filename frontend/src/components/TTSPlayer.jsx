import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, Settings, Download, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TTSPlayer = ({ postId, title, content }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [ttsSettings, setTtsSettings] = useState({
    voice: 'en-US-Neural2-F',
    speed: 1.0,
    auto_play: false,
    language: 'en'
  });

  const speechSynthesis = useRef(null);
  const utteranceRef = useRef(null);
  const { user } = useAuth();

  // Language and voice mapping
  const languageVoices = {
    en: [
      { value: 'en-US-Neural2-F', name: 'English (US) - Female', lang: 'en-US' },
      { value: 'en-US-Neural2-D', name: 'English (US) - Male', lang: 'en-US' },
      { value: 'en-GB-Neural2-F', name: 'English (UK) - Female', lang: 'en-GB' },
      { value: 'en-GB-Neural2-B', name: 'English (UK) - Male', lang: 'en-GB' },
      { value: 'en-AU-Neural2-F', name: 'English (Australia) - Female', lang: 'en-AU' },
    ],
    hi: [
      { value: 'hi-IN-Neural2-A', name: 'Hindi - Female', lang: 'hi-IN' },
      { value: 'hi-IN-Neural2-D', name: 'Hindi - Male', lang: 'hi-IN' },
    ],
    ur: [
      { value: 'ur-PK-Neural2-A', name: 'Urdu - Female', lang: 'ur-PK' },
      { value: 'ur-PK-Neural2-D', name: 'Urdu - Male', lang: 'ur-PK' },
    ],
    es: [
      { value: 'es-ES-Neural2-F', name: 'Spanish - Female', lang: 'es-ES' },
      { value: 'es-ES-Neural2-B', name: 'Spanish - Male', lang: 'es-ES' },
    ],
    fr: [
      { value: 'fr-FR-Neural2-A', name: 'French - Female', lang: 'fr-FR' },
      { value: 'fr-FR-Neural2-B', name: 'French - Male', lang: 'fr-FR' },
    ],
    de: [
      { value: 'de-DE-Neural2-F', name: 'German - Female', lang: 'de-DE' },
      { value: 'de-DE-Neural2-B', name: 'German - Male', lang: 'de-DE' },
    ],
    ar: [
      { value: 'ar-XA-Wavenet-B', name: 'Arabic - Male', lang: 'ar-XA' },
    ],
    bn: [
      { value: 'bn-IN-Wavenet-A', name: 'Bengali - Female', lang: 'bn-IN' },
    ],
    pa: [
      { value: 'pa-IN-Standard-A', name: 'Punjabi - Female', lang: 'pa-IN' },
    ],
    ta: [
      { value: 'ta-IN-Wavenet-A', name: 'Tamil - Female', lang: 'ta-IN' },
    ],
    te: [
      { value: 'te-IN-Standard-A', name: 'Telugu - Female', lang: 'te-IN' },
    ],
    mr: [
      { value: 'mr-IN-Neural2-A', name: 'Marathi - Female', lang: 'mr-IN' },
    ],
    gu: [
      { value: 'gu-IN-Standard-A', name: 'Gujarati - Female', lang: 'gu-IN' },
    ],
    kn: [
      { value: 'kn-IN-Standard-A', name: 'Kannada - Female', lang: 'kn-IN' },
    ],
    ml: [
      { value: 'ml-IN-Standard-A', name: 'Malayalam - Female', lang: 'ml-IN' },
    ],
    or: [
      { value: 'or-IN-Standard-A', name: 'Odia - Female', lang: 'or-IN' },
    ]
  };

  const languages = {
    en: { name: 'English', flag: '🇺🇸' },
    hi: { name: 'Hindi', flag: '🇮🇳' },
    ur: { name: 'Urdu', flag: '🇵🇰' },
    es: { name: 'Spanish', flag: '🇪🇸' },
    fr: { name: 'French', flag: '🇫🇷' },
    de: { name: 'German', flag: '🇩🇪' },
    ar: { name: 'Arabic', flag: '🇸🇦' },
    bn: { name: 'Bengali', flag: '🇧🇩' },
    pa: { name: 'Punjabi', flag: '🇮🇳' },
    ta: { name: 'Tamil', flag: '🇮🇳' },
    te: { name: 'Telugu', flag: '🇮🇳' },
    mr: { name: 'Marathi', flag: '🇮🇳' },
    gu: { name: 'Gujarati', flag: '🇮🇳' },
    kn: { name: 'Kannada', flag: '🇮🇳' },
    ml: { name: 'Malayalam', flag: '🇮🇳' },
    or: { name: 'Odia', flag: '🇮🇳' }
  };

  // Load TTS settings and available voices
  useEffect(() => {
    if (user) {
      fetchTtsSettings();
    }
    loadBrowserVoices();
  }, [user]);

  const loadBrowserVoices = () => {
    if ('speechSynthesis' in window) {
      // Wait for voices to be loaded
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setAvailableVoices(voices);
      } else {
        window.speechSynthesis.onvoiceschanged = () => {
          setAvailableVoices(window.speechSynthesis.getVoices());
        };
      }
    }
  };

  const fetchTtsSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/tts-settings', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const settings = await response.json();
        setTtsSettings(settings);
      }
    } catch (error) {
      console.error('Error fetching TTS settings:', error);
    }
  };

  const saveTtsSettings = async (newSettings) => {
    if (!user) return;
    
    try {
      const token = localStorage.getItem('token');
      await fetch('/api/tts-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newSettings)
      });
    } catch (error) {
      console.error('Error saving TTS settings:', error);
    }
  };

  const speakText = async () => {
    if (isPlaying) {
      stopSpeech();
      return;
    }

    setIsLoading(true);
    
    try {
      if ('speechSynthesis' in window) {
        speechSynthesis.current = window.speechSynthesis;
        
        // Cancel any ongoing speech
        speechSynthesis.current.cancel();

        const textToSpeak = `${title}. ${content}`;
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        
        // Set voice properties
        utterance.rate = ttsSettings.speed;
        utterance.pitch = 1;
        utterance.volume = 1;

        // Set language
        utterance.lang = languageVoices[ttsSettings.language]?.[0]?.lang || 'en-US';

        // Try to find matching voice
        const voices = availableVoices;
        const selectedVoice = voices.find(voice => {
          // First try exact match
          if (voice.name === ttsSettings.voice) return true;
          // Then try language match
          if (voice.lang.startsWith(ttsSettings.language)) return true;
          // Finally try voice name contains
          return voice.name.includes(ttsSettings.voice);
        });
        
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }

        utteranceRef.current = utterance;

        // Event listeners
        utterance.onstart = () => {
          setIsPlaying(true);
          setIsLoading(false);
          toast.success(`Started reading in ${languages[ttsSettings.language]?.name || 'English'}`);
        };

        utterance.onend = () => {
          setIsPlaying(false);
          toast.success('Finished reading post');
          savePlaybackHistory();
        };

        utterance.onerror = (event) => {
          console.error('Speech synthesis error:', event);
          setIsPlaying(false);
          setIsLoading(false);
          toast.error('Error reading post. Please try a different voice.');
        };

        // Start speaking
        speechSynthesis.current.speak(utterance);
      } else {
        toast.error('Text-to-Speech is not supported in your browser. Please use Chrome, Edge, or Safari.');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error with speech synthesis:', error);
      toast.error('Error starting speech');
      setIsLoading(false);
    }
  };

  const stopSpeech = () => {
    if (speechSynthesis.current) {
      speechSynthesis.current.cancel();
      setIsPlaying(false);
      toast.info('Stopped reading');
    }
  };

  const savePlaybackHistory = async () => {
    if (!user) return;
    
    try {
      const token = localStorage.getItem('token');
      await fetch('/api/tts-history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          post_id: postId,
          duration: 0,
          language: ttsSettings.language
        })
      });
    } catch (error) {
      console.error('Error saving playback history:', error);
    }
  };

  const downloadAudio = async () => {
    // For actual audio download, you'd need a TTS API service
    toast('Audio download feature requires TTS API service integration', { 
      icon: '🔊',
      duration: 4000 
    });
  };

  const handleSettingsChange = (key, value) => {
    const newSettings = { ...ttsSettings, [key]: value };
    
    // If language changed, reset voice to first voice of that language
    if (key === 'language') {
      const languageVoice = languageVoices[value]?.[0];
      if (languageVoice) {
        newSettings.voice = languageVoice.value;
      }
    }
    
    setTtsSettings(newSettings);
    saveTtsSettings(newSettings);
  };

  const getCurrentLanguageVoices = () => {
    return languageVoices[ttsSettings.language] || languageVoices.en;
  };

  return (
    <div className="tts-player bg-gray-900 border border-gray-700 rounded-lg p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Volume2 size={20} className="text-blue-400" />
          Listen to this post
        </h3>
        
        <div className="flex items-center gap-2">
          <button
            onClick={downloadAudio}
            className="p-2 text-gray-400 hover:text-blue-400 transition-colors rounded-lg hover:bg-gray-800"
            title="Download Audio"
          >
            <Download size={18} />
          </button>
          
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 transition-colors rounded-lg ${
              showSettings ? 'text-blue-400 bg-gray-800' : 'text-gray-400 hover:text-blue-400 hover:bg-gray-800'
            }`}
            title="TTS Settings"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-gray-800 p-3 rounded-lg mb-3 border border-gray-700">
          <h4 className="font-medium text-white mb-3">Speech Settings</h4>
          
          <div className="space-y-4">
            {/* Language Selection */}
            <div>
              <label className=" text-sm font-medium mb-2 text-gray-300 flex items-center gap-2">
                <Globe size={16} />
                Language
              </label>
              <select
                value={ttsSettings.language}
                onChange={(e) => handleSettingsChange('language', e.target.value)}
                className="w-full p-2 border border-gray-600 rounded-md text-sm bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {Object.entries(languages).map(([code, lang]) => (
                  <option key={code} value={code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Voice Selection */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-300">Voice</label>
              <select
                value={ttsSettings.voice}
                onChange={(e) => handleSettingsChange('voice', e.target.value)}
                className="w-full p-2 border border-gray-600 rounded-md text-sm bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {getCurrentLanguageVoices().map(voice => (
                  <option key={voice.value} value={voice.value}>
                    {voice.name}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Speed Control */}
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-300">
                Speed: {ttsSettings.speed}x
              </label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={ttsSettings.speed}
                onChange={(e) => handleSettingsChange('speed', parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>0.5x Slower</span>
                <span>2x Faster</span>
              </div>
            </div>
            
            {/* Auto-play Setting */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoPlay"
                checked={ttsSettings.auto_play}
                onChange={(e) => handleSettingsChange('auto_play', e.target.checked)}
                className="rounded accent-blue-500"
              />
              <label htmlFor="autoPlay" className="text-sm text-gray-300">
                Auto-play when opening post
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Player Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={speakText}
          disabled={isLoading}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            isPlaying 
              ? 'bg-red-500 hover:bg-red-600 text-white' 
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : isPlaying ? (
            <Pause size={16} />
          ) : (
            <Play size={16} />
          )}
          {isPlaying ? 'Pause' : isLoading ? 'Loading...' : 'Listen'}
        </button>

        <div className="flex-1">
          <div className="text-sm text-gray-400 mb-1 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></span>
            {isPlaying ? 
              `Now reading in ${languages[ttsSettings.language]?.name || 'English'}...` : 
              `Ready to read in ${languages[ttsSettings.language]?.name || 'English'}`
            }
          </div>
          <div className="w-full bg-gray-700 rounded-full h-1">
            <div 
              className={`bg-blue-500 h-1 rounded-full transition-all duration-300 ${
                isPlaying ? 'w-full animate-pulse' : 'w-0'
              }`}
            ></div>
          </div>
        </div>
      </div>

      {/* Language Info */}
      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <span>🔊</span>
          <span>Text-to-Speech in {languages[ttsSettings.language]?.name || 'English'}</span>
        </div>
        <div className="flex items-center gap-1">
          <span>♿</span>
          <span>Accessibility</span>
        </div>
      </div>
    </div>
  );
};

export default TTSPlayer;