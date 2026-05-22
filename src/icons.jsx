import { createElement as h, cloneElement } from 'react';

const mkIcon = (paths) => ({ size = 16, ...p }) =>
  h(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      ...p,
    },
    paths.map((el, i) => cloneElement(el, { key: i }))
  );

const _p = (d, extra = {}) => h("path", { d, ...extra });
const _c = (cx, cy, r, extra = {}) => h("circle", { cx, cy, r, ...extra });
const _r = (x, y, w, hh, rx, extra = {}) => h("rect", { x, y, width: w, height: hh, rx, ...extra });

const Icons = {
  Plus:        mkIcon([_p("M8 3v10 M3 8h10")]),
  Check:       mkIcon([_p("M3 8.5l3 3 7-7")]),
  X:           mkIcon([_p("M4 4l8 8 M12 4l-8 8")]),
  Chevron:     mkIcon([_p("M4 6l4 4 4-4")]),
  ChevronR:    mkIcon([_p("M6 4l4 4-4 4")]),
  ChevronL:    mkIcon([_p("M10 4l-4 4 4 4")]),
  Search:      mkIcon([_c(7, 7, 4.2), _p("M10.5 10.5l2.5 2.5")]),
  Bell:        mkIcon([_p("M4 11h8l-1-1.5V7a3 3 0 0 0-6 0v2.5z M6.5 13a1.5 1.5 0 0 0 3 0")]),
  User:        mkIcon([_c(8, 6, 2.5), _p("M3.5 13c0-2.2 2-3.8 4.5-3.8s4.5 1.6 4.5 3.8")]),
  Gear:        mkIcon([_c(8, 8, 2), _p("M8 1.5v2 M8 12.5v2 M14.5 8h-2 M3.5 8h-2 M12.6 3.4l-1.4 1.4 M4.8 11.2l-1.4 1.4 M12.6 12.6l-1.4-1.4 M4.8 4.8L3.4 3.4")]),
  House:       mkIcon([_p("M3 7l5-4 5 4v6H3z M6.5 13V9.5h3V13")]),
  Inbox:       mkIcon([_p("M2.5 8.5L4 3.5h8L13.5 8.5 M2.5 8.5V12a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V8.5 M2.5 8.5h3l1 2h3l1-2h3")]),
  Sun:         mkIcon([_c(8, 8, 3), _p("M8 1v1.5 M8 13.5V15 M15 8h-1.5 M2.5 8H1 M13 3l-1 1 M4 12l-1 1 M13 13l-1-1 M4 4L3 3")]),
  Moon:        mkIcon([_p("M13.5 9.5A6 6 0 0 1 6.5 2.5 6 6 0 1 0 13.5 9.5z")]),
  Calendar:    mkIcon([_r(2.5, 3.5, 11, 10, 1.5), _p("M2.5 6h11 M5.5 2v3 M10.5 2v3")]),
  Clock:       mkIcon([_c(8, 8, 6), _p("M8 4.5V8l2.5 1.5")]),
  Today:       mkIcon([_r(2.5, 3.5, 11, 10, 1.5), _p("M2.5 6h11 M5.5 2v3 M10.5 2v3 M5 10h6")]),
  Upcoming:    mkIcon([_r(2.5, 3.5, 11, 10, 1.5), _p("M2.5 6h11 M5.5 2v3 M10.5 2v3 M6 9l1.5 1.5L11 7")]),
  Overdue:     mkIcon([_c(8, 8, 6), _p("M8 5v3.5 M8 10.5v.5")]),
  Done:        mkIcon([_c(8, 8, 6), _p("M5 8.5l2 2 4-4.5")]),
  Star:        mkIcon([_p("M8 2l1.8 4 4.2.4-3.2 2.8.9 4.3L8 11.4 4.3 13.5l.9-4.3L2 6.4 6.2 6z")]),
  StarFill:    mkIcon([_p("M8 2l1.8 4 4.2.4-3.2 2.8.9 4.3L8 11.4 4.3 13.5l.9-4.3L2 6.4 6.2 6z", { fill: "currentColor" })]),
  Flag:        mkIcon([_p("M4 2v12 M4 3h7l-1.2 2.5L11 8H4")]),
  Trash:       mkIcon([_p("M3 5h10 M5.5 5V3.5h5V5 M4.5 5l.6 8.5h5.8L11.5 5")]),
  Edit:        mkIcon([_p("M11 2.5l2.5 2.5L6 12.5H3.5V10z")]),
  More:        mkIcon([_c(3.5, 8, 1, { fill: "currentColor", stroke: "none" }), _c(8, 8, 1, { fill: "currentColor", stroke: "none" }), _c(12.5, 8, 1, { fill: "currentColor", stroke: "none" })]),
  Paperclip:   mkIcon([_p("M12 7.5l-4.2 4.2a2.5 2.5 0 0 1-3.5-3.5L8.5 4a1.7 1.7 0 0 1 2.4 2.4l-4.6 4.6a.9.9 0 0 1-1.2-1.2L9 5.8")]),
  Tag:         mkIcon([_p("M3 3h5l5 5-5 5-5-5z"), _c(6, 6, 1)]),
  Filter:      mkIcon([_p("M2.5 3.5h11 M4.5 7.5h7 M6.5 11.5h3")]),
  List:        mkIcon([_p("M3 4h10 M3 8h10 M3 12h10")]),
  Grid:        mkIcon([_r(2.5, 2.5, 4.5, 4.5, .5), _r(9, 2.5, 4.5, 4.5, .5), _r(2.5, 9, 4.5, 4.5, .5), _r(9, 9, 4.5, 4.5, .5)]),
  Chart:       mkIcon([_p("M3 13V3 M3 13h10 M5.5 11V8 M8 11V5 M10.5 11v-2")]),
  TrendUp:     mkIcon([_p("M2 11l4-4 3 3 5-5 M9 5h4v4")]),
  Hash:        mkIcon([_p("M5 2l-1 12 M11 2l-1 12 M2.5 5.5h11 M2 10.5h11")]),
  Logout:      mkIcon([_p("M6 2.5H4a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h2 M10 5l3 3-3 3 M6 8h7")]),
  Google:      mkIcon([_p("M14 8.2c0-.5 0-.9-.1-1.4H8.1v2.6h3.3c-.1.8-.6 1.5-1.3 1.9V13h2.1c1.2-1.1 1.8-2.8 1.8-4.8z M8.1 14c1.7 0 3.1-.6 4.1-1.5l-2.1-1.6c-.6.4-1.3.6-2 .6-1.6 0-2.9-1-3.4-2.4H2.6v1.6C3.6 12.7 5.7 14 8.1 14z M4.7 9c-.1-.4-.2-.7-.2-1.1s.1-.7.2-1.1V5.2H2.6C2.2 6 2 6.9 2 7.9s.2 1.9.6 2.7L4.7 9z M8.1 4.4c.9 0 1.7.3 2.4.9l1.8-1.8C11.2 2.5 9.8 2 8.1 2 5.7 2 3.6 3.3 2.6 5.2l2.1 1.6c.5-1.4 1.8-2.4 3.4-2.4z")]),
  Apple:       mkIcon([_p("M10.5 2.5c0 .8-.3 1.5-.8 2-.5.5-1.2.9-1.9.8 0-.7.3-1.5.8-2 .5-.5 1.3-.8 1.9-.8z M12 11.5c-.4.8-.6 1.2-1 1.9-.7.9-1.6 2-2.7 2.1-1 0-1.2-.6-2.5-.6-1.3 0-1.6.6-2.5.6-1.1 0-2-1.1-2.7-2.1-1.9-2.7-2.1-5.9-.9-7.6.8-1.2 2.2-2 3.4-2 1.3 0 2 .7 3 .7 1 0 1.6-.7 3-.7 1.1 0 2.3.6 3.1 1.6-2.7 1.5-2.3 5.4-.2 5.1")]),
  Logo:        mkIcon([_r(2, 2, 12, 12, 3), _p("M5 8.5l2 2 4-4.5", { stroke: "white" })]),
  Menu:        mkIcon([_p("M2.5 4.5h11 M2.5 8h11 M2.5 11.5h11")]),
};

export default Icons;
