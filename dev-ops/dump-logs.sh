#!/usr/bin/env bash
# Prints the Shopware logs of the dockware service. Dockware offers SSH as dockware:dockware on port 22.
set -u

if ! command -v ssh > /dev/null 2>&1; then
    echo "ssh client is missing, trying to install it"
    (apt-get update -qq && apt-get install -y -qq openssh-client) || {
        echo "cannot install ssh client, cannot read the dockware logs"
        exit 0
    }
fi

# OpenSSH 8.4+ reads the password from SSH_ASKPASS when it is forced, so no sshpass is needed.
ASKPASS=$(mktemp)
printf '#!/bin/sh\necho dockware\n' > "${ASKPASS}"
chmod +x "${ASKPASS}"

SSH_ASKPASS="${ASKPASS}" SSH_ASKPASS_REQUIRE=force DISPLAY=:0 \
    ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=10 \
    -o PreferredAuthentications=password,keyboard-interactive -o PubkeyAuthentication=no \
    dockware@127.0.0.1 \
    'for f in /var/www/html/var/log/*.log; do echo "=== $f"; tail -n 100 "$f"; done' < /dev/null \
    || echo "ssh to the dockware service failed ($(ssh -V 2>&1))"

rm -f "${ASKPASS}"
