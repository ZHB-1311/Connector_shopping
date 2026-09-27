(global["webpackJsonp"]=global["webpackJsonp"]||[]).push([["pages/index/components/notice"],{"12d9":function(t,n,e){},4797:function(t,n,e){"use strict";e.r(n);var u=e("647b"),i=e("f039");for(var a in i)["default"].indexOf(a)<0&&function(t){e.d(n,t,(function(){return i[t]}))}(a);e("9b24");var c,r=e("f0c5"),o=Object(r["a"])(i["default"],u["b"],u["c"],!1,null,"08d4d1e2",null,!1,u["a"],c);n["default"]=o.exports},"647b":function(t,n,e){"use strict";var u;e.d(n,"b",(function(){return i})),e.d(n,"c",(function(){return a})),e.d(n,"a",(function(){return u}));var i=function(){var t=this,n=t.$createElement;t._self._c},a=[]},"9b24":function(t,n,e){"use strict";var u=e("12d9"),i=e.n(u);i.a},d74c:function(t,n,e){"use strict";(function(t){var u=e("4ea4");Object.defineProperty(n,"__esModule",{value:!0}),n.default=void 0;var i=u(e("d3d6")),a={name:"notice",props:{item:{type:Object,default:function(){return{}}},domain:{type:String,default:""},menuMap:{type:Array,default:function(){return[]}}},computed:{noticeIcon:function(){return(0,i.default)(this.item.icon||"/static/diy/notice.png")}},methods:{navTo:function(n){-1!=this.menuMap.indexOf(n)?t.switchTab({url:n}):t.navigateTo({url:n})}}};n.default=a}).call(this,e("543d")["default"])},f039:function(t,n,e){"use strict";e.r(n);var u=e("d74c"),i=e.n(u);for(var a in u)["default"].indexOf(a)<0&&function(t){e.d(n,t,(function(){return u[t]}))}(a);n["default"]=i.a}}]);
;(global["webpackJsonp"] = global["webpackJsonp"] || []).push([
    'pages/index/components/notice-create-component',
    {
        'pages/index/components/notice-create-component':(function(module, exports, __webpack_require__){
            __webpack_require__('543d')['createComponent'](__webpack_require__("4797"))
        })
    },
    [['pages/index/components/notice-create-component']]
]);
