/* Retired 27 Nov 2026: the old Apps Script estimate modal was replaced by /quote.
   Kept as a stub so cached pages that still load this file do nothing harmful. */
(function () {
  var go = function () { window.location.href = '/quote'; };
  window.AdsPeekEstimate = { open: go, close: function () {}, forceClose: function () {} };
  window.AdsPeekEstimateModal = window.AdsPeekEstimate;
})();
