import React from 'react';

// Configuration for APIs
export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
export const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/original';

// Chave padrão
export const DEFAULT_TMDB_KEY = '811c68545dd2799d8b6edfcc4591d4ae';

export interface StreamingProvider {
    name: string;
    id: string;
    getUrl: (tmdbId: number, imdbId: string | undefined, type: 'movie' | 'tv', season?: number, episode?: number) => string;
    policy: React.HTMLAttributeReferrerPolicy;
    tip?: string;
}

// LISTA DEFINITIVA DE PLAYERS PARA VERCEL (HTTPS OBRIGATÓRIO & NO-REFERRER)
export const STREAMING_PROVIDERS: StreamingProvider[] = [
  { 
    name: 'Embedder (PT-BR)', 
    id: 'embedder',
    getUrl: (tmdbId, imdbId, type, season = 1, episode = 1) => {
        // Embedder detecta IP brasileiro e carrega dublado automaticamente
        if (type === 'tv') {
            return `https://embedder.net/e/series?tmdb=${tmdbId}&s=${season}&e=${episode}`;
        }
        return `https://embedder.net/e/movie?tmdb=${tmdbId}`;
    },
    policy: 'no-referrer', // CRÍTICO para Vercel: Esconde a origem da requisição
    tip: 'Melhor automático para Dublado. Detecta seu IP.'
  },
  { 
    name: 'VidLink (Dual Áudio)', 
    id: 'vidlink',
    getUrl: (tmdbId, imdbId, type, season = 1, episode = 1) => {
        // VidLink permite trocar áudio na engrenagem
        if (type === 'tv') {
            return `https://vidlink.pro/tv/${tmdbId}/${season}/${episode}?primaryColor=ef4444&autoplay=false`;
        }
        return `https://vidlink.pro/movie/${tmdbId}?primaryColor=ef4444&autoplay=false`;
    },
    policy: 'origin', 
    tip: 'Clique na ENGRENAGEM (⚙️) para mudar para PORTUGUÊS.'
  },
  { 
    name: 'VidSrc.su (Rápido)', 
    id: 'vidsrc_su',
    getUrl: (tmdbId, imdbId, type, season = 1, episode = 1) => {
        // Uma das fontes mais estáveis atualmente
        if (type === 'tv') {
            return `https://vidsrc.su/embed/tv/${tmdbId}/${season}/${episode}`;
        }
        return `https://vidsrc.su/embed/movie/${tmdbId}`;
    },
    policy: 'no-referrer',
    tip: 'Carregamento instantâneo. Legendas costumam estar disponíveis.'
  },
  { 
    name: 'SuperEmbed (Multi)', 
    id: 'superembed',
    getUrl: (tmdbId, imdbId, type, season = 1, episode = 1) => {
        // Tenta forçar PT na URL
        const base = `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1&lang=pt`;
        if (type === 'tv') {
            return `${base}&s=${season}&e=${episode}`;
        }
        return base;
    },
    policy: 'no-referrer',
    tip: 'Busca em várias fontes. Se um servidor falhar, tente outro dentro do player.'
  },
  { 
    name: 'AutoEmbed (V2)', 
    id: 'autoembed',
    getUrl: (tmdbId, imdbId, type, season = 1, episode = 1) => {
        if (type === 'tv') {
            return `https://player.autoembed.cc/embed/tv/${tmdbId}/${season}/${episode}`;
        }
        return `https://player.autoembed.cc/embed/movie/${tmdbId}`;
    },
    policy: 'no-referrer',
    tip: 'Agregador robusto.'
  },
  { 
    name: '123Embed (Backup)', 
    id: '123embed',
    getUrl: (tmdbId, imdbId, type, season = 1, episode = 1) => {
        if (type === 'tv') {
            return `https://play2.123embed.net/tv/${tmdbId}/${season}/${episode}`;
        }
        return `https://play2.123embed.net/movie/${tmdbId}`;
    },
    policy: 'no-referrer',
    tip: 'Opção de segurança caso os outros falhem.'
  }
];

export const TMDB_API_KEY_STORAGE_KEY = 'tmdb_api_key_v1';