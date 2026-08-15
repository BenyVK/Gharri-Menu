browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.action === 'checkSecurity') {
    checkSiteSecurity()
      .then(sendResponse)
      .catch((err) => sendResponse({ success: false, error: String(err) }));
    return true; 
  }
});

function checkSiteSecurity() {
  return new Promise((resolve) => {
    const marker = 'sec_' + Date.now();
    const url = 'https://gharri.ir/?_check=' + marker;
    const filter = { urls: ['https://gharri.ir/*'] };
    let settled = false;

    function finish(result) {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    }

    function onCompleted(details) {
      if (details.url !== url) return;
      browser.webRequest
        .getSecurityInfo(details.requestId, { certificateChain: true })
        .then((securityInfo) => {
          finish({ success: true, securityInfo, statusCode: details.statusCode });
        })
        .catch((err) => {
          finish({ success: false, error: err.message });
        });
    }

    function onErrorOccurred(details) {
      if (details.url !== url) return;
      finish({ success: false, error: details.error || 'network error' });
    }

    function cleanup() {
      browser.webRequest.onCompleted.removeListener(onCompleted);
      browser.webRequest.onErrorOccurred.removeListener(onErrorOccurred);
    }

    browser.webRequest.onCompleted.addListener(onCompleted, filter);
    browser.webRequest.onErrorOccurred.addListener(onErrorOccurred, filter);

    fetch(url, { method: 'HEAD', cache: 'no-store' }).catch(() => {});

    setTimeout(() => finish({ success: false, error: 'timeout' }), 6000);
  });
}