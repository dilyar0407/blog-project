/**
 * Vercel Serverless Function 入口
 * 将Express应用包装为Vercel函数
 */

const { createServer } = require('http');
const express = require('express');
const { parse } = require('url');

// 导入Express应用
const app = require('../server/app');

// 创建HTTP服务器
const server = createServer(app);

// 导出Vercel函数
module.exports = (req, res) => {
  // Vercel会将所有请求路由到此函数
  app(req, res);
};
