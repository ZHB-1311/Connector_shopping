const e=new Map;function a(t){return e.get(t)}function i(t,n,s=80){if(e.set(t,n),e.size>s){const c=e.keys().next().value;c!==void 0&&e.delete(c)}}export{i as a,a as c};
