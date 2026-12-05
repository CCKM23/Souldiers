(() => {
  'use strict';

  const baseUrl = document.currentScript?.src || document.baseURI;
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('../css/intro-cutscene.css', baseUrl).href;
  document.head.append(stylesheet);

  const script = document.createElement('script');
  script.src = new URL('./intro-cutscene.js', baseUrl).href;
  script.defer = true;
  document.head.append(script);
})();
