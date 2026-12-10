#!/usr/bin/env bash
# Serves a built app locally through its production nginx configuration, so
# e2e tests see the same redirects and deep-link fallbacks as production.
# Runs nginx in the foreground as the current user; needs nginx installed.
#
# Usage: serve-static.sh <nginx config> <site folder> <port>
#   e.g. serve-static.sh apps/recipes/nginx/nginx.conf dist/apps/recipes/browser 4210
#
# The app's config is an http-context snippet (see its header). This script
# wraps it in a minimal main configuration and only replaces its `listen` port
# and its `root`; everything else is used unchanged. It listens on IPv4 only,
# so it also runs where IPv6 is not available (e.g. some containers).
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "Usage: $0 <nginx config> <site folder> <port>" >&2
  exit 2
fi

if [ ! -d "$2" ]; then
  echo "::error::$2 does not exist. Build the app first." >&2
  exit 1
fi
conf=$(realpath "$1")
site=$(realpath "$2")
port=$3

if ! command -v nginx > /dev/null; then
  echo "::error::nginx is not installed." >&2
  exit 1
fi

# The paths end up in nginx directives: `$` would be read as a variable there,
# and `"` and `\` cannot be quoted reliably. Spaces, `&` and `#` are fine.
for path in "$conf" "$site"; do
  case "$path" in
    *'$'* | *'"'* | *'\'*)
      echo "::error::Unsupported character (\$, \" or \\) in path: $path" >&2
      exit 1
      ;;
  esac
done

# mime.types lives next to nginx's own nginx.conf, which differs by system
# (e.g. /etc/nginx on Linux, /opt/homebrew/etc/nginx with Homebrew).
conf_path=$(nginx -V 2>&1 | grep -o -- '--conf-path=[^ ]*' | cut -d= -f2 || true)
mime_types=
for candidate in \
  "${conf_path:+$(dirname "$conf_path")/mime.types}" \
  /etc/nginx/mime.types \
  /opt/homebrew/etc/nginx/mime.types \
  /usr/local/etc/nginx/mime.types; do
  if [ -n "$candidate" ] && [ -f "$candidate" ]; then
    mime_types=$candidate
    break
  fi
done
if [ -z "$mime_types" ]; then
  echo "::error::Cannot find nginx's mime.types." >&2
  exit 1
fi

if ! compgen -G "$site/index.html" > /dev/null && ! compgen -G "$site/*/index.html" > /dev/null; then
  echo "::error::No index.html in $site or its folders. Build the app first." >&2
  exit 1
fi

# Runtime folder next to the site (dist/ is ignored by git).
run=$(dirname "$site")/.nginx-serve-static
rm -rf "$run"
mkdir -p "$run/tmp"

# Escapes a value for the replacement part of a sed `s#...#...#`.
sed_escape() { printf '%s' "$1" | sed -e 's/[&#]/\\&/g'; }

sed -E \
  -e "s#^([[:space:]]*listen[[:space:]]+)80;#\1$port;#" \
  -e '/^[[:space:]]*listen[[:space:]]+\[::\]:80;/d' \
  -e "s#^([[:space:]]*root[[:space:]]+)[^;]+;#\1\"$(sed_escape "$site")\";#" \
  "$conf" > "$run/site.conf"

cat > "$run/main.conf" << EOF
daemon off;
worker_processes 1;
pid "$run/nginx.pid";
error_log stderr warn;
events { worker_connections 256; }
http {
  include "$mime_types";
  types_hash_max_size 4096;
  default_type application/octet-stream;
  access_log off;
  client_body_temp_path "$run/tmp/body";
  proxy_temp_path "$run/tmp/proxy";
  fastcgi_temp_path "$run/tmp/fastcgi";
  uwsgi_temp_path "$run/tmp/uwsgi";
  scgi_temp_path "$run/tmp/scgi";
  include "$run/site.conf";
}
EOF

echo "Serving $site with $1 on http://localhost:$port/"
# exec: nginx gets the stop signal from Nx/Cypress directly.
exec nginx -e stderr -p "$run" -c "$run/main.conf"
