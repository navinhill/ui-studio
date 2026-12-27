// Minimal runtime shim for the "framer" module used by Framer code components/overrides.
// Bundled into each project's code-bundle.js by build-code.mjs.
import * as React from "react";
import { motion } from "framer-motion";

export const addPropertyControls = () => {};
export const ControlType = new Proxy(
  {},
  { get: (_t, key) => (typeof key === "string" ? key : undefined) }
);
export const RenderTarget = {
  canvas: "canvas",
  export: "export",
  thumbnail: "thumbnail",
  preview: "preview",
  current: () => "export",
  addListener: () => () => {},
  removeListener: () => {},
};
export const Link = ({ to, children, ...rest }) =>
  React.createElement("a", { href: typeof to === "string" ? to : "#", ...rest }, children);
export const useIsStaticRenderer = () => false;
export { motion };