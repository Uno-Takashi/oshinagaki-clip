import path from "node:path";

import { type Configuration, rspack } from "@rspack/core";

const root = import.meta.dirname;
const src = (p: string) => path.resolve(root, "src", p);

const config: Configuration = {
  mode: process.env["NODE_ENV"] === "development" ? "development" : "production",
  devtool: false,
  context: root,
  entry: {
    background: src("presentation/background/index.ts"),
    content: src("presentation/content/index.tsx"),
    list: src("presentation/list/index.tsx"),
  },
  output: {
    path: path.resolve(root, "dist"),
    filename: "js/[name].js",
    clean: true,
    // content script は追加のチャンクを読めない。
    asyncChunks: false,
  },
  resolve: {
    extensions: [".ts", ".tsx", "..."],
    tsConfig: path.resolve(root, "tsconfig.json"),
  },
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules/,
        loader: "builtin:swc-loader",
        options: {
          jsc: {
            parser: { syntax: "typescript", tsx: true },
            transform: { react: { runtime: "automatic" } },
            target: "es2022",
          },
        },
      },
      {
        test: /\.css$/,
        oneOf: [
          // Shadow DOM に入れる CSS は、文字列として JS に含める（web_accessible_resources を増やさない）。
          { resourceQuery: /inline/, type: "asset/source", use: ["postcss-loader"] },
          { type: "css", use: ["postcss-loader"] },
        ],
      },
    ],
  },
  performance: { hints: false },
  // content script と service worker は、それぞれ 1 ファイルでなければならない。
  optimization: { splitChunks: false },
  plugins: [
    new rspack.HtmlRspackPlugin({
      template: "public/list.html",
      filename: "list.html",
      chunks: ["list"],
      inject: "body",
    }),
    new rspack.CopyRspackPlugin({
      patterns: [
        { from: "public/manifest.json", to: "manifest.json" },
        { from: "public/_locales", to: "_locales" },
        { from: "public/icon/*.png", to: "icon/[name][ext]" },
      ],
    }),
  ],
};

export default config;
