'use strict';
// This document is opened by the material button on the landing page.
const anatomy = document.querySelector('[data-anatomy]');
function showStatic() {
  anatomy.classList.add('anatomy--static');
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
  showStatic();
} else {
  const canvas = document.createElement('canvas');
  let gl;
  try { gl = canvas.getContext('webgl2') || canvas.getContext('webgl'); } catch {}
  if (!gl) {
    showStatic();
  } else {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const bundle = document.createElement('script');
    bundle.src = 'assets/anatomy/anatomy-3d.js';
    bundle.onerror = showStatic;
    document.body.append(bundle);
  }
}

