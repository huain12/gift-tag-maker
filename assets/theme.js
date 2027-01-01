(function(){var t=localStorage.getItem('gifttag_theme');if(t)document.documentElement.setAttribute('data-theme',t);
document.addEventListener('DOMContentLoaded',function(){var b=document.getElementById('themeBtn');if(!b)return;
b.addEventListener('click',function(){var cur=document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
document.documentElement.setAttribute('data-theme',cur);localStorage.setItem('gifttag_theme',cur);});});})();