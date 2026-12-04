'use strict';

const http = require('http');
const EventEmitter = require('events');
const should = require('should');

const createPublicWebApp = require('../../web/public');

function post(port, path, headers, body, cb) {
  const req = http.request({ port, path, method: 'POST', headers }, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => cb(res, data));
  });
  req.end(body);
}

describe('public web app', () => {
  let server;
  let port;

  beforeEach(done => {
    server = createPublicWebApp(new EventEmitter(), 'secret').listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  afterEach(done => server.close(done));

  it('should not leak a stack trace when the webhook signature is missing', done => {
    post(port, '/', { 'Content-Type': 'application/x-www-form-urlencoded' }, 'a=b', (res, body) => {
      res.statusCode.should.equal(403);
      body.should.equal('Forbidden');
      body.should.not.match(/at |\/app\/|node_modules|X-Hub-Signature/);
      should.not.exist(res.headers['x-powered-by']);
      done();
    });
  });

  it('should not leak error details when the webhook payload is invalid', done => {
    post(port, '/ghwebook', { 'Content-Type': 'application/json', 'X-Github-Event': 'push' }, '{bad', (res, body) => {
      res.statusCode.should.equal(500);
      body.should.equal('Internal Server Error');
      done();
    });
  });
});
