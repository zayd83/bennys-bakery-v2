(() => {
  const videos = document.querySelectorAll('.lunchroom-video');
  if (!('IntersectionObserver' in window)) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const visibleVideos = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (isIntersecting && intersectionRatio >= 0.5) {
        visibleVideos.add(target);
        if (!document.hidden && !reducedMotion.matches) {
          target.play().catch(() => {});
        }
      } else {
        visibleVideos.delete(target);
        target.pause();
      }
    }
  }, { threshold: 0.5 });

  for (const video of videos) observer.observe(video);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      for (const video of visibleVideos) video.pause();
    }
  });
})();
