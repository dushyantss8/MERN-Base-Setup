import app from '../app.js';

/**
 * npm run routes  — Laravel-style `route:list` for Express
 *
 * Options:
 *   --method=GET   Filter by HTTP method
 *   --path=/auth   Filter paths containing this string
 *   --json         Output JSON instead of a table
 */

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD', 'ALL'];

/** Git Bash on Windows rewrites `/auth` → `C:/Program Files/Git/auth`. */
const unmangleGitBashPath = (value) => {
  if (process.platform !== 'win32') return value;
  const match = value.match(/^[A-Za-z]:[/\\].*[/\\]Git[/\\](.+)$/i);
  return match ? `/${match[1].replace(/\\/g, '/')}` : value;
};

const parseArgs = (argv) => {
  const opts = { method: null, path: null, json: false };

  for (const arg of argv) {
    if (arg === '--json') opts.json = true;
    else if (arg.startsWith('--method=')) opts.method = arg.slice(9).toUpperCase();
    else if (arg.startsWith('--path=')) opts.path = unmangleGitBashPath(arg.slice(7));
  }

  return opts;
};

/** Clean Express path-to-regexp layer path (express@4). */
const layerMountPath = (layer) => {
  if (layer.route) {
    return typeof layer.route.path === 'string' ? layer.route.path : String(layer.route.path);
  }

  if (layer.regexp?.fast_slash) return '';

  // Prefer keys-aware reconstruction when available
  if (Array.isArray(layer.keys) && layer.keys.length > 0 && layer.regexp) {
    let path = layer.regexp
      .toString()
      .replace('/^\\/', '/')
      .replace('\\/?', '')
      .replace('(?=\\/|$)', '')
      .replace(/\/i$/, '')
      .replace(/\$$/, '')
      .replace(/\\(.)/g, '$1');

    layer.keys.forEach((key) => {
      path = path.replace(`(?<${key.name}>[^\\/]+?)`, `:${key.name}`);
      path = path.replace('(?:([^\\/]+?))', `:${key.name}`);
      path = path.replace('([^\\/]+?)', `:${key.name}`);
    });

    return path.replace(/\/+/g, '/').replace(/\/$/, '') || '';
  }

  const match = layer.regexp
    ?.toString()
    .replace('\\/?', '')
    .replace('(?=\\/|$)', '')
    .match(/^\/\^\\\/(?:([^/]+?))\\\/\?\(\?=\\\/\|\$\)\/i?$/);

  if (match?.[1]) {
    return `/${match[1].replace(/\\(.)/g, '$1')}`;
  }

  // Fallback: strip common Express regexp wrappers
  const raw = layer.regexp
    ?.toString()
    .replace(/^\/\^\\?\//, '/')
    .replace(/\\\/\?\(\?=\\\/\|\$\)\/i?$/, '')
    .replace(/\\\//g, '/')
    .replace(/\$$/, '')
    .replace(/\/i$/, '');

  if (!raw || raw === '/' || raw.includes('(?:')) return '';
  return raw.startsWith('/') ? raw : `/${raw}`;
};

const joinPaths = (base, segment) => {
  if (!segment || segment === '/') return base || '/';
  const left = (base || '').replace(/\/$/, '');
  const right = segment.startsWith('/') ? segment : `/${segment}`;
  return `${left}${right}`.replace(/\/+/g, '/') || '/';
};

const isUselessName = (name) =>
  !name || name === '<anonymous>' || name === 'anonymous' || name === 'newFn' || name === 'bound dispatch';

const handlerName = (layer) => {
  const candidates = [layer.name, layer.handle?.name];
  for (const name of candidates) {
    if (!isUselessName(name)) return name;
  }
  return null;
};

const collectRoutes = (stack, basePath = '') => {
  const routes = [];

  for (const layer of stack) {
    if (layer.route) {
      const path = joinPaths(basePath, layer.route.path);
      const methods = Object.keys(layer.route.methods)
        .filter((m) => layer.route.methods[m])
        .map((m) => m.toUpperCase())
        .sort((a, b) => METHODS.indexOf(a) - METHODS.indexOf(b));

      const namedMiddlewares = layer.route.stack.slice(0, -1).map(handlerName).filter(Boolean);
      const anonCount = layer.route.stack.slice(0, -1).length - namedMiddlewares.length;
      const middlewares = [
        ...namedMiddlewares,
        ...(anonCount > 0 ? [`middleware×${anonCount}`] : []),
      ];

      const action = handlerName(layer.route.stack.at(-1)) || 'handler';

      for (const method of methods) {
        routes.push({ method, path, middlewares, action });
      }
      continue;
    }

    if (layer.name === 'router' && layer.handle?.stack) {
      const mount = layerMountPath(layer);
      routes.push(...collectRoutes(layer.handle.stack, joinPaths(basePath, mount)));
    }
  }

  return routes;
};

const pad = (value, width) => String(value).padEnd(width);
const truncate = (value, max) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);

const printTable = (routes) => {
  const methodW = Math.max(6, ...routes.map((r) => r.method.length));
  const pathW = Math.max(4, ...routes.map((r) => r.path.length));
  const actionW = Math.max(6, ...routes.map((r) => r.action.length));
  const mwW = Math.min(
    48,
    Math.max(10, ...routes.map((r) => (r.middlewares.join(', ') || '—').length))
  );

  const header = `${pad('METHOD', methodW)}  ${pad('URI', pathW)}  ${pad('ACTION', actionW)}  ${pad('MIDDLEWARE', mwW)}`;
  const rule = '-'.repeat(header.length);

  console.log(`\n${header}`);
  console.log(rule);

  for (const route of routes) {
    const mw = truncate(route.middlewares.join(', ') || '—', mwW);
    console.log(
      `${pad(route.method, methodW)}  ${pad(route.path, pathW)}  ${pad(route.action, actionW)}  ${pad(mw, mwW)}`
    );
  }

  console.log(rule);
  console.log(`Showing [${routes.length}] routes\n`);
};

const main = () => {
  const opts = parseArgs(process.argv.slice(2));
  const stack = app._router?.stack ?? app.router?.stack;

  if (!stack) {
    console.error('❌ Could not read Express router stack.');
    process.exit(1);
  }

  let routes = collectRoutes(stack);

  if (opts.method) {
    routes = routes.filter((r) => r.method === opts.method);
  }
  if (opts.path) {
    routes = routes.filter((r) => r.path.includes(opts.path));
  }

  routes.sort((a, b) => a.path.localeCompare(b.path) || METHODS.indexOf(a.method) - METHODS.indexOf(b.method));

  if (opts.json) {
    console.log(JSON.stringify(routes, null, 2));
  } else {
    printTable(routes);
  }

  // Importing the app keeps open handles (rate limiters, timers) — exit cleanly.
  process.exit(0);
};

main();
