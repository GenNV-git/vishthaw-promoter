/**
 * Inline helper shared by the tracking snippets: adds a third-party script
 * only after the page has finished loading and the browser is idle, so
 * Analytics, Tag Manager, the Meta Pixel and Clarity never slow the page
 * down. Calls made before then are queued by each tag's stub and sent once
 * its script arrives, so nothing is lost.
 */
export const LOAD_LATER = `window.vsLoadLater=window.vsLoadLater||function(src){var add=function(){var s=document.createElement('script');s.async=true;s.src=src;document.head.appendChild(s)};var go=function(){if('requestIdleCallback' in window){requestIdleCallback(add,{timeout:3500})}else{setTimeout(add,1200)}};if(document.readyState==='complete'){go()}else{window.addEventListener('load',go,{once:true})}};`;
