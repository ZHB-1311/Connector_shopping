(global["webpackJsonp"]=global["webpackJsonp"]||[]).push([["pages/index/components/notice"],{"0501":function(t,n,e){"use strict";var i;e.d(n,"b",(function(){return u})),e.d(n,"c",(function(){return a})),e.d(n,"a",(function(){return i}));var u=function(){var t=this,n=t.$createElement;t._self._c},a=[]},"138f":function(t,n,e){},4797:function(t,n,e){"use strict";e.r(n);var i=e("0501"),u=e("f039");for(var a in u)["default"].indexOf(a)<0&&function(t){e.d(n,t,(function(){return u[t]}))}(a);e("e6af");var c,f=e("f0c5"),r=Object(f["a"])(u["default"],i["b"],i["c"],!1,null,"2b0d423e",null,!1,i["a"],c);n["default"]=r.exports},d74c:function(t,n,e){"use strict";(function(t){Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0;var e={name:"notice",props:{item:{type:Object,default:function(){return{}}},domain:{type:String,default:""},menuMap:{type:Array,default:function(){return[]}}},computed:{noticeIcon:function(){var t=this.item.icon||"/static/diy/notice.png";return 0!==t.indexOf("http")&&0!==t.indexOf("/static/")&&(t=this.domain+t),t}},methods:{navTo:function(n){-1!=this.menuMap.indexOf(n)?t.switchTab({url:n}):t.navigateTo({url:n})}}};n.default=e}).call(this,e("543d")["default"])},e6af:function(t,n,e){"use strict";var i=e("138f"),u=e.n(i);u.a},f039:function(t,n,e){"use strict";e.r(n);var i=e("d74c"),u=e.n(i);for(var a in i)["default"].indexOf(a)<0&&function(t){e.d(n,t,(function(){return i[t]}))}(a);n["default"]=u.a}}]);
;(global["webpackJsonp"] = global["webpackJsonp"] || []).push([
    'pages/index/components/notice-create-component',
    {
        'pages/index/components/notice-create-component':(function(module, exports, __webpack_require__){
            __webpack_require__('543d')['createComponent'](__webpack_require__("4797"))
        })
    },
    [['pages/index/components/notice-create-component']]
]);
