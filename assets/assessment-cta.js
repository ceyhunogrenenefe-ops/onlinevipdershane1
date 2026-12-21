(function () {
  var path = location.pathname.replace(/\\/g, '/');
  if (/ucretsiz-ogrenci-analizi|analiz-sonucu|seviye-testi/.test(path)) return;
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('utm_source')) {
      sessionStorage.setItem('ovd_utm', JSON.stringify({
        source: q.get('utm_source') || '',
        medium: q.get('utm_medium') || '',
        campaign: q.get('utm_campaign') || '',
        content: q.get('utm_content') || '',
      }));
    }
  } catch (e) {}
  function track(event) {
    if (window.OVD_ASSESS && OVD_ASSESS.track) return OVD_ASSESS.track(event);
    if (typeof gtag === 'function') gtag('event', event, { event_category: 'assessment' });
    fetch('/api/assessment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op: 'event', event: event, page: location.pathname, device: innerWidth < 720 ? 'mobile' : 'desktop' }),
      keepalive: true,
    }).catch(function () {});
  }

  // Kendiliğinden açılan analiz penceresi yok: ziyaretçi yalnız düğmeyle analize gider.
  document.addEventListener('DOMContentLoaded', function () {
    track('assessment_offer_view');
  });
})();
