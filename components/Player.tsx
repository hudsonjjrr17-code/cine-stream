import React, { useState, useEffect } from 'react';
import { STREAMING_PROVIDERS, StreamingProvider, IMAGE_BASE_URL } from '../constants';
import { MovieDetails, Episode } from '../types';
import { ArrowLeftIcon, PlayIcon } from './Icons';
import { getSeasonDetails } from '../services/tmdbService';

interface PlayerProps {
  movie: MovieDetails;
  apiKey: string;
  onClose: () => void;
  initialSeason?: number;
  initialEpisode?: number;
}

const Player: React.FC<PlayerProps> = ({ movie, apiKey, onClose, initialSeason = 1, initialEpisode = 1 }) => {
  const [currentProvider, setCurrentProvider] = useState<StreamingProvider>(STREAMING_PROVIDERS[0]);
  const [key, setKey] = useState(0); 
  const [iframeLoading, setIframeLoading] = useState(true);

  // Estados para Séries
  const [season, setSeason] = useState(initialSeason);
  const [episode, setEpisode] = useState(initialEpisode);
  const [episodesList, setEpisodesList] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  const isTV = movie.media_type === 'tv';
  const displayTitle = movie.title || movie.name || 'Sem Título';

  // Carregar episódios quando mudar a temporada (apenas para TV)
  useEffect(() => {
    if (isTV) {
        const fetchEpisodes = async () => {
            setLoadingEpisodes(true);
            const eps = await getSeasonDetails(apiKey, movie.id, season);
            setEpisodesList(eps);
            setLoadingEpisodes(false);
        };
        fetchEpisodes();
    }
  }, [season, isTV, movie.id, apiKey]);

  // Se initialEpisode mudar (vindo de fora), atualiza o estado interno
  useEffect(() => {
    setSeason(initialSeason);
    setEpisode(initialEpisode);
  }, [initialSeason, initialEpisode]);

  const handleProviderChange = (provider: StreamingProvider) => {
    setIframeLoading(true);
    setCurrentProvider(provider);
    setKey(prev => prev + 1);
  };

  const handleEpisodeChange = (epNum: number) => {
      setEpisode(epNum);
      setIframeLoading(true);
      setKey(prev => prev + 1); // Reload iframe
  };

  const mediaType = isTV ? 'tv' : 'movie';
  
  // URL atual gerada
  const currentUrl = currentProvider.getUrl(movie.id, movie.imdb_id, mediaType, season, episode);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      {/* Header Fixo */}
      <div className="absolute top-0 left-0 w-full z-50 flex items-center justify-between bg-gradient-to-b from-black via-black/80 to-transparent p-4 pointer-events-none">
        <button 
          onClick={onClose}
          className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 hover:bg-red-600 transition-colors backdrop-blur-md border border-white/10"
        >
          <ArrowLeftIcon className="h-5 w-5" />
          <span className="font-bold">Sair</span>
        </button>
        <div className="text-right pl-4 pointer-events-auto">
           <h2 className="text-sm md:text-lg font-bold truncate max-w-[200px] md:max-w-md drop-shadow-lg text-gray-200">
            {displayTitle}
           </h2>
           {isTV && (
             <p className="text-xs text-red-500 font-bold">Temporada {season} • Episódio {episode}</p>
           )}
          <span className="text-xs text-green-400 font-bold uppercase tracking-wider flex justify-end items-center gap-1 mt-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            {currentProvider.name}
          </span>
        </div>
      </div>

      {/* Container Rolável Principal */}
      <div className="flex-1 w-full h-full overflow-y-auto scrollbar-hide bg-black/95">
        <div className="flex flex-col items-center min-h-full pt-20 pb-20 px-4 md:px-8">
          
          {/* Aviso sobre Áudio (Importante) */}
          <div className="w-full max-w-6xl mb-4 bg-yellow-900/30 border border-yellow-600/30 rounded-lg p-3 flex items-start gap-3">
             <div className="bg-yellow-600 p-1 rounded-full mt-0.5 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 text-white">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                </svg>
             </div>
             <div>
                 <p className="text-sm text-yellow-100 font-bold">Problemas com Áudio ou Tela Preta?</p>
                 <ul className="text-xs text-yellow-200/80 list-disc list-inside mt-1 space-y-1">
                     <li>O player <strong>Embedder</strong> é o melhor para detectar áudio em Português automaticamente.</li>
                     <li>No player <strong>VidLink</strong>, clique na engrenagem (⚙️) para mudar para Português.</li>
                     <li>Se a tela ficar preta, clique no botão <strong>ABRIR EM NOVA JANELA</strong> abaixo.</li>
                 </ul>
             </div>
          </div>

          {/* Área do Vídeo */}
          <div className="w-full max-w-6xl aspect-video bg-black rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10 relative z-10 mb-4 flex items-center justify-center">
             
             {/* Loading Spinner */}
             {iframeLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900 z-0">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-red-600 border-t-transparent mb-4"></div>
                    <p className="text-gray-400 animate-pulse font-medium">Conectando ao Servidor...</p>
                </div>
             )}

             {currentUrl ? (
                <iframe 
                  key={key} 
                  src={currentUrl} 
                  width="100%" 
                  height="100%" 
                  allowFullScreen 
                  allow="autoplay; encrypted-media; picture-in-picture; web-share; fullscreen"
                  referrerPolicy={currentProvider.policy}
                  className={`absolute inset-0 h-full w-full border-none bg-transparent transition-opacity duration-500 ${iframeLoading ? 'opacity-0' : 'opacity-100'}`}
                  title={`Player for ${displayTitle}`}
                  onLoad={() => setIframeLoading(false)}
                />
             ) : (
                 <div className="text-center p-6 text-gray-400">
                     <p className="mb-2">⚠️ Link não disponível.</p>
                 </div>
             )}
          </div>

          {/* Dica do Provedor Específico */}
          <div className="w-full max-w-6xl mb-6 flex flex-col gap-2">
            {currentProvider.tip && (
                <div className="bg-blue-900/20 border border-blue-500/20 p-3 rounded-lg flex items-center gap-3 animate-pulse">
                    <div className="bg-blue-600 p-1.5 rounded-full shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <p className="text-sm text-blue-100 font-bold">{currentProvider.tip}</p>
                </div>
            )}
          </div>

          {/* Seletor de Episódios (Apenas para Séries) */}
          {isTV && (
            <div className="w-full max-w-6xl mb-6 bg-[#1a1a1a] rounded-xl p-4 border border-white/5">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4 border-b border-gray-700 pb-2">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <span className="h-5 w-1 bg-red-600 rounded-full"></span>
                        Navegar Episódios
                    </h3>
                    
                    {/* Seletor de Temporada */}
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-400 font-bold">Temporada:</label>
                        <select 
                            value={season} 
                            onChange={(e) => { setSeason(Number(e.target.value)); setEpisode(1); }}
                            className="bg-gray-800 text-white rounded-md px-3 py-1 text-sm font-bold border border-gray-600 focus:border-red-600 outline-none"
                        >
                            {Array.from({ length: movie.number_of_seasons || 1 }, (_, i) => i + 1).map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {loadingEpisodes ? (
                    <div className="flex justify-center py-8">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-red-600 border-t-transparent"></div>
                    </div>
                ) : (
                    <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 snap-x">
                        {episodesList.map((ep) => (
                            <button
                                key={ep.id}
                                onClick={() => handleEpisodeChange(ep.episode_number)}
                                className={`flex-shrink-0 w-48 group snap-start text-left rounded-lg overflow-hidden transition-all ${
                                    episode === ep.episode_number 
                                        ? 'ring-2 ring-red-600 bg-gray-800' 
                                        : 'hover:bg-gray-800 bg-transparent'
                                }`}
                            >
                                <div className="relative aspect-video w-full bg-gray-900">
                                    {ep.still_path ? (
                                        <img 
                                            src={`${IMAGE_BASE_URL}${ep.still_path}`} 
                                            alt={ep.name}
                                            className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-600">
                                            <PlayIcon className="w-8 h-8" />
                                        </div>
                                    )}
                                    {episode === ep.episode_number && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                            <PlayIcon className="w-8 h-8 text-red-600" />
                                        </div>
                                    )}
                                    <div className="absolute bottom-1 right-1 bg-black/70 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                        EP {ep.episode_number}
                                    </div>
                                </div>
                                <div className="p-2">
                                    <p className={`text-sm font-bold truncate ${episode === ep.episode_number ? 'text-red-500' : 'text-gray-200'}`}>
                                        {ep.episode_number}. {ep.name || `Episódio ${ep.episode_number}`}
                                    </p>
                                    <p className="text-xs text-gray-500 line-clamp-1">
                                        {ep.overview || "Sem descrição."}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
          )}

          {/* Botão de Emergência */}
          <div className="w-full max-w-6xl mb-6 flex flex-col items-center gap-2">
             <a 
                href={currentUrl} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 px-8 py-3 rounded-full transition-all border border-red-500 shadow-lg shadow-red-900/30 hover:scale-105"
             >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
                ABRIR PLAYER EM NOVA JANELA
             </a>
             <p className="text-xs text-gray-500 text-center max-w-lg">
                Se a tela ficar preta ou ocorrer erro de conexão (devido a restrições do navegador), este botão abrirá o filme diretamente no servidor seguro.
             </p>
          </div>

          {/* Seletor de Servidores */}
          <div className="w-full max-w-6xl bg-[#1a1a1a] rounded-xl p-6 border border-white/5 shadow-xl">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-700 pb-4">
                <div className="h-6 w-1 bg-red-600 rounded-full"></div>
                <div>
                    <h3 className="text-lg font-bold text-white">Servidores Alternativos</h3>
                    <p className="text-xs text-gray-400 mt-1">
                        Se o player atual falhar ou estiver em Inglês, tente os outros abaixo:
                    </p>
                </div>
              </div>

              {/* Grade de botões */}
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                {STREAMING_PROVIDERS.map((provider) => (
                  <button
                    key={provider.name}
                    onClick={() => handleProviderChange(provider)}
                    className={`relative flex items-center justify-center px-5 py-3 rounded-lg text-sm font-bold transition-all border shadow-lg min-w-[140px] flex-1 md:flex-none ${
                      currentProvider.name === provider.name
                        ? 'bg-red-600 border-red-500 text-white scale-105 z-10 ring-2 ring-red-400/50'
                        : 'bg-[#252525] border-gray-700 text-gray-300 hover:bg-gray-700 hover:border-gray-500 hover:text-white'
                    }`}
                  >
                    {currentProvider.name === provider.name && (
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                    )}
                    {provider.name}
                  </button>
                ))}
              </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Player;