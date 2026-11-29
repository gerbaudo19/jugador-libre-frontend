export interface ParsedVideo {
  provider: 'youtube' | 'vimeo' | 'google_drive' | 'unknown';
  embedUrl: string | null;
  cleanUrl: string | null;
  videoId: string | null;
}

export function parseVideoUrl(url: string): ParsedVideo {
  if (!url || typeof url !== 'string') {
    return { provider: 'unknown', embedUrl: null, cleanUrl: null, videoId: null };
  }

  const trimmed = url.trim();

  // YouTube (youtube.com/watch?v=ID, youtu.be/ID, youtube.com/shorts/ID)
  const ytMatch = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
      cleanUrl: `https://www.youtube.com/watch?v=${videoId}`,
      videoId,
    };
  }

  // Vimeo (vimeo.com/ID)
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/);
  if (vimeoMatch && vimeoMatch[3]) {
    const videoId = vimeoMatch[3];
    return {
      provider: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${videoId}`,
      cleanUrl: `https://vimeo.com/${videoId}`,
      videoId,
    };
  }

  // Google Drive (drive.google.com/file/d/ID/...)
  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (driveMatch && driveMatch[1]) {
    const videoId = driveMatch[1];
    return {
      provider: 'google_drive',
      embedUrl: `https://drive.google.com/file/d/${videoId}/preview`,
      cleanUrl: `https://drive.google.com/file/d/${videoId}/view`,
      videoId,
    };
  }

  return { provider: 'unknown', embedUrl: null, cleanUrl: trimmed, videoId: null };
}
