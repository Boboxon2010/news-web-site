'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import ImageGalleryViewer from '@/components/ImageGalleryViewer';
import NewsMediaCarousel from '@/components/NewsMediaCarousel';
import NewsVideo from '@/components/NewsVideo';
import NewsCardSkeleton from '@/components/news/NewsCardSkeleton';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { getLatestNewsSummary, getStoredNewsSummary, getNewsCoverImage, NewsItem, NewsSummary } from '@/lib/dataStore';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import NewsFilters from '@/components/news/NewsFilters';

export default function HomePage() {
  const settings = useSiteSettings();
  const [news, setNews] = useState<NewsSummary[]>([]);
  const [filteredNews, setFilteredNews] = useState<NewsSummary[]>([]);
  const [isNewsLoading, setIsNewsLoading] = useState(true);
  const [selectedGallery, setSelectedGallery] = useState<string[]>([]);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [isNewsDetailLoading, setIsNewsDetailLoading] = useState(false);
  const [newsDetailError, setNewsDetailError] = useState('');
  const newsDetailRequest = useRef(0);
  const handleFilteredNews = useCallback((items: NewsSummary[]) => {
    setFilteredNews(items);
  }, []);

  useEffect(() => {
    const updateNews = (refresh = false) => {
      const cachedNews = getStoredNewsSummary();
      if (cachedNews.length > 0) {
        setNews(cachedNews);
        setIsNewsLoading(false);
      }
      void getLatestNewsSummary(refresh)
        .then(setNews)
        .catch(() => setNews(getStoredNewsSummary()))
        .finally(() => setIsNewsLoading(false));
    };
    void updateNews();
    const refreshNews = () => updateNews(true);
    window.addEventListener('datastore-update', refreshNews);
    window.addEventListener('storage', refreshNews);
    return () => {
      window.removeEventListener('datastore-update', refreshNews);
      window.removeEventListener('storage', refreshNews);
    };
  }, []);

  useEffect(() => {
    if (!selectedNews) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('[aria-label$="galereyasi"]')) {
        newsDetailRequest.current += 1;
        setSelectedNews(null);
        setIsNewsDetailLoading(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selectedNews]);

  const openNews = async (item: NewsSummary) => {
    const requestId = ++newsDetailRequest.current;
    setSelectedNews({ ...item, fullContent: '', files: [] });
    setNewsDetailError('');
    setIsNewsDetailLoading(true);

    try {
      const response = await fetch(`/api/news/${encodeURIComponent(item.id)}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Yangilik matnini yuklab bo‘lmadi.');
      const detail = await response.json() as NewsItem;
      if (newsDetailRequest.current === requestId) setSelectedNews(detail);
    } catch {
      if (newsDetailRequest.current === requestId) setNewsDetailError('Yangilik matnini yuklashda xatolik yuz berdi.');
    } finally {
      if (newsDetailRequest.current === requestId) setIsNewsDetailLoading(false);
    }
  };

  const closeSelectedNews = () => {
    newsDetailRequest.current += 1;
    setSelectedNews(null);
    setIsNewsDetailLoading(false);
    setNewsDetailError('');
  };

  const handleOpenGallery = (images?: string[]) => {
    if (images && images.length > 0) {
      setSelectedGallery(images);
      setIsGalleryOpen(true);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Hero Section */}
      <section className="bg-slate-900 text-white py-10 sm:py-16 lg:py-20 px-4 sm:px-6 text-center relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-2 sm:grid-cols-[7rem_minmax(0,1fr)_7rem] lg:grid-cols-[10rem_minmax(0,1fr)_10rem] items-center gap-4 sm:gap-6 lg:gap-10">
          <div className="relative mx-auto aspect-square w-20 sm:w-full justify-self-end sm:justify-self-auto sm:order-1">
            <Image src="/images/gerb.webp" alt="O‘zbekiston Respublikasi Davlat gerbi" width={160} height={160} quality={75} loading="lazy" sizes="(max-width: 640px) 80px, (max-width: 1024px) 112px, 160px" className="h-full w-full object-contain" />
          </div>
          <div className="col-span-2 order-3 sm:col-span-1 sm:order-2 space-y-3 sm:space-y-4 min-w-0">
            <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold tracking-tight break-words">
              {settings.heroTitle || "O'zbekiston Respublikasi Ichki ishlar vazirligi Xorazm akademik litseyi"}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm lg:text-base max-w-2xl mx-auto break-words">
              {settings.heroSubtitle || "Vatanparvar va fidoyi yoshlarni tarbiyalash maskani"}
            </p>
            {settings.badgeText && (
              <p className="inline-flex max-w-full flex-wrap justify-center border border-amber-400/50 px-3 py-1 text-[10px] sm:text-xs font-semibold text-amber-300 break-words">
                {settings.badgeText}
              </p>
            )}
          </div>
          <div className="relative mx-auto aspect-square w-20 sm:w-full justify-self-start sm:justify-self-auto order-2 sm:order-3">
            <Image src="/images/IIV_logo_trimmed.png" alt="Ichki ishlar vazirligi logotipi" width={160} height={160} quality={75} loading="lazy" sizes="(max-width: 640px) 80px, (max-width: 1024px) 112px, 160px" className="h-full w-full object-contain" />
          </div>
        </div>
      </section>

      {/* Yangiliklar va E'lonlar */}
      <section className="max-w-7xl mx-auto py-8 sm:py-12 px-4 sm:px-6">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 text-slate-900 dark:text-white border-l-4 border-amber-500 pl-3">
          So'nggi Yangiliklar va E'lonlar
        </h2>

        {isNewsLoading ? (
          <NewsCardSkeleton count={6} variant="home" showFilterPlaceholder />
        ) : news.length === 0 ? (
          <div className="text-center py-10 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 text-sm">
            Hozircha yangiliklar mavjud emas.
          </div>
        ) : (
          <>
            <NewsFilters news={news} onChange={handleFilteredNews} />
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredNews.map((item) => {
              const imagesList = item.images || [];
              const hasImages = imagesList.length > 0;
              const primaryImage = getNewsCoverImage(imagesList);

              return (
                <article key={item.id} className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                  <button
                    type="button"
                    onClick={() => { void openNews(item); }}
                    aria-label={`Yangilikni to‘liq ochish: ${item.title}`}
                    className="absolute inset-0 z-0 rounded-2xl"
                  />
                  <div className="relative z-10 pointer-events-none">
                    {hasImages || item.videos?.length ? (
                      <NewsMediaCarousel images={imagesList} videos={item.videos} title={item.title} onOpenNews={() => { void openNews(item); }} />
                    ) : (
                      <div className="relative mb-4 h-48 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                        <Image src={primaryImage} alt={item.title} width={960} height={540} quality={75} loading="lazy" unoptimized className="h-full w-full object-cover" />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-2">
                      <span className="bg-slate-100 dark:bg-slate-800 text-amber-600 dark:text-amber-400 font-semibold px-2.5 py-0.5 rounded-md">
                        {item.category}
                      </span>
                      <span>{item.date}</span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2 line-clamp-2 break-words">
                      {item.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 mb-4 break-words">
                      {item.shortDesc}
                    </p>
                  </div>

                  {hasImages && (
                    <button
                      type="button"
                      onClick={() => handleOpenGallery(imagesList)}
                      className="relative z-10 w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 rounded-xl transition-colors"
                    >
                      Rasmlarni ko'rish ({imagesList.length})
                    </button>
                  )}
                </article>
              );
            })}
            </div>
          </>
        )}
      </section>

      {selectedNews && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Yangilik: ${selectedNews.title}`}
          onClick={(event) => { if (event.target === event.currentTarget) closeSelectedNews(); }}
          className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
        >
          <header className="sticky top-0 z-30 shrink-0 border-b border-slate-800 bg-slate-950 text-white">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-amber-500/60 text-xs font-black text-amber-400">IIV</span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold uppercase text-white">Xorazm akademik litseyi</p>
                  <p className="truncate text-[10px] text-slate-400">Yangilik va e’lon</p>
                </div>
              </div>
              <button type="button" onClick={closeSelectedNews} aria-label="Yangilikni yopish" title="Yopish (Esc)" className="flex h-10 w-10 shrink-0 items-center justify-center border border-slate-700 text-lg text-slate-300 transition-colors hover:border-amber-400 hover:text-white">×</button>
            </div>
          </header>

          <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-8 px-4 py-6 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-12">
            <article className="min-w-0 space-y-8" onClick={(event) => event.stopPropagation()}>
              <header className="space-y-4 border-b border-slate-300 pb-7 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold">
                  <span className="border-l-2 border-amber-500 pl-2 uppercase tracking-wide text-amber-700 dark:text-amber-400">{selectedNews.category}</span>
                  <span className="text-slate-500 dark:text-slate-400">{selectedNews.date}</span>
                </div>
                <h1 className="max-w-4xl text-2xl font-black leading-tight text-slate-950 dark:text-white sm:text-4xl lg:text-5xl break-words">{selectedNews.title}</h1>
                {selectedNews.shortDesc && <p className="max-w-3xl text-sm sm:text-base lg:text-lg leading-relaxed text-slate-600 dark:text-slate-300 break-words">{selectedNews.shortDesc}</p>}
              </header>

              {selectedNews.images?.length ? (
                <section className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Fotolavhalar</h2>
                  <ImageGalleryViewer images={selectedNews.images} altTitle={selectedNews.title} />
                </section>
              ) : null}

              {selectedNews.videos?.length ? (
                <section className="space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Videolar</h2>
                  <div className="space-y-4">
                    {selectedNews.videos.map((video) => <NewsVideo key={video.id} src={video.dataUrl} title={selectedNews.title} detail className="max-h-[70vh] w-full rounded-xl" />)}
                  </div>
                </section>
              ) : null}

              <section className="max-w-4xl border-l-2 border-amber-500 pl-4 sm:pl-7 min-w-0">
                <h2 className="mb-4 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Maqola</h2>
                {isNewsDetailLoading ? (
                  <p role="status" className="text-sm text-slate-500 dark:text-slate-400">Yangilik matni yuklanmoqda...</p>
                ) : newsDetailError ? (
                  <p role="alert" className="text-sm text-red-600 dark:text-red-400">{newsDetailError}</p>
                ) : (
                  <div
                    className="prose prose-slate max-w-none text-base leading-8 dark:prose-invert [&_a]:font-semibold [&_a]:text-amber-700 [&_a]:underline dark:[&_a]:text-amber-400 [&_img]:max-w-full"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(selectedNews.fullContent) }}
                  />
                )}
              </section>
            </article>

            <aside className="h-fit space-y-6 border-t border-slate-300 pt-5 dark:border-slate-800 lg:sticky lg:top-24 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-1">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Bo‘lim</p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{selectedNews.category}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Sana</p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{selectedNews.date}</p>
              </div>
              {selectedNews.files?.length ? (
                <section className="space-y-3 border-t border-slate-300 pt-5 dark:border-slate-800">
                  <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">Biriktirilgan hujjatlar</h2>
                  {selectedNews.files.map((file) => (
                    <a key={file.id} href={file.dataUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 transition-colors hover:border-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                      <span className="min-w-0 truncate">{file.name}</span>
                      <span aria-hidden="true" className="shrink-0 text-amber-600 dark:text-amber-400">↓</span>
                    </a>
                  ))}
                </section>
              ) : null}
            </aside>
          </div>
        </div>
      )}

      {/* Galereya modali */}
      {isGalleryOpen && (
        <ImageGalleryViewer
          images={selectedGallery}
          modalOnly
          onClose={() => setIsGalleryOpen(false)}
        />
      )}
    </main>
  );
}
