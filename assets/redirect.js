const target = new URL(document.querySelector('[data-redirect-target]').href);
target.search = location.search;
target.hash = location.hash;
location.replace(target);
