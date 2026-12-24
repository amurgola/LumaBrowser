const express = require('express');
const ClientAbortSignal = require('../../shell/rest-gateway/ClientAbortSignal');
const EditorApiCalls = require('./EditorApiCalls');

class EditorApiRoutes {
  static PREFIX = '/api/editor';

  static create(service) {
    const router = express.Router();
    for (const [method, pattern] of EditorApiCalls.CALLS) {
      router[method.toLowerCase()](`/${pattern}`, (req, res) => EditorApiRoutes._answer(service, req, res));
    }
    return router;
  }

  static async _answer(service, req, res) {
    const { status, reply } = await EditorApiCalls.answer(service, {
      method: req.method, path: req.path, body: req.body, signal: ClientAbortSignal.for(res),
    });
    if (!res.writableEnded && !res.destroyed) res.status(status).json(reply);
  }
}

module.exports = EditorApiRoutes;
